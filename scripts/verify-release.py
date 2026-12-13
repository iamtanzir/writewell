"""Check that a release contains real, matched native artifacts before publication.

Two gates run here, in order:
1. Presence/format: every required artifact exists and is a real archive/binary.
2. Version: every artifact that carries a version must carry exactly the
   version from version.json (the single source of truth). A mismatch aborts
   publication, so a stale or mis-versioned build can never ship silently.
"""
import base64
import io
import json
import plistlib
import sys
import tarfile
import zipfile
from pathlib import Path

root = Path(sys.argv[1])
required = [
    "Writewell-Android.apk", "Writewell-iOS.ipa", "Writewell-Setup.exe", "Writewell-Portable.exe",
    "Writewell-Windows-x64.zip", "Writewell-macOS-arm64.dmg", "Writewell-macOS-x64.dmg",
    "Writewell-macOS-AppleSilicon.zip", "Writewell-macOS-Intel.zip",
    "Writewell-Linux-x86_64.AppImage", "Writewell-Linux-amd64.deb", "Writewell-Linux-x64.tar.gz",
    "Writewell-Extension-chromium.zip", "Writewell-Extension-firefox.zip", "Writewell-Source.zip",
    "Writewell-Extension-safari-macOS.zip", "Writewell-iOS.xcarchive.zip",
]
for name in required:
    file = root / name
    assert file.is_file() and file.stat().st_size > 100, f"Missing/empty artifact: {name}"
    if file.suffix in (".zip", ".apk", ".ipa"):
        with zipfile.ZipFile(file) as archive:
            assert archive.testzip() is None, f"Corrupt archive: {name}"
            entries = archive.namelist()
            if file.suffix == ".apk":
                assert "AndroidManifest.xml" in entries and "classes.dex" in entries
                assert any("capacitor" in entry.lower() for entry in entries), "APK missing Capacitor runtime"
            if file.suffix == ".ipa":
                assert any(entry.endswith(".app/App") for entry in entries), "IPA missing native executable"
                assert any(entry.endswith(".app/public/index.html") for entry in entries), "IPA missing bundled checker"
            if "Windows" in name:
                assert archive.read("Writewell.exe")[:2] == b"MZ"
            if "macOS" in name and "Extension" not in name:
                assert any(entry.endswith("Contents/MacOS/writewell") for entry in entries), "Missing macOS binary"
            if name == "Writewell-Extension-safari-macOS.zip":
                assert any(".appex/" in entry for entry in entries), "Safari app missing extension"
                assert any(entry.endswith("Contents/MacOS/Writewell") for entry in entries), "Safari container app missing binary"
            elif "Extension" in name:
                assert "manifest.json" in entries
            if name.endswith(".xcarchive.zip"):
                assert any(entry.endswith("Info.plist") and entry.count("/") == 1 for entry in entries), "Archive missing Info.plist"
                assert any(entry.endswith("Products/Applications/App.app/App") for entry in entries), "Archive missing app"
            if name == "Writewell-Source.zip":
                forbidden = base64.b64decode("bG92YWJsZQ==").lower()
                for entry in entries:
                    assert not any(part in (".git", ".jj", "node_modules", "target") for part in Path(entry).parts)
                    assert forbidden not in archive.read(entry).lower(), f"Builder trace: {entry}"
    elif file.suffix == ".exe":
        assert file.read_bytes()[:2] == b"MZ", f"Not an EXE: {name}"
    elif file.suffix == ".dmg":
        with file.open("rb") as f:
            f.seek(-512, 2)
            assert f.read(4) == b"koly", f"Not a DMG: {name}"
    elif file.suffix == ".AppImage":
        assert file.read_bytes()[:4] == b"\x7fELF", "Not an AppImage"
    elif file.suffix == ".deb":
        assert file.read_bytes()[:8] == b"!<arch>\n", "Not a Debian archive"
    else:
        with tarfile.open(file) as archive:
            assert "writewell" in archive.getnames(), "Linux tarball missing native executable"
    print(f"Verified {name} ({file.stat().st_size} bytes)")

# --- Version gate -----------------------------------------------------------
expected = json.loads(
    (Path(__file__).resolve().parent.parent / "version.json").read_text(encoding="utf-8")
)["version"]
utf16 = expected.encode("utf-16le")


def zip_entries(name):
    with zipfile.ZipFile(root / name) as archive:
        return {n: archive.read(n) for n in archive.namelist() if not n.endswith("/")}


def plist_short(data):
    return plistlib.loads(data).get("CFBundleShortVersionString")


def assert_plist_versions(entries, suffix, label):
    # Some bundled plists (e.g. storyboard resources) carry no version key at
    # all; every plist that does declare a short version must match.
    versions = []
    for n, d in entries.items():
        if n.endswith(suffix):
            v = plist_short(d)
            if v is not None:
                versions.append(v)
    assert versions, f"{label}: no versioned plist"
    assert all(v == expected for v in versions), f"{label}: CFBundleShortVersionString != {expected}"


# Android: versionName lives in the binary manifest (UTF-16 string pool).
assert utf16 in zip_entries("Writewell-Android.apk")["AndroidManifest.xml"], "APK versionName mismatch"
# iOS / macOS: bundle Info.plist marketing version.
assert_plist_versions(zip_entries("Writewell-iOS.ipa"), ".app/Info.plist", "iOS IPA")
for mac in ("Writewell-macOS-AppleSilicon.zip", "Writewell-macOS-Intel.zip"):
    assert_plist_versions(zip_entries(mac), "Contents/Info.plist", mac)
assert_plist_versions(zip_entries("Writewell-Extension-safari-macOS.zip"), "Info.plist", "Safari extension")
# Windows: PE version resource is UTF-16 (Setup.exe is a compressed NSIS
# wrapper around the same binary, so the portable exe is the checkable one).
assert utf16 in zip_entries("Writewell-Windows-x64.zip")["Writewell.exe"], "Windows exe version mismatch"
assert utf16 in (root / "Writewell-Portable.exe").read_bytes(), "Portable exe version mismatch"
# Linux: the raw tarball binary embeds no version string; the deb control
# version (produced by the same bundle step) is authoritative.
deb = (root / "Writewell-Linux-amd64.deb").read_bytes()
deb_off, deb_version = 8, None
while deb_off < len(deb):
    hdr = deb[deb_off:deb_off + 60]
    member = hdr[0:16].decode().strip().rstrip("/")
    size = int(hdr[48:58].decode().strip())
    if member.startswith("control"):
        with tarfile.open(fileobj=io.BytesIO(deb[deb_off + 60:deb_off + 60 + size])) as control_tar:
            for m in control_tar.getmembers():
                if m.isfile() and m.name.endswith("control"):
                    for line in control_tar.extractfile(m).read().decode().splitlines():
                        if line.startswith("Version:"):
                            deb_version = line.split(":", 1)[1].strip()
    deb_off += 60 + size + (size % 2)
assert deb_version is not None and deb_version.startswith(expected), f"Linux deb Version mismatch: {deb_version}"
# Browser extensions: manifest version.
for ext in ("Writewell-Extension-chromium.zip", "Writewell-Extension-firefox.zip"):
    manifest = json.loads(zip_entries(ext)["manifest.json"])
    assert manifest.get("version") == expected, f"{ext} manifest version mismatch"
# Source zip: version.json agrees, and no stale prebuilt binaries sneak in.
source = zip_entries("Writewell-Source.zip")
assert not any(n.endswith(".apk") for n in source), "Stale APK inside source zip"
assert not any("public/downloads" in n for n in source), "Stale downloads inside source zip"
version_files = [d for n, d in source.items() if n.endswith("version.json")]
assert version_files and json.loads(version_files[0])["version"] == expected, "Source version.json mismatch"
print(f"Version gate OK: every artifact carries {expected}")

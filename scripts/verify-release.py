"""Check that a release contains real, matched native artifacts before publication."""
import base64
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
import { Apple, Chrome, Compass, Download, Github, Globe, Monitor, Smartphone, Terminal } from "lucide-react";
import type { ComponentType } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { DEVELOPER } from "@/lib/credits";

type Platform = {
  icon: ComponentType<{ className?: string }>;
  title: string;
  body: string;
  steps: string;
  action: { kind: "download"; file: string; label: string } | { kind: "link"; href: string; label: string; web?: boolean };
};

const WEB_APP = "/#checker";
const releaseDownload = (file: string) => `${DEVELOPER.releases}/latest/download/${file}`;

const PLATFORMS: Platform[] = [
  {
    icon: Smartphone,
    title: "Android",
    body: "Free app for phones and tablets (Android 7+).",
    steps: "Open the file and allow installing from your browser. Paste text into Writewell to check it. Older versions may need uninstalling first.",
    action: { kind: "download", file: "Writewell-Android.apk", label: "Download APK" },
  },
  {
    icon: Apple,
    title: "iPhone & iPad",
    body: "IPA app file, or install it from Safari — no App Store needed.",
    steps: "Install the IPA with AltStore or Sideloadly (it signs it with your Apple ID). Or open this website in Safari, tap Share, then “Add to Home Screen”.",
    action: { kind: "link", href: releaseDownload("Writewell-iOS.ipa"), label: "Download IPA" },
  },
  {
    icon: Chrome,
    title: "Chrome, Edge, Brave, Opera, Vivaldi",
    body: "Browser extension with right-click “Check with Writewell”.",
    steps: "Unzip, open the extensions page, turn on Developer mode, click “Load unpacked” and pick the folder.",
    action: { kind: "download", file: "Writewell-Extension-chromium.zip", label: "Download extension" },
  },
  {
    icon: Globe,
    title: "Firefox",
    body: "Browser extension for Firefox 115 and newer.",
    steps: "Open about:debugging → This Firefox → “Load Temporary Add-on” and choose the ZIP.",
    action: { kind: "download", file: "Writewell-Extension-firefox.zip", label: "Download extension" },
  },
  {
    icon: Monitor,
    title: "Windows",
    body: "Desktop app for Windows 10 and 11 (64-bit).",
    steps: "Run Writewell-Setup.exe to install. If SmartScreen appears, choose “More info” → “Run anyway”. A portable EXE (no install) is in the release too.",
    action: { kind: "link", href: releaseDownload("Writewell-Setup.exe"), label: "Download EXE" },
  },
  {
    icon: Apple,
    title: "macOS · Apple Silicon",
    body: "Desktop app for Macs with Apple Silicon.",
    steps: "Open the DMG, drag Writewell to Applications, then right-click → Open the first time.",
    action: { kind: "link", href: releaseDownload("Writewell-macOS-arm64.dmg"), label: "Download DMG" },
  },
  {
    icon: Apple,
    title: "macOS · Intel",
    body: "Desktop app for Intel-based Macs.",
    steps: "Open the DMG, drag Writewell to Applications, then right-click → Open the first time.",
    action: { kind: "link", href: releaseDownload("Writewell-macOS-x64.dmg"), label: "Download DMG" },
  },
  {
    icon: Terminal,
    title: "Linux",
    body: "Desktop app for 64-bit Linux.",
    steps: "Make the AppImage executable (chmod +x) and run it. A .deb for Ubuntu/Debian is in the release too.",
    action: { kind: "link", href: releaseDownload("Writewell-Linux-x86_64.AppImage"), label: "Download AppImage" },
  },
  {
    icon: Compass,
    title: "Safari (Mac)",
    body: "Safari extension with right-click “Check with Writewell” (Safari 16.4+).",
    steps: "Unzip, open Writewell.app once, then turn on Writewell in Safari → Settings → Extensions. If it isn’t listed, enable Develop → “Allow Unsigned Extensions” first.",
    action: { kind: "link", href: releaseDownload("Writewell-Extension-safari-macOS.zip"), label: "Download extension" },
  },
  {
    icon: Globe,
    title: "Any browser",
    body: "Use the website, or install it as an app.",
    steps: "Safari on Mac: File → “Add to Dock”. Chrome or Edge: the install icon in the address bar.",
    action: { kind: "link", href: WEB_APP, label: "Open web app", web: true },
  },
];

// Fetch then save, so downloads also work inside embedded previews. Always
// pull from the latest GitHub release so buttons can never serve a stale
// build that happens to sit in the repo.
async function downloadFile(file: string) {
  const url = releaseDownload(file);
  try {
    const res = await fetch(url);
    if (!res.ok) throw new Error(String(res.status));
    const blobUrl = URL.createObjectURL(await res.blob());
    const a = document.createElement("a");
    a.href = blobUrl;
    a.download = file;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(blobUrl), 30_000);
  } catch {
    // Fetch was blocked (e.g. CORS) — open the release asset directly.
    const a = document.createElement("a");
    a.href = url;
    a.target = "_blank";
    a.rel = "noopener noreferrer";
    document.body.appendChild(a);
    a.click();
    a.remove();
  }
}

export function PlatformsSection() {
  return (
    <section id="apps" className="scroll-mt-16 border-t bg-card px-5 py-20">
      <div className="mx-auto max-w-6xl">
        <h2 className="mx-auto max-w-2xl text-center text-3xl font-extrabold sm:text-5xl">
          Use Writewell everywhere — 100% free
        </h2>
        <p className="mx-auto mt-4 max-w-2xl text-center text-muted-foreground">
          Apps for Android, Windows, macOS and Linux, extensions for every major browser, and a home-screen app for
          iPhone and iPad. No sign-up, no paywall.
        </p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Button asChild className="h-auto min-h-10 whitespace-normal py-3 text-center">
            <a href={releaseDownload("Writewell-All-Platform-Builds.zip")} target="_blank" rel="noopener noreferrer">
              <Download /> All Platform Builds · Complete ZIP
            </a>
          </Button>
          <Button asChild variant="outline">
            <a href={releaseDownload("Writewell-Source.zip")} target="_blank" rel="noopener noreferrer">
              <Download /> Clean source ZIP
            </a>
          </Button>
          <Button asChild variant="outline">
            <a href={`${DEVELOPER.releases}/latest`} target="_blank" rel="noopener noreferrer">
              <Github /> Latest GitHub release
            </a>
          </Button>
        </div>
        <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {PLATFORMS.map((p) => (
            <div key={p.title} className="flex flex-col rounded-2xl border bg-background p-6">
              <div className="flex items-center gap-3">
                <p.icon className="h-5 w-5 shrink-0 text-primary" aria-hidden="true" />
                <h3 className="text-lg font-bold leading-snug">{p.title}</h3>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{p.body}</p>
              <p className="mt-3 flex-1 text-xs leading-relaxed text-muted-foreground">{p.steps}</p>
              {p.action.kind === "download" && (
                <Button
                  onClick={() => p.action.kind === "download" && downloadFile(p.action.file)}
                  className="mt-5"
                >
                  <Download className="h-4 w-4" /> {p.action.label}
                </Button>
              )}
              {p.action.kind === "link" && (
                <Button asChild variant="outline" className="mt-5">
                <a
                  href={p.action.href}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {p.action.web ? <Globe className="h-4 w-4" /> : <Github className="h-4 w-4" />} {p.action.label}
                </a>
                </Button>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

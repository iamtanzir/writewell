import { Apple, Chrome, Globe, Monitor, Smartphone } from "lucide-react";

const PLATFORMS = [
  { icon: Monitor, title: "Windows", body: "Native desktop app — free." },
  { icon: Apple, title: "macOS", body: "Native desktop app — free." },
  { icon: Globe, title: "Linux", body: "Native desktop app — free." },
  { icon: Smartphone, title: "Android", body: "Native mobile app — free." },
  { icon: Apple, title: "iOS", body: "Add to Home Screen (PWA) — free." },
  { icon: Chrome, title: "Chrome / Edge / Brave", body: "Browser extension — free." },
  { icon: Globe, title: "Firefox", body: "Browser extension — free." },
  { icon: Globe, title: "All browsers", body: "PWA install — works everywhere." },
];

export function PlatformsSection() {
  return (
    <section id="apps" className="scroll-mt-16 border-t bg-card px-5 py-20">
      <div className="mx-auto max-w-6xl">
        <h2 className="mx-auto max-w-2xl text-center text-3xl font-extrabold sm:text-5xl">
          Use Writewell everywhere — 100% free
        </h2>
        <p className="mx-auto mt-4 max-w-2xl text-center text-muted-foreground">
          Native apps for Windows, macOS, Linux and Android, browser extensions, and a PWA for iPhone and iPad. No sign-up, no paywall.
        </p>
        <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {PLATFORMS.map((p) => (
            <div key={p.title} className="rounded-2xl border bg-background p-6">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-secondary text-primary">
                <p.icon className="h-5 w-5" />
              </span>
              <h3 className="mt-5 text-xl font-bold">{p.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{p.body}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

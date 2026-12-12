import { Coffee, Github } from "lucide-react";

import { DEVELOPER } from "@/lib/credits";
import { cn } from "@/lib/utils";
import { APP_VERSION_LABEL } from "@/lib/version";

/** The Writewell app mark: green tile, white "w", lime full stop. */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 512 512"
      className={cn("h-8 w-8 shrink-0", className)}
      aria-hidden="true"
      focusable="false"
    >
      <rect width="512" height="512" rx="90" fill="#036f4f" />
      <path
        d="M116 151 L186 361 L255 215 L326 361 L395 151"
        fill="none"
        stroke="#ffffff"
        strokeWidth="50"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="404.5" cy="374.5" r="25" fill="#c1f354" />
    </svg>
  );
}

export function Logo({ href = "#top" }: { href?: string }) {
  return (
    <a href={href} className="flex min-w-0 items-center gap-2">
      <LogoMark />
      <span className="truncate font-display text-xl font-bold tracking-tight">writewell</span>
    </a>
  );
}

export function SupportButton({ className, compact = false }: { className?: string; compact?: boolean }) {
  return (
    <a
      href={DEVELOPER.supportUrl}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={DEVELOPER.supportLabel}
      className={cn(
        "inline-flex h-9 shrink-0 items-center gap-2 whitespace-nowrap rounded-md bg-highlight px-3 text-sm font-semibold text-foreground transition-transform hover:-translate-y-0.5",
        className,
      )}
    >
      <Coffee className="h-4 w-4 shrink-0" />
      <span className={compact ? "hidden md:inline" : "hidden sm:inline"}>{DEVELOPER.supportLabel}</span>
    </a>
  );
}

export function DeveloperCredit({ className }: { className?: string }) {
  return (
    <p className={cn("flex flex-wrap items-center justify-center gap-x-1.5 gap-y-1", className)}>
      Developed by
      <a
        href={DEVELOPER.github}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-1 font-semibold text-foreground underline-offset-4 hover:underline"
      >
        <Github className="h-4 w-4" /> {DEVELOPER.name}
      </a>
      <span aria-hidden="true">·</span> Free forever
      <span aria-hidden="true">·</span>
      <span aria-label={`Version ${APP_VERSION_LABEL}`}>{APP_VERSION_LABEL}</span>
    </p>
  );
}

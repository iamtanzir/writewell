import { Coffee, Github } from "lucide-react";

import { DEVELOPER } from "@/lib/credits";
import { cn } from "@/lib/utils";
import { APP_VERSION_LABEL } from "@/lib/version";

/** The handwritten "w." signature mark, drawn in the current text colour. */
export function SignatureMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 180 120"
      className={cn("h-7 w-auto", className)}
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <g transform="translate(10 0) skewX(-7)">
        <path
          d="M10 24 C14 52 20 86 32 100 C44 114 52 84 58 62 C62 47 68 40 73 50 C80 64 86 96 98 102 C110 108 118 74 128 42 C132 29 136 24 142 26"
          stroke="currentColor"
          strokeWidth="14"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <ellipse cx="156" cy="96" rx="10" ry="8.5" transform="rotate(-14 156 96)" fill="currentColor" />
      </g>
    </svg>
  );
}

export function Logo({ href = "#top" }: { href?: string }) {
  return (
    <a href={href} className="flex min-w-0 items-center gap-2">
      <SignatureMark className="h-8 w-auto shrink-0 text-primary" />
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

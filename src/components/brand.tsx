import { Coffee, Github, PenLine } from "lucide-react";

import { DEVELOPER } from "@/lib/credits";
import { cn } from "@/lib/utils";

export function Logo({ href = "#top" }: { href?: string }) {
  return (
    <a href={href} className="flex items-center gap-2">
      <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
        <PenLine className="h-4 w-4" strokeWidth={2.5} />
      </span>
      <span className="font-display text-xl font-bold tracking-tight">writewell</span>
    </a>
  );
}

export function SupportButton({ className, compact = false }: { className?: string; compact?: boolean }) {
  return (
    <a
      href={DEVELOPER.supportUrl}
      target="_blank"
      rel="noopener noreferrer"
      className={cn(
        "inline-flex h-9 items-center gap-2 rounded-md bg-highlight px-3 text-sm font-semibold text-foreground transition-transform hover:-translate-y-0.5",
        className,
      )}
    >
      <Coffee className="h-4 w-4" />
      {compact ? <span className="hidden sm:inline">{DEVELOPER.supportLabel}</span> : DEVELOPER.supportLabel}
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
      · Free forever
    </p>
  );
}

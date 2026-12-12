import { DeveloperCredit, Logo, SupportButton } from "@/components/brand";
import { GrammarChecker } from "@/components/checker/GrammarChecker";
import { Toaster } from "@/components/ui/sonner";
import { useEffect } from "react";

import { attachNativeLinks, checkNativeText, copyNativeText } from "./native";

// The app shell used by the desktop, Android and browser-extension builds.
// It checks text directly with the free LanguageTool service.
function readInitialText(): string {
  try {
    return new URLSearchParams(window.location.search).get("text") ?? "";
  } catch {
    return "";
  }
}

export function StandaloneApp() {
  useEffect(attachNativeLinks, []);
  const initialText = readInitialText();
  return (
    <div
      className="flex min-h-dvh flex-col overflow-x-clip bg-background"
      style={{ paddingTop: "env(safe-area-inset-top)", paddingBottom: "env(safe-area-inset-bottom)" }}
    >
      <header className="border-b bg-background">
        <div className="mx-auto flex h-14 max-w-6xl items-center gap-2 px-4 sm:gap-3">
          <Logo href="#" />
          <span className="hidden shrink-0 whitespace-nowrap rounded-full bg-secondary px-2.5 py-0.5 text-xs font-semibold text-secondary-foreground md:inline">
            100% free
          </span>
          <div className="ml-auto flex shrink-0 items-center">
            <SupportButton compact />
          </div>
        </div>
      </header>
      <main className="flex-1 px-3 py-5 sm:px-5 sm:py-8">
        <GrammarChecker check={checkNativeText} copy={copyNativeText} initialText={initialText} />
      </main>
      <footer className="border-t px-4 py-4 text-sm text-muted-foreground">
        <DeveloperCredit />
      </footer>
      <Toaster position="bottom-center" />
    </div>
  );
}

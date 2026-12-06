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
    <div className="flex min-h-screen flex-col bg-background">
      <header className="border-b bg-background/90">
        <div className="mx-auto flex h-14 max-w-6xl items-center gap-3 px-4">
          <Logo href="#" />
          <span className="hidden rounded-full bg-secondary px-2.5 py-0.5 text-xs font-semibold text-secondary-foreground sm:inline">
            100% free
          </span>
          <div className="ml-auto">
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

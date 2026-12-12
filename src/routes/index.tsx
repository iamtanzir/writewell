import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { BookOpenCheck, Focus, Globe2, Lock, PenLine, SpellCheck2, Zap } from "lucide-react";
import { useCallback } from "react";

import { DeveloperCredit, Logo, SupportButton } from "@/components/brand";
import { GrammarChecker } from "@/components/checker/GrammarChecker";
import { PlatformsSection } from "@/components/PlatformsSection";
import { checkText } from "@/lib/grammar.functions";
import { rewriteText } from "@/lib/rewrite.functions";
import { RewriteTool } from "@/components/checker/RewriteTool";
import type { CheckInput } from "@/lib/languagetool";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";

const TITLE = "Writewell — Free Grammar Checker, 100% Free, No Sign-up";
const DESCRIPTION =
  "Check grammar, spelling and punctuation instantly in 20+ languages. Writewell is a completely free grammar checker — no account, no paywall.";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const FEATURES = [
  { icon: SpellCheck2, title: "Spelling", body: "Catch typos and misspelled words the moment you type them." },
  { icon: BookOpenCheck, title: "Grammar", body: "Fix subject-verb agreement, wrong articles, tense and confused words like their / there." },
  { icon: PenLine, title: "Punctuation", body: "Spot missing commas, apostrophes, doubled spaces and capitalization slips." },
  { icon: Focus, title: "Clarity & style", body: "Trim repeated words and wordy phrases so your point lands faster." },
  { icon: Globe2, title: "20+ languages", body: "English (US, UK, AU, CA), Spanish, French, German, Portuguese and many more." },
  { icon: Lock, title: "Private by design", body: "Your text is checked and never saved. No account, no tracking of what you write." },
];

const FAQ = [
  {
    q: "Is Writewell really free?",
    a: "Yes — 100% free. Every feature on this page is available to everyone, with no sign-up, no trial and no premium tier.",
  },
  {
    q: "Do I need to create an account?",
    a: "No. Just open the page, type or paste your text, and suggestions appear automatically.",
  },
  {
    q: "Is my text stored anywhere?",
    a: "No. Your text is sent only to check it and is not saved. Refreshing the page clears everything.",
  },
  {
    q: "How much text can I check at once?",
    a: "Up to 20,000 characters per check — roughly 3,000 words. For longer documents, check them section by section.",
  },
  {
    q: "Can I use Writewell on my phone or computer?",
    a: "Yes. There are free apps for Windows, macOS, Linux and Android, browser extensions for Chrome, Edge, Brave, Opera, Vivaldi and Firefox, and you can add the website to your iPhone or iPad home screen.",
  },
  {
    q: "Which languages are supported?",
    a: "More than 20, including English, Spanish, French, German, Portuguese, Italian, Dutch, Polish and Russian. Leave it on Auto-detect or pick one from the menu under the editor.",
  },
];

function Index() {
  const checkOnServer = useServerFn(checkText);
  const rewriteFn = useServerFn(rewriteText);
  const check = useCallback((input: CheckInput) => checkOnServer({ data: input }), [checkOnServer]);
  return (
    <div id="top" className="min-h-dvh overflow-x-clip bg-background">
      <header className="sticky top-0 z-30 border-b bg-background">
        <div className="mx-auto flex h-16 max-w-6xl items-center gap-3 px-4 sm:gap-8 sm:px-5">
          <Logo />
          <nav className="hidden items-center gap-6 text-sm font-medium text-muted-foreground md:flex">
            <a href="#features" className="hover:text-foreground">Features</a>
            <a href="#how" className="hover:text-foreground">How it works</a>
            <a href="#apps" className="hover:text-foreground">Apps</a>
            <a href="#faq" className="hover:text-foreground">FAQ</a>
          </nav>
          <div className="ml-auto flex items-center gap-2">
            <SupportButton compact />
            <a
              href="#checker"
              className="hidden h-9 items-center rounded-md bg-primary px-4 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 sm:inline-flex"
            >
              Check my text <span className="ml-1 font-normal opacity-80">It's free</span>
            </a>
          </div>
        </div>
      </header>

      <div className="bg-band text-band-foreground">
        <p className="mx-auto flex max-w-6xl items-center justify-center gap-2 px-5 py-3 text-center text-sm font-medium sm:text-base">
          <Zap className="h-4 w-4 shrink-0 text-highlight" />
          Every feature, forever free: <span className="font-bold text-highlight">no sign-up, no paywall</span>
        </p>
      </div>

      <main>
        <section className="px-5 pb-20 pt-14 sm:pt-16">
          <div className="mx-auto max-w-3xl text-center">
            <h1 className="text-4xl font-extrabold sm:text-6xl">Free Grammar Checker</h1>
            <p className="mx-auto mt-5 max-w-[40rem] text-lg leading-relaxed text-muted-foreground">
              Write with confidence. Writewell spots grammar errors, spelling mistakes and punctuation issues in
              English and 20+ other languages — and helps make your writing clearer, all for free.
            </p>
          </div>
          <div id="checker" className="mt-12 scroll-mt-24">
            <GrammarChecker check={check} />
          </div>
          <div id="rewrite" className="mt-16 scroll-mt-24">
            <div className="mx-auto mb-6 max-w-3xl text-center">
              <h2 className="text-3xl font-extrabold sm:text-4xl">AI clearer rewrite</h2>
              <p className="mt-3 text-muted-foreground">Paste a passage and get a clearer version that keeps your meaning. Free.</p>
            </div>
            <RewriteTool rewrite={(text) => rewriteFn({ data: { text } })} />
          </div>
        </section>

        <section id="features" className="scroll-mt-16 border-t bg-card px-5 py-20">
          <div className="mx-auto max-w-6xl">
            <h2 className="mx-auto max-w-2xl text-center text-3xl font-extrabold sm:text-5xl">
              One free checker that does so much more
            </h2>
            <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {FEATURES.map((f) => (
                <div key={f.title} className="rounded-2xl border bg-background p-6">
                  <div className="flex items-center gap-3">
                    <f.icon className="h-5 w-5 shrink-0 text-primary" aria-hidden="true" />
                    <h3 className="text-xl font-bold">{f.title}</h3>
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{f.body}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="how" className="scroll-mt-16 bg-band px-5 py-20 text-band-foreground">
          <div className="mx-auto max-w-6xl">
            <h2 className="text-center text-3xl font-extrabold sm:text-5xl">How it works</h2>
            <div className="mt-14 grid gap-10 md:grid-cols-3">
              {[
                ["01", "Paste or type", "Drop in an email, essay, post or report — up to 20,000 characters."],
                ["02", "See what's off", "Issues are underlined in color: red for spelling, orange for grammar, yellow for punctuation, blue for clarity."],
                ["03", "Fix in one click", "Accept a suggestion, dismiss it, or apply every fix at once. Then copy your polished text."],
              ].map(([n, t, b]) => (
                <div key={n}>
                  <span className="font-display text-5xl font-extrabold text-highlight">{n}</span>
                  <h3 className="mt-3 text-2xl font-bold">{t}</h3>
                  <p className="mt-2 leading-relaxed opacity-80">{b}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <PlatformsSection />

        <section id="faq" className="scroll-mt-16 px-5 py-20">
          <div className="mx-auto max-w-3xl">
            <h2 className="text-center text-3xl font-extrabold sm:text-5xl">Questions, answered</h2>
            <Accordion type="single" collapsible className="mt-10">
              {FAQ.map((f) => (
                <AccordionItem key={f.q} value={f.q}>
                  <AccordionTrigger className="text-base font-semibold">{f.q}</AccordionTrigger>
                  <AccordionContent className="text-base leading-relaxed text-muted-foreground">{f.a}</AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>
        </section>
      </main>

      <footer className="border-t bg-card px-5 py-10">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-5 text-sm text-muted-foreground md:flex-row">
          <Logo />
          <DeveloperCredit />
        </div>
        <p className="mt-6 text-center text-xs text-muted-foreground">
          © {new Date().getFullYear()} Writewell · Free grammar checking for everyone.
        </p>
      </footer>
    </div>
  );
}

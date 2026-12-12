---
name: Writewell
description: Free grammar checker with a calm, editorial, green-and-lime identity.
colors:
  primary: "#036f4f"
  primary-foreground: "#f9fdfa"
  background: "#fbfdfb"
  foreground: "#0b1e1f"
  card: "#ffffff"
  secondary: "#eaf5ee"
  secondary-foreground: "#0d362a"
  muted: "#eff5f2"
  muted-foreground: "#566768"
  accent: "#e1f4e9"
  border: "#dbe3e0"
  band: "#05251e"
  band-foreground: "#f1f7f2"
  highlight: "#c1f354"
  issue-spelling: "#db2b33"
  issue-grammar: "#d44f13"
  issue-punctuation: "#da950b"
  issue-clarity: "#1577c8"
typography:
  display:
    fontFamily: "Bricolage Grotesque, Figtree, ui-sans-serif, sans-serif"
    fontSize: "3.75rem"
    fontWeight: 800
    lineHeight: 1.02
    letterSpacing: "-0.03em"
  title:
    fontFamily: "Bricolage Grotesque, Figtree, ui-sans-serif, sans-serif"
    fontSize: "1.25rem"
    fontWeight: 700
    lineHeight: 1.2
  body:
    fontFamily: "Figtree, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.6
  label:
    fontFamily: "Figtree, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 600
    lineHeight: 1.4
rounded:
  sm: "8px"
  md: "10px"
  lg: "12px"
  xl: "16px"
  "2xl": "20px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "12px"
  lg: "16px"
  xl: "24px"
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.primary-foreground}"
    rounded: "{rounded.md}"
    padding: "10px 16px"
    height: "36px"
  button-support:
    backgroundColor: "{colors.highlight}"
    textColor: "{colors.foreground}"
    rounded: "{rounded.md}"
    height: "36px"
  card:
    backgroundColor: "{colors.card}"
    textColor: "{colors.foreground}"
    rounded: "{rounded.2xl}"
    border: "1px solid {colors.border}"
  header:
    backgroundColor: "{colors.background}"
    textColor: "{colors.foreground}"
    border: "1px solid {colors.border}"
    height: "56px"
  badge:
    backgroundColor: "{colors.secondary}"
    textColor: "{colors.secondary-foreground}"
    rounded: "999px"
---

# Design System

> Frontmatter above is normative. Tokens come from `src/styles.css` (`:root` + `@theme inline`). Never introduce a colour, radius or font that is not in this file.

## Overview

Creative North Star: **The Quiet Desk** — a page that behaves like good paper: warm off-white, one confident green, and a single lime mark that means "this is free".

Aesthetic philosophy: dense information, calm surface. Colour is used for meaning (issue categories, the free badge, the support link), never as decoration. Type does the heavy lifting: Bricolage Grotesque for anything that should be read as a headline or a number, Figtree for everything you read as a sentence.

Visual anti-references: no AI-gradient hero, no purple/blue SaaS palette, no glassmorphism, no floating orbs, no sparkle/wand iconography, no confetti, no "magic" language, no chat-bubble assistants.

## Colors

- **Primary `#036f4f`** — the brand green. Logo tile, primary buttons, issue underlines for accepted states, focus ring. Sits on `background` with 5.8:1 contrast for white text.
- **Band `#05251e`** — the deep green used for the dark hero band and as a shadow tint. Never used for body text.
- **Background `#fbfdfb` / Card `#ffffff`** — the page is off-white; the checker card is pure white so the text area reads as the object in focus.
- **Foreground `#0b1e1f`** — near-black with a green cast; all body copy. 15:1 on background.
- **Muted foreground `#566768`** — secondary copy, counts, metadata. 5.6:1 on background, so it is allowed for small text.
- **Secondary `#eaf5ee` / Accent `#e1f4e9`** — tinted surfaces for badges, step blocks and hover rows.
- **Highlight `#c1f354`** — the lime. Reserved for exactly one job: the support/coffee action. It is the only high-chroma surface in the product.
- **Issue colours** — spelling `#db2b33`, grammar `#d44f13`, punctuation `#da950b`, clarity `#1577c8`. Each underline is paired with a text label in the suggestions panel, so colour is never the only carrier of meaning.
- Contrast rule: body text ≥ 4.5:1 on its own background; large display type ≥ 3:1.

## Typography

- **Display** — Bricolage Grotesque 800, tight tracking (−0.03em), used for the wordmark, hero headline and section headings. Never for body copy.
- **Title / numbers** — Bricolage Grotesque 700 at 18–20px: card titles, the writing score, word counts that need to pop.
- **Body** — Figtree 400 at 16px, 1.6 line-height, max ~68ch measure in prose blocks.
- **Label** — Figtree 600 at 14px: buttons, nav links, badges, table headers.
- Rhythm: nothing below 12px; counts and metadata use 12–13px Figtree 500 in muted foreground.
- The checker textarea uses the body face at 16px so editing never feels like a code editor.

## Layout

- Container: 1152px max (`max-w-6xl`), horizontal padding 20px desktop / 16px phone; the checker card goes edge-to-edge inside that padding.
- Header: 56px tall in the app shell, 64px on the landing page; logo left, actions right, nav centre-right from `md` upward.
- Breakpoints follow Tailwind defaults: `sm` 640, `md` 768, `lg` 1024. The checker splits into editor + suggestion rail at `lg` (`1fr 360px`); below that the rail stacks under the editor.
- Spacing rhythm is 4px-based; section rhythm 64px desktop / 40px phone.
- Safe areas: the shell is responsible for `env(safe-area-inset-*)` exactly once — the page sets `viewport-fit=cover`, and the app shell pads the top inset. No nested element repeats the padding.
- Horizontal clipping is forbidden: every flex row that can hold long text uses `min-w-0` and truncation, and the shell sets `overflow-x-clip`. A phone must never scroll sideways.

## Elevation & Depth

Mostly flat with one tonal layer: the checker card lifts off the page with a single soft tinted shadow derived from `band` (`0 30px 80px -40px color-mix(...45%, transparent)`). Header and footer are separated by 1px borders, not shadows. No stacked shadows, no glow.

## Shapes

- Radii: 8px small controls, 10px buttons/inputs, 12px default cards, 16–20px the checker card and dialogs. Pills (badges) use full rounding.
- Borders are 1px `#dbe3e0`; interactive borders darken on hover, never thicken.
- Icon style: Lucide, 2–2.5px stroke, 16px inline / 20px standalone. Icons are literal (pen, book, globe, lock, coffee, check) — never sparkles, stars, wands or "AI" glyphs.

## Components

- **Button / primary**: 36px tall, 10×16px padding, 10px radius, green fill, white 600 label, hover darkens ~6%, `focus-visible` ring 2px primary at 40% offset 2px, disabled 50% opacity with no shadow.
- **Button / outline**: white fill, 1px border, foreground label; hover fills `secondary`.
- **Support button**: lime `highlight` fill, coffee icon + label, 36px tall. On phones the label hides and the button collapses to a 36×36 square icon button so the header never overflows.
- **Header**: sticky on the landing page with a 90% background and blur; static in the app shell. Logo is the 32px green app tile (white `w`, lime full stop) plus the lowercase wordmark. Nothing in the header may overlap the wordmark.
- **Checker card**: white, 1px border, 20px radius, editor on the left (440–500px tall), suggestion rail on the right at `lg`. The stats strip sits between them on a border-top row.
- **Issue card**: tinted left border in the issue colour, original text struck-through, replacement in primary, accept/dismiss icon buttons at 32px.
- **Badge**: pill, `secondary` fill, 12px 600 label, used for "100% free" — hidden below `md` so it can never squeeze the header.
- **Footer**: muted 14px credit line: "Developed by Tanzir Ahmed · Free forever · v2.0.0", links underlined on hover.

## Do's and Don'ts

- Do keep one primary action per view: in the app that is the text box; on the landing page it is "Check my text".
- Do use the lime highlight only for the support action.
- Do keep tap targets ≥ 40px and let the header collapse gracefully at 320px.
- Do show the app version in the footer, sourced from `version.json`.
- Don't add sparkle emoji, sparkle/wand icons, or "AI magic" copy — the guard script will fail the build.
- Don't name a competitor checker in copy, and don't imply affiliation with one.
- Don't introduce gradients, glass panels, glow, or decorative illustration.
- Don't let text overflow: no fixed-width labels in the header, no `whitespace-nowrap` on strings that can grow.

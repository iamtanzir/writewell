<h1>
  <img src="public/logo-w.svg?v=3" height="36" alt="w." align="middle" /> Writewell — Free Grammar Checker
</h1>

<p align="center">
  <img src="public/banner.svg?v=4" alt="Writewell — free grammar checker for Windows, macOS, Linux, Android, iOS and the browser" width="100%" />
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Price-100%25%20Free-brightgreen?style=for-the-badge" alt="100% Free" />
  <img src="https://img.shields.io/badge/Sign--up-None-blue?style=for-the-badge" alt="No Sign-up" />
  <img src="https://img.shields.io/badge/Platforms-Win%20%7C%20Mac%20%7C%20Linux%20%7C%20Android%20%7C%20iOS-orange?style=for-the-badge" alt="All Platforms" />
  <img src="https://img.shields.io/badge/Browsers-Chrome%20%7C%20Edge%20%7C%20Firefox-purple?style=for-the-badge" alt="Browsers" />
</p>

<p align="center">
  <strong>Check grammar, spelling and punctuation instantly in 20+ languages.</strong><br/>
  No account. No paywall. No premium tier. Forever free.
</p>

<p align="center">
  <strong>Live app:</strong> <a href="https://writewell.tanzir-ahmed.workers.dev">writewell.tanzir-ahmed.workers.dev</a>
</p>

---

## Features

| | Feature | Description |
|---|---|---|
| ✅ | **Spelling** | Catch typos and misspelled words the moment you type them. |
| ✅ | **Grammar** | Fix subject-verb agreement, articles, tense, confused words (their/there). |
| ✅ | **Punctuation** | Missing commas, apostrophes, doubled spaces, capitalization slips. |
| ✅ | **Clarity & Style** | Trim repeated words and wordy phrases. |
| 🌍 | **20+ Languages** | English, Spanish, French, German, Portuguese, Italian, Dutch, Polish, Russian… |
| 🔒 | **Private** | Text is checked, never saved. No tracking of what you write. |
| 📱 | **Everywhere** | Tauri 2 on Windows/macOS/Linux; Capacitor on Android/iOS; Chromium and Firefox extensions. |

---

## 🚀 Quick Start

```sh
npm i
npm run dev
```

Open **http://localhost:3000**

```sh
npm run build   # production build
npm test        # run tests
```

---

## Version

Current app version: **v2.0.0**. The version changes only on an explicit request; small updates keep the same version. See [VERSIONING.md](VERSIONING.md).

---

## 🧩 How It Works

```
01  Paste or type   →  up to 20,000 characters
02  See what's off  →  red=spelling · orange=grammar · yellow=punctuation · blue=clarity
03  Fix in one click →  accept, dismiss, or apply all fixes at once, then copy
```

---

## 📦 Downloads

All files: **[GitHub Releases](https://github.com/iamtanzir/writewell/releases)**

| Platform | File | How to install |
|---|---|---|
| <img src="https://cdn.simpleicons.org/android/3DDC84" width="18" height="18" alt="Android" /> Android 7+ | `Writewell-Android.apk` | Open the file, allow installing from your browser |
| <img src="https://cdn.jsdelivr.net/gh/devicons/devicon/icons/windows11/windows11-original.svg" width="18" height="18" alt="Windows" /> Windows 10/11 | `Writewell-Windows-x64.zip` | Unzip → run `Writewell.exe` |
| <img src="https://cdn.simpleicons.org/apple/8B949E" width="18" height="18" alt="macOS" /> macOS (M1–M4) | `Writewell-macOS-AppleSilicon.zip` | Unzip → move to Applications → right-click → Open |
| <img src="https://cdn.simpleicons.org/apple/8B949E" width="18" height="18" alt="macOS" /> macOS (Intel) | `Writewell-macOS-Intel.zip` | Same as above |
| <img src="https://cdn.simpleicons.org/linux/FCC624" width="18" height="18" alt="Linux" /> Linux x64 | `Writewell-Linux-x86_64.AppImage` or `.deb` | Make AppImage executable, or install the .deb |
| <img src="https://cdn.jsdelivr.net/gh/devicons/devicon/icons/chrome/chrome-original.svg" width="18" height="18" alt="Chrome" /> Chrome · Edge · Brave · Opera · Vivaldi | `Writewell-Extension-chromium.zip` | Unzip → extensions page → Developer mode → Load unpacked |
| <img src="https://cdn.jsdelivr.net/gh/devicons/devicon/icons/firefox/firefox-original.svg" width="18" height="18" alt="Firefox" /> Firefox 115+ | `Writewell-Extension-firefox.zip` | `about:debugging` → Load Temporary Add-on |
| <img src="https://cdn.simpleicons.org/apple/8B949E" width="18" height="18" alt="iPhone and iPad" /> iPhone / iPad | `Writewell-iOS.ipa` | Unsigned: sign with AltStore/Sideloadly or your Apple Developer account |
| <img src="https://cdn.jsdelivr.net/gh/devicons/devicon/icons/safari/safari-original.svg" width="18" height="18" alt="Safari" /> Safari (Mac) | — | Open the website → File → Add to Dock |

---

## 🏗️ Build every platform yourself

```sh
npm i
bash scripts/build-standalone.sh   # app shell used by all packages
bash scripts/build-extension.sh    # → release/extension/
bash scripts/build-capacitor.sh android # JDK 21 and Android SDK 35
bash scripts/build-capacitor.sh ios     # macOS, Xcode and CocoaPods
bash scripts/build-tauri.sh x86_64-unknown-linux-gnu # matching OS + Rust prerequisites
```

See [`platforms/README.md`](platforms/README.md) for details, including iOS.

---

## 🛠️ Built With

- [TanStack Start](https://tanstack.com/start) · TypeScript · React · Tailwind CSS
- [LanguageTool](https://languagetool.org) free public API (no key needed)

---

## 👨‍💻 Developer

**Tanzir Ahmed** — [github.com/iamtanzir](https://github.com/iamtanzir)

☕ Support (buy a coffee): [supportkori.com/tanzirahmed](https://www.supportkori.com/tanzirahmed)

---

## 📄 License

Writewell is free software licensed under the **GNU Affero General Public License v3.0 or later** (AGPL-3.0-or-later). See [LICENSE](LICENSE).
Copyright (C) 2026 Tanzir Ahmed (https://github.com/iamtanzir). Anyone who runs a modified version as a service must publish their source under the same license.
"Writewell" is an independent project and is not affiliated with Grammarly, Inc.

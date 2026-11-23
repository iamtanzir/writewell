#!/usr/bin/env bash
# Builds the app shell shared by the desktop, Android and extension packages.
set -euo pipefail
cd "$(dirname "$0")/.."
npx vite build -c platforms/standalone/vite.config.ts
rm -f dist-standalone/icon-1024.png dist-standalone/icon.icns dist-standalone/icon.ico

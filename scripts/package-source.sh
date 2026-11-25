#!/usr/bin/env bash
# Creates a clean, self-contained source ZIP in release/ (no secrets, no
# dependencies, no build output, no hosting-preview helpers).
set -euo pipefail
cd "$(dirname "$0")/.."
ROOT="$PWD"
STAGE="${STAGE_DIR:-/tmp/writewell-source}/writewell"
rm -rf "$(dirname "$STAGE")" && mkdir -p "$STAGE" "$ROOT/release"
git ls-files --cached --others --exclude-standard \
  | grep -vE '^(\.env$|release/|dist|\.output/|tsconfig\.tsbuildinfo$|platforms/android/.*\.keystore$)' \
  > /tmp/writewell-files.txt
rsync -a --files-from=/tmp/writewell-files.txt "$ROOT/" "$STAGE/"

# Database client: use the standard browser session storage.
SB="$STAGE/src/integrations/supabase"
if [ -d "$SB" ]; then
  rm -f "$SB/previewAuthStorage.ts"
  sed -i "/previewAuthStorage/d; /storage: brokeredPreviewStorage(),/d" "$SB/client.ts"
  sed -i -E "s/Connect Supabase in [A-Za-z]+ Cloud\./Add them to your .env file (see .env.example)./" "$SB"/*.ts
fi
# Standalone build config (works with any host).
cp "$ROOT/platforms/source/vite.config.ts" "$STAGE/vite.config.ts"
rm -rf "$STAGE/platforms/source" "$STAGE/.lovable" "$STAGE/AGENTS.md"
sed -i '/@lovable.dev\/vite-tanstack-config/d' "$STAGE/package.json"
cat > "$STAGE/.env.example" <<'ENV'
# Optional — only needed if you use the database client.
SUPABASE_URL=
SUPABASE_PUBLISHABLE_KEY=
VITE_SUPABASE_URL=
VITE_SUPABASE_PUBLISHABLE_KEY=
ENV
(cd "$(dirname "$STAGE")" && rm -f "$ROOT/release/Writewell-Source.zip" && zip -qr "$ROOT/release/Writewell-Source.zip" writewell)
echo "Source: $ROOT/release/Writewell-Source.zip"

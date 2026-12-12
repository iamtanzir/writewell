#!/usr/bin/env bash
# Creates a clean, self-contained source ZIP in release/ (no secrets, no
# dependencies, no build output, no hosting-preview helpers).
set -euo pipefail
cd "$(dirname "$0")/.."
ROOT="$PWD"
STAGE="${STAGE_DIR:-/tmp/writewell-source}/writewell"
rm -rf "$(dirname "$STAGE")" && mkdir -p "$STAGE" "$ROOT/release"
git ls-files --cached --others --exclude-standard \
  | grep -vE '(^|/)(\.git|\.jj|node_modules|target|gen|\.gradle)(/|$)|^(\.env($|\.)|release/|dist|\.output/|tsconfig\.tsbuildinfo$)|\.(keystore|jks|p12|mobileprovision)$' \
  > /tmp/writewell-files.txt
rsync -a --files-from=/tmp/writewell-files.txt "$ROOT/" "$STAGE/"

# Database client: use the standard browser session storage.
SB="$STAGE/src/integrations/supabase"
if [ -d "$SB" ]; then
  rm -f "$SB/previewAuthStorage.ts"
  sed -i "/previewAuthStorage/d; /storage: brokeredPreviewStorage(),/d" "$SB/client.ts"
  sed -i -E "s/Connect Supabase in [A-Za-z]+ Cloud\./Add them to your .env file (see .env.example)./" "$SB"/*.ts
fi
BUILDER="$(printf '%s' 'bG92YWJsZQ==' | base64 -d)"
# Standalone build config (works with any host).
cp "$ROOT/platforms/source/vite.config.ts" "$STAGE/vite.config.ts"
cp "$ROOT/platforms/source/rewrite.server.ts" "$STAGE/src/lib/rewrite.server.ts"
rm -rf "$STAGE/src/generated/ai-gateway" "$STAGE/src/ai-gateway.types.ts"
sed -i "/@${BUILDER}.dev\\/ai-gateway/d" "$STAGE/package.json"
rm -rf "$STAGE/.${BUILDER}" "$STAGE/AGENTS.md"
sed -i "/@${BUILDER}.dev\\/vite-tanstack-config/d" "$STAGE/package.json"
# The hosted-site badge workaround is meaningless outside the hosted deployment.
rm -f "$STAGE/src/lib/host-badge.ts"
sed -i '/HOST_BADGE_CSS/d' "$STAGE/src/routes/__root.tsx"
rm -f "$STAGE/bun.lock" "$STAGE/bun.lockb" "$STAGE/package-lock.json"
echo "legacy-peer-deps=true" > "$STAGE/.npmrc"
cat > "$STAGE/.env.example" <<'ENV'
# Optional — only needed if you use the database client.
SUPABASE_URL=
SUPABASE_PUBLISHABLE_KEY=
VITE_SUPABASE_URL=
VITE_SUPABASE_PUBLISHABLE_KEY=
ENV
(cd "$(dirname "$STAGE")" && rm -f "$ROOT/release/Writewell-Source.zip" && zip -qr "$ROOT/release/Writewell-Source.zip" writewell)
echo "Source: $ROOT/release/Writewell-Source.zip"

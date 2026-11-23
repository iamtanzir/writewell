#!/usr/bin/env bash
# Builds release/android/Writewell-Android.apk without Gradle.
# Requires: JDK 17 (JAVA_HOME) and an Android SDK (ANDROID_SDK_ROOT) with
#   platforms;android-34 and build-tools;34.0.0
set -euo pipefail
cd "$(dirname "$0")/.."
ROOT="$PWD"
SDK="${ANDROID_SDK_ROOT:?Set ANDROID_SDK_ROOT to your Android SDK}"
BT="$SDK/build-tools/34.0.0"
JAR="$SDK/platforms/android-34/android.jar"
OUT="$ROOT/release/android"
WORK="${WORK_DIR:-/tmp/writewell-android}"
rm -rf "$WORK" "$OUT" && mkdir -p "$WORK"/{classes,dex,res-compiled,assets/www} "$OUT"

# Launcher icons
for pair in mdpi:48 hdpi:72 xhdpi:96 xxhdpi:144 xxxhdpi:192; do
  d="${pair%%:*}"; s="${pair##*:}"
  mkdir -p "$WORK/res/mipmap-$d"
  python3 -c "from PIL import Image; Image.open('$ROOT/platforms/icons/icon-1024.png').resize(($s,$s), Image.LANCZOS).save('$WORK/res/mipmap-$d/ic_launcher.png')"
done
cp -r dist-standalone/. "$WORK/assets/www/"

"$BT/aapt2" compile --dir "$WORK/res" -o "$WORK/res-compiled/res.zip"
"$BT/aapt2" link -I "$JAR" --manifest platforms/android/AndroidManifest.xml \
  -A "$WORK/assets" -o "$WORK/unsigned.apk" "$WORK/res-compiled/res.zip"
javac -encoding UTF-8 --release 8 -nowarn -classpath "$JAR" -d "$WORK/classes" \
  platforms/android/src/com/tanzir/writewell/MainActivity.java
"$BT/d8" --release --min-api 24 --lib "$JAR" --output "$WORK/dex" $(find "$WORK/classes" -name '*.class')
(cd "$WORK/dex" && zip -q "$WORK/unsigned.apk" classes.dex)
"$BT/zipalign" -f -p 4 "$WORK/unsigned.apk" "$WORK/aligned.apk"

KEYSTORE="${ANDROID_KEYSTORE:-$ROOT/platforms/android/writewell-release.keystore}"
if [ ! -f "$KEYSTORE" ]; then
  keytool -genkeypair -keystore "$KEYSTORE" -alias writewell -keyalg RSA -keysize 2048 -validity 10000 \
    -storepass writewell -keypass writewell -dname "CN=Tanzir Ahmed, O=Writewell" >/dev/null 2>&1
fi
"$BT/apksigner" sign --ks "$KEYSTORE" --ks-key-alias writewell \
  --ks-pass "pass:${ANDROID_KEYSTORE_PASS:-writewell}" --key-pass "pass:${ANDROID_KEYSTORE_PASS:-writewell}" \
  --out "$OUT/Writewell-Android.apk" "$WORK/aligned.apk"
"$BT/apksigner" verify "$OUT/Writewell-Android.apk"
rm -f "$OUT"/*.idsig
echo "Android app: $OUT/Writewell-Android.apk"

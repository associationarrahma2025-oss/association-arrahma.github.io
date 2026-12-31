#!/usr/bin/env bash
set -euo pipefail
ROOT="$(cd "$(dirname "$0")" && pwd)"
SDK="${ANDROID_HOME:-${ANDROID_SDK_ROOT:-}}"
: "${SDK:?Android SDK requis}"
BUILD_TOOLS=35.0.0
PLATFORM=35
BT="$SDK/build-tools/$BUILD_TOOLS"
ANDROID_JAR="$SDK/platforms/android-$PLATFORM/android.jar"
test -f "$ANDROID_JAR"; test -x "$BT/aapt2"
cd "$ROOT"
rm -rf build
mkdir -p build/res build/gen build/classes build/dex
cp -R app/src/main/res/. build/res/
# Logo officiel : fourni par le dépôt ARRAHMA ou un fichier ajouté localement.
LOGO="${ARRAHMA_LOGO:-../logo-arrahma.png}"
test -f "$LOGO"
mkdir -p build/res/drawable
cp "$LOGO" build/res/drawable/logo_arrahma.png
"$BT/aapt2" compile --dir build/res -o build/res.zip
"$BT/aapt2" link -I "$ANDROID_JAR" --manifest app/src/main/AndroidManifest.xml --java build/gen -o build/unsigned.apk build/res.zip
find app/src/main/java build/gen -name '*.java' -print0 | xargs -0 javac -encoding UTF-8 -source 8 -target 8 -classpath "$ANDROID_JAR" -d build/classes
jar cf build/classes.jar -C build/classes .
"$BT/d8" --min-api 23 --lib "$ANDROID_JAR" --output build/dex build/classes.jar
(cd build/dex && zip -q ../unsigned.apk classes.dex)
"$BT/zipalign" -f -p 4 build/unsigned.apk build/aligned.apk
KEY="${ARRAHMA_TEST_KEYSTORE:-build/test-only.jks}"
if [[ ! -f "$KEY" ]]; then keytool -genkeypair -keystore "$KEY" -storepass android -keypass android -alias arrahma-test -keyalg RSA -keysize 2048 -validity 365 -dname 'CN=ARRAHMA TEST ONLY' >/dev/null; fi
"$BT/apksigner" sign --ks "$KEY" --ks-key-alias arrahma-test --ks-pass pass:android --key-pass pass:android --out build/ARRAHMA-test.apk build/aligned.apk
"$BT/apksigner" verify --verbose --print-certs build/ARRAHMA-test.apk
"$BT/aapt" dump badging build/ARRAHMA-test.apk | head -8
sha256sum build/ARRAHMA-test.apk

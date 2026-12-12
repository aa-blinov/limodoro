#!/bin/sh
set -e
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

AJAR="${ANDROID_JAR:-/opt/android-platform34/android-34/android.jar}"
if [ ! -f "$AJAR" ]; then
    SDK="${ANDROID_HOME:-${ANDROID_SDK_ROOT:-}}"
    AJAR="$SDK/platforms/android-34/android.jar"
fi

D8="${D8:-/opt/android-bt/android-14/d8}"
[ -x "$D8" ] || D8="$(command -v d8)"
AAPT="${AAPT:-$(command -v aapt)}"
OUT="build/Pomodoro.apk"
KS="${KS:-keys/keystore.jks}"

rm -rf build/classes build/dex build/base.apk build/aligned.apk "$OUT" build/Pomodoro-unsigned.apk
mkdir -p build/classes build/dex

"$AAPT" package -f -M AndroidManifest.xml -S res -A assets -I "$AJAR" -F build/base.apk

javac -source 8 -target 8 -bootclasspath "$AJAR" -d build/classes \
    src/cloud/timer/neo/*.java 2>&1 | grep -v "bootstrap class path" || true

"$D8" --lib "$AJAR" --output build/dex $(find build/classes -name '*.class')

cp build/base.apk build/unsigned.apk
(cd build/dex && zip -q ../unsigned.apk classes.dex)
zipalign -f 4 build/unsigned.apk build/aligned.apk

KS_FILE="$KS"
if [ -n "${KS_BASE64:-}" ]; then
    KS_FILE="build/ci-keystore.jks"
    printf '%s' "$KS_BASE64" | base64 -d > "$KS_FILE"
fi

if [ "${SKIP_SIGN:-0}" = "1" ] || [ ! -f "$KS_FILE" ]; then
    cp build/aligned.apk build/Pomodoro-unsigned.apk
    echo "built build/Pomodoro-unsigned.apk (not signed)"
    exit 0
fi

apksigner sign --ks "$KS_FILE" \
    --ks-pass "pass:${KS_PASS:-cl0udly123}" \
    --key-pass "pass:${KEY_PASS:-${KS_PASS:-cl0udly123}}" \
    --out "$OUT" build/aligned.apk
echo "built $OUT"

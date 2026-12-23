#!/bin/sh
set -e
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

SDK="${ANDROID_HOME:-${ANDROID_SDK_ROOT:-}}"
AJAR="${ANDROID_JAR:-/opt/android-platform34/android-34/android.jar}"
if [ ! -f "$AJAR" ] && [ -n "$SDK" ]; then
    AJAR="$SDK/platforms/android-34/android.jar"
fi

BT_DIR=""
if [ -n "$SDK" ] && [ -d "$SDK/build-tools" ]; then
    BT_LATEST="$(ls -1 "$SDK/build-tools" 2>/dev/null | sort -V | tail -n 1)"
    if [ -n "$BT_LATEST" ]; then
        BT_DIR="$SDK/build-tools/$BT_LATEST"
    fi
fi

resolve_tool() {
    name="$1"
    fallback="$2"
    if [ -n "$fallback" ] && [ -x "$fallback" ]; then
        printf '%s' "$fallback"
        return 0
    fi
    if command -v "$name" >/dev/null 2>&1; then
        command -v "$name"
        return 0
    fi
    if [ -n "$BT_DIR" ] && [ -x "$BT_DIR/$name" ]; then
        printf '%s' "$BT_DIR/$name"
        return 0
    fi
    echo "error: required build tool '$name' not found" >&2
    exit 1
}

D8="${D8:-$(resolve_tool d8 /opt/android-bt/android-14/d8)}"
AAPT="${AAPT:-$(resolve_tool aapt "")}"
ZIPALIGN="${ZIPALIGN:-$(resolve_tool zipalign "")}"
APKSIGNER="${APKSIGNER:-}"
OUT="build/Pomodoro.apk"
KS="${KS:-keys/keystore.jks}"

if [ ! -f "$AJAR" ]; then
    echo "error: android.jar not found at '$AJAR'; set ANDROID_HOME or ANDROID_JAR" >&2
    exit 1
fi

rm -rf build/classes build/dex build/base.apk build/unsigned.apk build/aligned.apk "$OUT" build/Pomodoro-unsigned.apk
mkdir -p build/classes build/dex

"$AAPT" package -f -M AndroidManifest.xml -S res -A assets -I "$AJAR" -F build/base.apk

javac -source 8 -target 8 -bootclasspath "$AJAR" -d build/classes \
    src/cloud/timer/neo/*.java

"$D8" --lib "$AJAR" --output build/dex $(find build/classes -name '*.class')

cp build/base.apk build/unsigned.apk
(cd build/dex && zip -q ../unsigned.apk classes.dex)
"$ZIPALIGN" -f 4 build/unsigned.apk build/aligned.apk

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

if [ -z "${KS_PASS:-}" ]; then
    echo "error: KS_PASS must be set to sign the APK (or pass SKIP_SIGN=1)" >&2
    exit 1
fi

APKSIGNER="${APKSIGNER:-$(resolve_tool apksigner "")}"
"$APKSIGNER" sign --ks "$KS_FILE" \
    --ks-pass "pass:${KS_PASS}" \
    --key-pass "pass:${KEY_PASS:-${KS_PASS}}" \
    --out "$OUT" build/aligned.apk
echo "built $OUT"

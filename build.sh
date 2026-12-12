#!/bin/sh
set -e
cd "$(dirname "$0")"

AJAR=/opt/android-platform34/android-34/android.jar
D8=/opt/android-bt/android-14/d8
KS=keys/keystore.jks
OUT=build/Pomodoro.apk

rm -rf build/classes build/dex build/base.apk build/aligned.apk "$OUT"
mkdir -p build/classes build/dex

aapt package -f -M AndroidManifest.xml -S res -A assets -I "$AJAR" -F build/base.apk

javac -source 8 -target 8 -bootclasspath "$AJAR" -d build/classes \
    src/cloud/timer/neo/*.java 2>&1 | grep -v "bootstrap class path" || true

"$D8" --lib "$AJAR" --output build/dex $(find build/classes -name '*.class')

cp build/base.apk build/unsigned.apk
(cd build/dex && zip -q ../unsigned.apk classes.dex)

zipalign -f 4 build/unsigned.apk build/aligned.apk
apksigner sign --ks "$KS" --ks-pass pass:cl0udly123 --key-pass pass:cl0udly123 \
    --out "$OUT" build/aligned.apk
echo "built $OUT"

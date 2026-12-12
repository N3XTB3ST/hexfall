#!/usr/bin/env bash
# Builds HEXFALL.apk with the Android SDK command-line tools (no Gradle).
set -euo pipefail
cd "$(dirname "$0")"
SDK="${ANDROID_HOME:-$LOCALAPPDATA/Android/Sdk}"
BT="$SDK/build-tools/$(ls "$SDK/build-tools" | sort -V | tail -1)"
PLAT="$SDK/platforms/$(ls "$SDK/platforms" | sort -V | tail -1)"
JAR="$PLAT/android.jar"
rm -rf build && mkdir -p build/res build/classes build/gen build/dex
cp ../game/index.html assets/index.html
python make_icon.py res
"$BT/aapt2.exe" compile --dir res -o build/res/
"$BT/aapt2.exe" link -o build/base.apk -I "$JAR" --manifest AndroidManifest.xml -A assets \
  --min-sdk-version 24 --target-sdk-version 35 --java build/gen build/res/*.flat
javac -nowarn -source 8 -target 8 -bootclasspath "$JAR" -classpath "$JAR" -d build/classes \
  $(find src build/gen -name '*.java') 2>&1 | grep -v 'warning' || true
"$BT/d8.bat" --release --min-api 24 --lib "$JAR" --output build/dex $(find build/classes -name '*.class')
cp build/base.apk build/unsigned.apk
(cd build/dex && python -c "import zipfile;z=zipfile.ZipFile('../unsigned.apk','a',zipfile.ZIP_DEFLATED);z.write('classes.dex');z.close()")
"$BT/zipalign.exe" -p -f 4 build/unsigned.apk build/aligned.apk
[ -f hexfall.keystore ] || keytool -genkeypair -keystore hexfall.keystore -alias hexfall -keyalg RSA -keysize 2048 \
  -validity 10000 -storepass hexfall -keypass hexfall -dname "CN=HEXFALL" >/dev/null 2>&1
"$BT/apksigner.bat" sign --ks hexfall.keystore --ks-pass pass:hexfall --key-pass pass:hexfall --out ../HEXFALL.apk build/aligned.apk
"$BT/apksigner.bat" verify ../HEXFALL.apk && echo "BUILT: $(cd .. && pwd)/HEXFALL.apk"

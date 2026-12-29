#!/bin/bash
# ORBIT の APK を作る（Gradle を使わず、Android の開発キットの道具だけで組み立てる）
#   ./build_apk.sh debug    → 検証用（名前「ORBIT 検証」・別アプリとして入る・中を調べられる）
#   ./build_apk.sh release  → 配布用（名前「ORBIT」・配布用の鍵で署名）
set -euo pipefail
KIND=${1:-debug}
VNAME=${VNAME:-0.11.0}
VCODE=${VCODE:-110}
SDK=${ANDROID_HOME:-/home/claude/android-sdk}
BT=$SDK/build-tools/35.0.0
JAR=$SDK/platforms/android-34/android.jar
HERE=$(cd "$(dirname "$0")" && pwd)
O9=$(cd "$HERE/.." && pwd)
SRC=$HERE/app/src/main
KEYS=${ORBIT_KEYS:-/mnt/user-data/outputs/orbit_keys}
OUT=$O9/apk; mkdir -p "$OUT"
BASE=$(cd "$O9/../base" 2>/dev/null && pwd || echo /home/claude/base)
W=$(mktemp -d)
trap 'rm -rf "$W"' EXIT

if [ "$KIND" = b ]; then PKG=com.fanny.orbit.base; LABEL="ORBIT β"; DBG=false; KS=$KEYS/release.jks; KP=$(cat "$KEYS/release.pass"); ALIAS=orbit; VNAME=${BVNAME:-0.1.0}; VCODE=${BVCODE:-1}
elif [ "$KIND" = try ]; then PKG=com.fanny.orbit.trial; LABEL="ORBIT お試し"; DBG=false; KS=${TRY_KEYS:?お試し用の鍵の場所}/try.jks; KP=$(cat "$TRY_KEYS/try.pass"); ALIAS=try; VNAME=${BVNAME:-0.1.0}; VCODE=${BVCODE:-1} # 別のアプリとして入る。本物の鍵は使わない
elif [ "$KIND" = x ]; then PKG=com.fanny.orbit10; LABEL="ORBIT 10"; DBG=false; KS=$KEYS/release.jks; KP=$(cat "$KEYS/release.pass"); ALIAS=orbit; VNAME=${XVNAME:-0.1.0}; VCODE=${XVCODE:-1}
elif [ "$KIND" = release ]; then PKG=com.fanny.orbit9; LABEL=ORBIT; DBG=false; KS=$KEYS/release.jks; KP=$(cat "$KEYS/release.pass"); ALIAS=orbit
else PKG=com.fanny.orbit9.debug; LABEL="ORBIT 検証"; DBG=true; KS=$KEYS/debug.jks; KP=android; ALIAS=debug; fi

# 1) 画面（HTML）を最新にして入れる
python3 "$O9/build.py" >/dev/null
mkdir -p "$W/assets/web"
if [ "$KIND" = b ] || [ "$KIND" = try ]; then python3 $BASE/build.py >/dev/null; cp $BASE/dist/orbit_apk.html "$W/assets/web/index.html"; cp $BASE/dist/studio_apk.html "$W/assets/web/studio.html"; mkdir -p "$W/assets/web/ckf"; cp $BASE/dist/ckf/all.css "$W/assets/web/ckf/all.css"; elif [ "$KIND" = x ]; then python3 "${O10:-/home/claude/o10}/build.py" >/dev/null; cp ${O10:-/home/claude/o10}/dist/orbit10_apk.html "$W/assets/web/index.html"; else cp "$O9/dist/orbit9_apk.html" "$W/assets/web/index.html"; fi
[ -f "$O9/src/shade.html" ] && cp "$O9/src/shade.html" "$W/assets/web/shade.html"
mkdir -p "$W/assets/web/fonts" && cp "$HERE"/fonts/*.woff2 "$W/assets/web/fonts/"

# 2) Manifest に名前などを入れる
sed -e "s/__PKG__/com.fanny.orbit9/" -e "s/__LABEL__/$LABEL/g" -e "s/__VCODE__/$VCODE/" -e "s/__VNAME__/$VNAME/" -e "s/__DEBUGGABLE__/$DBG/" "$SRC/AndroidManifest.xml" > "$W/AndroidManifest.xml"

# 3) 版の番号をコードに
mkdir -p "$W/gen/com/fanny/orbit9"
cat > "$W/gen/com/fanny/orbit9/BuildConfigLite.java" <<EOF
package com.fanny.orbit9;
final class BuildConfigLite { static final String VERSION = "$VNAME ($KIND)"; }
EOF

# 4) 画像などの資源 → R.java と土台の APK
"$BT/aapt2" compile --dir "$SRC/res" -o "$W/res.zip"
"$BT/aapt2" link -o "$W/base.apk" -I "$JAR" --manifest "$W/AndroidManifest.xml" -A "$W/assets" "$W/res.zip" --java "$W/gen" --custom-package com.fanny.orbit9 --min-sdk-version 26 --target-sdk-version 34 --version-code "$VCODE" --version-name "$VNAME" --rename-manifest-package "$PKG"

# 5) Java → class → dex
mkdir -p "$W/cls"
if ! javac -nowarn -encoding UTF-8 -source 8 -target 8 -bootclasspath "$JAR:$BT/core-lambda-stubs.jar" -d "$W/cls" $(find "$SRC/java" "$W/gen" -name '*.java') > "$W/javac.log" 2>&1; then grep -v -E "^Picked up" "$W/javac.log"; echo "JAVA の組み立てに失敗"; exit 1; fi
"$BT/d8" --release --min-api 26 --lib "$JAR" --classpath "$BT/core-lambda-stubs.jar" --output "$W" $(find "$W/cls" -name '*.class')

# 6) まとめて、揃えて、署名
cp "$W/base.apk" "$W/u.apk"
(cd "$W" && zip -q u.apk classes.dex)
"$BT/zipalign" -f -p 4 "$W/u.apk" "$W/a.apk"
NAME=ORBIT9_${VNAME}_${KIND}.apk; [ "$KIND" = x ] && NAME=ORBIT10_${VNAME}_proto.apk; [ "$KIND" = b ] && NAME=ORBIT_base_${VNAME}.apk; [ "$KIND" = try ] && NAME=ORBIT_try_${VNAME}.apk
"$BT/apksigner" sign --ks "$KS" --ks-key-alias "$ALIAS" --ks-pass "pass:$KP" --key-pass "pass:$KP" --out "$OUT/$NAME" "$W/a.apk"
"$BT/apksigner" verify "$OUT/$NAME"
rm -f "$OUT/$NAME.idsig"
echo "OK $OUT/$NAME $(stat -c %s "$OUT/$NAME") bytes"

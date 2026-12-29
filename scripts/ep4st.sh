#!/bin/bash
# contact sheet: scripts/ep4st.sh <outDir> <spec> [w h] [tile] ; spec = shots:from:to:pos,pos or v,v,v ; 4 browsers
O=$1; S=$2; W=${3:-960}; H=${4:-540}; T=${5:-4x}; T0=$(npx tsc --noEmit -p . 2>&1 | grep '^src/ep4'); [ -n "$T0" ] && { echo "$T0" | head; exit 1; }; rm -rf "$O"; mkdir -p "$O"; for k in 0 1 2 3; do timeout 280 node scripts/ep4.mjs "$O" $W $H "$S" $k/4 & done; wait; cd "$O" && montage $(ls *.jpg | sort -V) -tile $T -geometry 640x360+3+3 -quality 88 sheet.jpg && ls *.jpg | wc -l

#!/bin/bash
# contact sheet of a stretch: scripts/ep3st.sh <outDir> <from> <to> [positions] [w h] ; 4 browsers
O=$1; A=$2; Z=$3; P=${4:-.12,.5,.88}; W=${5:-960}; H=${6:-540}; rm -rf "$O"; mkdir -p "$O"; for k in 0 1 2 3; do timeout 280 node scripts/ep3.mjs "$O" $W $H shots:$A:$Z:$P $k/4 & done; wait; N=$(echo $P | tr , '\n' | wc -l); cd "$O" && montage $(ls *.jpg | sort -V) -tile $((N>3?N:N*2))x -geometry 560x315+3+3 -quality 88 sheet.jpg && ls sheet*; ls *_*.jpg | wc -l

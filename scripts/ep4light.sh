#!/bin/bash
# light look at the whole film: scripts/ep4light.sh <outDir> <from> <to> <stepSec> ; small pictures, 72 to a sheet, 4 browsers
O=$1; rm -rf "$O"; mkdir -p "$O"; S=$(python3 -c "a,b,s=$2,$3,$4;n=int((b-a)/s);print(','.join(f'{a+i*s:.2f}' for i in range(n+1)))")
for k in 0 1 2 3; do timeout 560 node scripts/ep4.mjs "$O" 640 360 "$S" $k/4 & done; wait
cd "$O" && ls 0*.jpg | sort -V | split -l 72 -d - part_ && for p in part_*; do montage $(cat $p) -tile 9x8 -geometry 284x160+1+1 -quality 86 sheet_${p#part_}.jpg & done; wait; ls sheet_* | wc -l

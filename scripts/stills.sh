#!/bin/bash
# scripts/stills.sh <outDir> <w> <h> <t t t ...>  : a few stills in parallel, 4 browsers
d=$1; w=$2; h=$3; shift 3; rm -rf "$d"; n=4; i=0; for t in "$@"; do L[$((i%n))]="${L[$((i%n))]:+${L[$((i%n))]},}$t"; i=$((i+1)); done
for l in "${L[@]}"; do timeout 100 node scripts/frames.mjs "$d" $w $h "$l" | grep -v "^[0-9.]* [0-9]*$" & done; wait

#!/bin/bash
# scripts/ep2stills.sh <outDir> <w> <h> <spec> : stills split over 4 browsers
rm -rf "$1"; for k in 0 1 2 3; do timeout 170 node scripts/ep2.mjs "$1" $2 $3 "$4" $k/4 & done; wait

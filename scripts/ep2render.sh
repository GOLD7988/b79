#!/bin/bash
# scripts/ep2render.sh <outDir> <w> <h> [from] [to] : every frame at 30 fps, 4 browsers, resumable
D=$1; W=$2; H=$3; A=${4:-0}; Z=${5:-22242}; mkdir -p $D
for S in $(seq $A 480 $((Z-1))); do E=$((S+480)); [ $E -gt $Z ] && E=$Z; for k in 0 1 2 3; do [ -n "$k" ] && timeout 1500 node scripts/ep2.mjs $D $W $H range:$S:$E $k/4 & done; wait; echo "$E $(ls $D | wc -l) $(date +%T)"; done

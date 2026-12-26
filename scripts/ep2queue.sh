#!/bin/bash
# scripts/ep2queue.sh <work folder> <from> <to> : 4 workers without waiting for each other; run again to resume
D=$1/all; mkdir -p $D; rm -rf $D/.lock; for k in 1 2 3 4; do node scripts/ep2queue.mjs $D $2 $3 & done; wait; rm -rf $D/.lock; n=$(ls $D/*.jpg | wc -l); [ $n -eq $(($3-$2)) ] && echo "DONE $n" || echo "MISSING have $n"

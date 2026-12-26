#!/bin/bash
# contact sheet of one still per shot: ep2look.sh <a> <b> <pos> <out> [w]
O=/tmp/claude-0/s/427650275901/scratchpad; cd /home/user/b79; scripts/ep2stills.sh $O/s_$4 960 540 "$5shots:$1:$2:$3" 2>&1 | sort | uniq -c | head -5; cd $O; python3 wide.py s_$4 $4.jpg 4 480

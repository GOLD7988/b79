#!/bin/bash
# scripts/ep4finish.sh <work folder> <out.mp4> [crf] : all finished segments + the mix -> the film
O=$1; OUT=$2; Q=${3:-18}; ls $O/seg/*.mp4 | sed "s#.*#file '&'#" > $O/list.txt
ffmpeg -v error -stats -y -f concat -safe 0 -i $O/list.txt -i episodes/04-cooper/audio/mix.wav -map 0:v -map 1:a -r 30 -c:v libx264 -preset medium -crf $Q -maxrate 14M -bufsize 28M -g 60 -pix_fmt yuv420p \
 -color_primaries bt709 -color_trc bt709 -colorspace bt709 -c:a aac -b:a 320k -shortest -movflags +faststart $OUT

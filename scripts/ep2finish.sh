#!/bin/bash
# scripts/ep2finish.sh <work folder> <first jpg frame> <out.mp4> [crf] : finished segments + remaining frames + mix -> one file
O=$1; A=$2; OUT=$3; Q=${4:-18}; ls $O/seg/*.mp4 | sed "s#.*#file '&'#" > $O/list.txt
ffmpeg -v error -stats -y -f concat -safe 0 -i $O/list.txt -framerate 30 -start_number $A -i $O/all/%06d.jpg -i episodes/02-wow/audio/mix.wav \
 -filter_complex "[0:v]setpts=PTS-STARTPTS,format=yuv420p[a];[1:v]scale=out_color_matrix=bt709:out_range=tv,format=yuv420p,setpts=PTS-STARTPTS[b];[a][b]concat=n=2:v=1[v]" -map "[v]" -map 2:a -r 30 -c:v libx264 -preset medium -crf $Q -maxrate 14M -bufsize 28M -g 60 -pix_fmt yuv420p -color_primaries bt709 -color_trc bt709 -colorspace bt709 -c:a aac -b:a ${5:-256k} -shortest -movflags +faststart $OUT

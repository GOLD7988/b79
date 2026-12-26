#!/bin/bash
# scripts/render.sh <framesDir> <out.mp4> [w h fps]  : full film, 4 browsers; run again to resume
d=$1; o=$2; w=${3:-1080}; h=${4:-1920}; f=${5:-60}; mkdir -p "$d"
for k in 0 1 2 3; do ( for try in 1 2 3; do node scripts/frames.mjs "$d" $w $h $f:$k:4 && break; done ) & done; wait
n=$(ls "$d"/*.jpg | wc -l); echo "frames $n"
ffmpeg -v error -y -framerate $f -i "$d/%05d.jpg" -i audio/out/mix.wav -c:v libx264 -preset medium -crf 18 -pix_fmt yuv420p -color_primaries bt709 -color_trc bt709 -colorspace bt709 -c:a aac -b:a 192k -shortest -movflags +faststart "$o"
ffprobe -v error -show_entries stream=codec_name,width,height,nb_frames,r_frame_rate,duration -of csv "$o"

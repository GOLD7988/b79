#!/bin/bash
# final 1080p30 render of episode 4: 4 browsers share the frames, 720-frame chunks become verified segments; run again to resume
# usage: ep4final.sh <work folder> [first frame] [last frame]
O=${1:?work folder}; mkdir -p $O/seg $O/fr; Z=17130; F=${2:-0}; T=${3:-$Z}
for A in $(seq $F 720 $((T-1))); do E=$((A+720)); [ $E -gt $Z ] && E=$Z; S=$(printf "$O/seg/%06d.mp4" $A); [ -f $S ] && continue; D=$O/fr/$A; mkdir -p $D
  for try in 1 2; do rm -rf $D/.lock; for k in 0 1 2 3; do timeout 1500 node scripts/ep4queue.mjs $D $A $E & done; wait; [ $(ls $D/*.jpg | wc -l) -eq $((E-A)) ] && break; done
  [ $(ls $D/*.jpg | wc -l) -eq $((E-A)) ] || { echo "MISSING frames in $A"; exit 1; }
  ffmpeg -v error -y -framerate 30 -start_number $A -i $D/%06d.jpg -c:v libx264 -preset faster -crf 14 -pix_fmt yuv420p -g 30 -bf 2 -color_primaries bt709 -color_trc bt709 -colorspace bt709 -vf "scale=out_color_matrix=bt709:out_range=tv" $S.tmp.mp4 && mv $S.tmp.mp4 $S && rm -rf $D; echo "$E/$Z $(date +%T) $(du -h $S | cut -f1)"
done; echo DONE

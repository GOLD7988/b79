#!/bin/bash
# final 1080p30 render: 4 browsers, 720-frame chunks, each chunk becomes a verified segment; run again to resume
O=${1:?work folder}; mkdir -p $O/seg $O/fr; Z=22242
for A in $(seq 0 720 $((Z-1))); do E=$((A+720)); [ $E -gt $Z ] && E=$Z; S=$(printf "$O/seg/%06d.mp4" $A); [ -f $S ] && continue; D=$O/fr/$A; mkdir -p $D
  for try in 1 2; do for k in 0 1 2 3; do timeout 900 node scripts/ep2.mjs $D 1920 1080 range:$A:$E $k/4 & done; wait; [ $(ls $D/*.jpg | wc -l) -eq $((E-A)) ] && break; done
  [ $(ls $D/*.jpg | wc -l) -eq $((E-A)) ] || { echo "MISSING frames in $A"; exit 1; }
  ffmpeg -v error -y -framerate 30 -start_number $A -i $D/%06d.jpg -c:v libx264 -preset faster -crf 14 -pix_fmt yuv420p -g 30 -bf 2 -color_primaries bt709 -color_trc bt709 -colorspace bt709 -vf "scale=out_color_matrix=bt709:out_range=tv" $S.tmp.mp4 && mv $S.tmp.mp4 $S && rm -rf $D; echo "$E/$Z $(date +%T) $(du -h $S | cut -f1)"
done; echo DONE

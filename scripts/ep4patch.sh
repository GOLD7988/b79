#!/bin/bash
# re-render single shots after the final render: scripts/ep4patch.sh <work folder> <shot tag> [<shot tag> ...]   (tags as in episodes/04-cooper/shots.json)
# the new pictures take the place of the old ones inside the finished segments; the old segments stay in <work folder>/old
O=$1; shift; mkdir -p $O/old $O/fr; node scripts/ep4shots.mjs
C="-c:v libx264 -preset faster -pix_fmt yuv420p -g 30 -bf 2 -color_primaries bt709 -color_trc bt709 -colorspace bt709"
for T in "$@"; do
  read A E < <(node -e 'const s=JSON.parse(require("fs").readFileSync("episodes/04-cooper/shots.json")).find(q=>q[0]==process.argv[1]),f=v=>Math.ceil((v+1.2)*30-1e-4);console.log(f(s[1]),f(s[2]))' $T)
  D=$O/fr/p$A; [ -f $D/.done ] && rm -rf $D   # finished before: draw it again (an interrupted one goes on where it stopped)
  for k in 0 1 2 3; do node scripts/ep4queue.mjs $D $A $E & done; wait; rm -rf $D/.lock
  [ $(ls $D/*.jpg | wc -l) -eq $((E-A)) ] || { echo "MISSING frames in $T"; exit 1; }
  touch $D/.done
  for S in $O/seg/*.mp4; do B=$((10#$(basename $S .mp4))); N=$(ffprobe -v error -count_packets -select_streams v -show_entries stream=nb_read_packets -of csv=p=0 $S); X=$((A>B?A:B)); Y=$((E<B+N?E:B+N)); [ $X -ge $Y ] && continue
    mv $S $O/old/$(printf %06d $B)_$T.mp4; Q=$O/old/$(printf %06d $B)_$T.mp4; cs="scale=out_color_matrix=bt709:out_range=tv"
    [ $X -gt $B ] && ffmpeg -v error -y -i $Q -vf "trim=end_frame=$((X-B))" -crf 10 $C $(printf "$O/seg/%06d.mp4" $B)
    ffmpeg -v error -y -framerate 30 -start_number $X -i $D/%06d.jpg -frames:v $((Y-X)) -vf "$cs" -crf 14 $C $(printf "$O/seg/%06d.mp4" $X)
    [ $Y -lt $((B+N)) ] && ffmpeg -v error -y -i $Q -vf "trim=start_frame=$((Y-B)),setpts=PTS-STARTPTS" -crf 10 $C $(printf "$O/seg/%06d.mp4" $Y); done
  echo "$T frames $A-$E $(date +%T)"; done; echo PATCHED

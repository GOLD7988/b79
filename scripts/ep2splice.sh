#!/bin/bash
# scripts/ep2splice.sh <work folder with seg/ + all/> <new work folder> <first jpg frame> <patch folder>... : put re-rendered shots into the finished film
# finished 720-frame segments that a patch touches are rebuilt almost losslessly; later frames are just linked. Then run ep2finish.sh on the new folder.
O=$(realpath $1); N=$2; A=$3; shift 3; rm -rf $N; mkdir -p $N/seg $N/all $N/patch; N=$(realpath $N); cp -rs $O/seg/. $N/seg/; cp -rs $O/all/. $N/all/
for d in "$@"; do for f in $(realpath $d/all)/*.jpg; do b=$(basename $f .jpg); if [ $((10#$b)) -ge $A ]; then ln -sf $f $N/all/$b.jpg; else ln -sf $f $N/patch/$b.jpg; fi; done; done
one(){ s=$1; o=$((10#$s)); IN=(); F="[0:v]setpts=N/30/TB,format=yuv420p[s0];"; k=0; a=-1; for i in $(seq 0 720); do if [ $i -lt 720 ] && [ -e $N/patch/$(printf %06d $((o+i))).jpg ]; then [ $a -lt 0 ] && a=$i; elif [ $a -ge 0 ]; then z=$((i-1)); IN+=(-framerate 30 -start_number $((o+a)) -i $N/patch/%06d.jpg)
  F+="[$((k+1)):v]scale=out_color_matrix=bt709:out_range=tv,format=yuv420p,setpts=(N+$a)/30/TB[p$k];[s$k][p$k]overlay=enable='between(n,$a,$z)':eof_action=pass:format=yuv420[s$((k+1))];"; k=$((k+1)); a=-1; fi; done
  rm $N/seg/$s.mp4; ffmpeg -v error -y -i $O/seg/$s.mp4 "${IN[@]}" -filter_complex "${F%;}" -map "[s$k]" -r 30 -c:v libx264 -threads 2 -preset fast -crf 8 -pix_fmt yuv420p -color_primaries bt709 -color_trc bt709 -colorspace bt709 -color_range tv $N/seg/$s.mp4; echo "$s $(ffprobe -v error -count_packets -select_streams v -show_entries stream=nb_read_packets -of csv=p=0 $N/seg/$s.mp4) frames, $k patch(es)"; }
for s in $(ls $N/patch | cut -d. -f1 | while read b; do printf "%06d\n" $((10#$b/720*720)); done | sort -u); do one $s & [ $(jobs -r | wc -l) -ge 2 ] && wait -n; done; wait

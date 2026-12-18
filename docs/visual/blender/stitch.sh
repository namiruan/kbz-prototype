cd /tmp/claude-0/s/526467462049/scratchpad/blend/animc
L=$(python3 -c "print(67/30)"); T=0.25
args=""; i=0
for o in tokens clock blocks shield sign pay; do args="$args -framerate 30 -i ${o}_%04d.png"; done
f="[0][1]xfade=transition=slideleft:duration=$T:offset=$(python3 -c "print($L-$T)")[a1]"
for k in 2 3 4 5; do
  off=$(python3 -c "print($k*$L-$k*$T)")
  f="$f;[a$((k-1))][$k]xfade=transition=slideleft:duration=$T:offset=$off[a$k]"
done
f="$f;[a5]format=yuv420p[v]"
ffmpeg -loglevel error -y $args -filter_complex "$f" -map "[v]" -c:v libx264 -crf 24 -preset slow -movflags +faststart -an /home/user/kbz-prototype/images/face-attendance/hero/objects.mp4
ffprobe -v error -show_entries format=duration -of csv=p=0 /home/user/kbz-prototype/images/face-attendance/hero/objects.mp4
ls -la /home/user/kbz-prototype/images/face-attendance/hero/objects.mp4

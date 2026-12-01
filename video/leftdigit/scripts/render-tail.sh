#!/bin/bash
# 第三期 10.4 秒以后分四段渲（2D 段和 3D 段分开），再接上已经出片的前 10 秒，最后整条配上声音。
set -e
cd "$(dirname "$0")/.."
R=/root/garden/garden-skills/skills/motion-showreel/scripts/render.mjs
seg() { node $R . --out out/seg-$1.mp4 --size 1080x1920 --fps 30 --workers ${W:-4} --subframes $4 --dpr 2 --grain 4 --crf 17 --start $2 --duration $3 > qa/render-$1.log 2>&1; echo "seg $1 done"; }
seg 1 10.4 41.7 2
seg 2 52.1 7.6 2
seg 3 59.7 51.0 2
seg 4 110.7 5.7 1
ffmpeg -v error -y -i out/左位效应-前10秒.mp4 -i out/seg-1.mp4 -i out/seg-2.mp4 -i out/seg-3.mp4 -i out/seg-4.mp4 -i audio/final_lufs.wav \
  -filter_complex "[0:v]trim=end_frame=312,setpts=PTS-STARTPTS[a];[1:v]setpts=PTS-STARTPTS[b];[2:v]setpts=PTS-STARTPTS[c];[3:v]setpts=PTS-STARTPTS[d];[4:v]setpts=PTS-STARTPTS[e];[a][b][c][d][e]concat=n=5:v=1[v]" \
  -map "[v]" -map 5:a -c:v libx264 -crf 17 -preset slow -pix_fmt yuv420p -c:a aac -b:a 192k -t 116.4 -movflags +faststart out/左位效应-成片.mp4
echo ALLDONE

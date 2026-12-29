#!/bin/sh
# 스토어 영상 한 편을 사이트용 파일 세 개로 만든다(ffmpeg 필요).
#
# 쓰는 법:  sh tools/addvideo.sh <원본 영상> <이름> [미리보기 끝 초] [대표 사진 초]
#   예:     sh tools/addvideo.sh ~/받은영상/비치노.mp4 vicino 22.6 15.5
#
#   이름            영문 소문자와 숫자. stores.js 의 id 와 같아야 한다
#   미리보기 끝 초   카드에서 도는 미리보기를 여기서 끊는다. 연락처가 나오는 끝 화면 앞에서 끊으려고 쓴다. 안 주면 끝까지
#   대표 사진 초     영상이 뜨기 전에 보이는 사진을 뽑을 자리. 안 주면 가운데
#
# 결과:  assets/works/<이름>.mp4    크게 보는 영상(긴 변이 1920보다 크면 1920으로 줄인다)
#        assets/works/<이름>-s.mp4  카드 미리보기(높이 540, 소리 없음)
#        assets/works/<이름>.webp   대표 사진
# 세로 영상도 그대로 넣으면 된다. 이어서 stores.js 에 그 매장 묶음을 넣는다(세로면 tall: true).
set -e
src=$1; id=$2
if [ ! -f "$src" ] || [ -z "$id" ]; then sed -n '2,15p' "$0"; exit 1; fi
out=$(cd "$(dirname "$0")/.." && pwd)/assets/works
probe() { ffprobe -v error -select_streams v:0 -show_entries "$1" -of csv=p=0 "$src" | head -1; }
w=$(probe stream=width); h=$(probe stream=height); dur=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$src")
cut=${3:-$dur}
at=${4:-$(awk "BEGIN{print $dur/2}")}
if [ "$h" -gt "$w" ]; then tall=1; big="scale=-2:'min(1920,ih)'"; else tall=0; big="scale='min(1920,iw)':-2"; fi
small="scale=-2:540"
ffmpeg -nostdin -v error -y -i "$src" -vf "$big" -c:v libx264 -preset slow -crf 23 -pix_fmt yuv420p -g 48 -c:a aac -b:a 128k -ar 48000 -movflags +faststart "$out/$id.mp4"
ffmpeg -nostdin -v error -y -i "$src" -t "$cut" -an -vf "$small" -c:v libx264 -preset slow -crf 28 -pix_fmt yuv420p -g 48 -movflags +faststart "$out/$id-s.mp4"
ffmpeg -nostdin -v error -y -ss "$at" -i "$src" -frames:v 1 -vf "$small" -c:v libwebp -q:v 78 "$out/$id.webp"
ls -l "$out/$id.mp4" "$out/$id-s.mp4" "$out/$id.webp" | awk '{printf "%9d  %s\n", $5, $9}'
echo
echo "stores.js 에 넣을 묶음:"
if [ "$tall" = 1 ]; then t=" tall: true,"; else t=""; fi
echo "  { id: '$id', name: '매장 이름',$t"
echo "    desc: '한 줄 설명',"
echo "    heart: '담은 마음',"
echo "    button: '단추 글', link: 'https://' },"

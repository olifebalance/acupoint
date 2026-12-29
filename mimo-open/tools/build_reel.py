"""작품 영상을 음악 박자에 맞춰 잘라 첫 화면 쇼릴을 만든다.

쓰는 법:  python3 tools/build_reel.py 음악.mp3 [효과음.wav]
          python3 tools/build_reel.py 앞서만든쇼릴.mp4
              박자 구성(BEAT, TOTAL_BEATS)이 같을 때: 그 쇼릴의 소리를 다시 섞지 않고 그대로 옮긴다.
              assets 밖에 복사해 둔 파일을 준다(결과가 assets/showreel.mp4 를 덮어쓰기 때문).
결과:     assets/showreel.mp4, assets/showreel-poster.jpg, assets/reel-meta.js(컷 시각표)

작품을 바꾸려면 assets/works/ 의 파일을 바꾸고 아래 SEGS 를 고친 뒤 다시 돌린다.
음악 파일은 저장소에 넣지 않는다(Epidemic Sound 구독 곡). 받을 때마다 커넥터로 내려받는다.
"""
import json, os, subprocess, sys

root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
music = sys.argv[1]
sfx = sys.argv[2] if len(sys.argv) > 2 else None
reuse = music.endswith(".mp4")   # 앞서 만든 쇼릴을 받았다: 소리를 그대로 옮긴다

BEAT = 0.5108          # 한 박 길이(초). 「Mojito」 약 117.5 BPM
MUSIC_START = 1.02     # 곡에서 쓰기 시작하는 지점(초). 킥이 들어오는 곳
FPS = 24
TOTAL_BEATS = 28       # 마지막 장면을 멈춘 채로 채우는 전체 길이
SRC_W, SRC_H = 1920, 1080   # 작품은 가로 영상이다. 세로(9:16)로 잘라 쓴다
# (작품, 시작 초, 박 수, 가로 중심 0~1, 위에서 자르기 시작하는 높이, 자르는 높이)
# 글자가 없는 장면만 고른다. 간판이나 자막이 잘려 보이면 높이를 줄여 피한다.
# 박 수의 합이 제목이 박히는 시각이 된다(지금 20박 = 10.2초)
SEGS = [("must", 4.3, 2, .58, 0, 880), ("gona", 4.3, 2, .5, 0, 1080), ("abyss", 0.0, 2, .62, 190, 890),
        ("hanna", 9.2, 2, .45, 0, 880), ("wise", 2.45, 2, .5, 0, 1080), ("sulgil", 3.1, 2, .45, 0, 1080),
        ("bitdaha", 6.1, 2, .45, 0, 1080),
        ("gona", 7.75, .5, .5, 0, 1080), ("abyss", 11.3, .5, .45, 0, 1080), ("bitdaha", 3.6, .5, .5, 0, 1080),
        ("hanna", 13.35, .5, .45, 0, 1080),
        ("sulgil", 8.75, 4, .45, 0, 1080)]

names = sorted({s[0] for s in SEGS})
inputs = []
for n in names: inputs += ["-i", os.path.join(root, "assets", "works", n + ".mp4")]
inputs += ["-i", music]
if sfx: inputs += ["-i", sfx]
fc, labels, b, cuts = [], [], 0.0, []
for i, (n, st, nb, cx, top, h) in enumerate(SEGS):
    f0 = round(b * BEAT * FPS); b += nb; f1 = round(b * BEAT * FPS); nf = f1 - f0
    cuts.append([round(f0 / FPS, 3), n])
    w = round(h * 9 / 16); x = max(0, min(SRC_W - w, round(cx * SRC_W - w / 2)))
    pad = f",tpad=stop_mode=clone:stop={round(TOTAL_BEATS * BEAT * FPS) - f1}" if i == len(SEGS) - 1 else ""
    fc.append(f"[{names.index(n)}:v]trim=start={st}:duration={nf / FPS + 0.2},setpts=PTS-STARTPTS,fps={FPS},"
              f"crop={w}:{h}:{x}:{top},scale=540:960,setsar=1,trim=end_frame={nf},setpts=PTS-STARTPTS{pad}[v{i}]")
    labels.append(f"[v{i}]")
dur = round(TOTAL_BEATS * BEAT * FPS) / FPS
m = len(names)
fc.append("".join(labels) + f"concat=n={len(SEGS)}:v=1:a=0,format=yuv420p[v]")
if reuse:
    audio = ["-map", f"{m}:a", "-c:a", "copy"]
else:
    fc.append(f"[{m}:a]atrim=start={MUSIC_START}:duration={dur},asetpts=PTS-STARTPTS,afade=t=out:st={dur - 2.4}:d=2.4[m]")
    if sfx:
        fc.append(f"[{m + 1}:a]volume=0.45,apad=whole_dur={dur}[s]")
        fc.append("[m][s]amix=inputs=2:duration=first:normalize=0,loudnorm=I=-18:TP=-1.5:LRA=11,aresample=44100[a]")
    else:
        fc.append("[m]loudnorm=I=-18:TP=-1.5:LRA=11,aresample=44100[a]")
    audio = ["-map", "[a]", "-c:a", "aac", "-b:a", "128k"]
out = os.path.join(root, "assets", "showreel.mp4")
subprocess.run(["ffmpeg", "-v", "error", "-y", *inputs, "-filter_complex", ";".join(fc), "-map", "[v]", *audio,
                "-c:v", "libx264", "-preset", "slow", "-crf", "22", "-g", "48", "-movflags", "+faststart",
                "-t", str(dur), out], check=True)
subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", "0.3", "-i", out, "-frames:v", "1", "-q:v", "4",
                os.path.join(root, "assets", "showreel-poster.jpg")], check=True)
with open(os.path.join(root, "assets", "reel-meta.js"), "w") as fh:   # 화면의 글자가 컷에 맞춰 바뀌게 하는 시각표
    fh.write("window.REEL=" + json.dumps({"titleAt": round(b * BEAT, 2), "cuts": cuts}, separators=(",", ":")) + ";\n")
print("showreel", dur, "초, 제목 시각", round(b * BEAT, 2))

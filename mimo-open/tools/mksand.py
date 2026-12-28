# 시안 "글자 끼우기" 화면을 만든다. 실제 사이트 파일(index.html, app.js, style.css)은 읽기만 하고 고치지 않는다.
# 셔터 앞 화면만 떼어 한 장짜리 페이지로 만들고, 글자 위에 미모만 다시 그리는 코드를 끼워 넣는다.
# 쓰는 법: python3 tools/mksand.py   → sandwich.html 이 나온다 (마스크 그림은 sandwich-draft/ 에 있어야 한다)
import re, pathlib
r = pathlib.Path(__file__).resolve().parent.parent
rd = lambda f: (r / f).read_text(encoding="utf-8")
MASK_N = len(list((r / "sandwich-draft").glob("m_*.webp")))
assert MASK_N > 0, "sandwich-draft/m_000.webp 부터 있어야 한다"

def rep(s, old, new):
    assert s.count(old) == 1, (old, s.count(old))
    return s.replace(old, new)

# ── 화면: 셔터 앞(stage)만 쓴다 ──
html = rd("index.html")
stage = re.search(r'(<div class="stage loading" id="stage">.*?)\n<!-- ───── 작업물', html, re.S).group(1)
stage = rep(stage, '''    <div class="pull-wrap" id="pullWrap">''', '''    <canvas class="over" id="over" aria-hidden="true"></canvas>
    <div class="sand-sw" id="sandSw" role="group" aria-label="글자 자리 고르기">
      <button type="button" data-m="now" aria-pressed="false">지금</button>
      <button type="button" data-m="a" aria-pressed="true">살짝 끼우기</button>
      <button type="button" data-m="b" aria-pressed="false">깊게 끼우기</button>
    </div>
    <div class="pull-wrap" id="pullWrap">''')

# 열린 뒤 제목이 나오기 전에도 시안으로 돌아올 수 있게 단추를 하나 둔다
stage = rep(stage, '  <button class="tap" id="tap" type="button" hidden>', '  <button class="sand-back" id="sandBack" type="button">셔터 다시 내리기</button>\n  <button class="tap" id="tap" type="button" hidden>')

# ── 스크립트: app.js 사본에 다섯 군데를 끼운다 ──
js = rd("app.js")
js = rep(js, "const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;\n", """const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
// [시안] 글자를 셔터와 미모 사이에 끼운다: 미모만 따낸 그림(마스크)으로 미모를 글자 위에 한 번 더 그린다
const over = $('over'), kx = over.getContext('2d'), sandSw = $('sandSw'), masks = new Array(%d);
let sand = 'a';
for (let i = 0; i < masks.length; i++) {
  const im = new Image();
  im.onload = () => { masks[i] = im; if (i === cur) draw(); };
  im.src = `sandwich-draft/m_${String(i).padStart(3, '0')}.webp`;
}
sandSw.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  sand = b.dataset.m; stage.dataset.sand = sand;
  sandSw.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
  draw();
});
stage.dataset.sand = sand;
$('sandBack').addEventListener('click', () => $('reset').click());
""" % MASK_N)
js = rep(js, "cv.width = Math.round(vw * dpr); cv.height = Math.round(vh * dpr);", "cv.width = Math.round(vw * dpr); cv.height = Math.round(vh * dpr); over.width = cv.width; over.height = cv.height;")
js = rep(js, "  slatCopy.style.fontSize = (M.person ? 44 : 66) * u + 'px';", "  slatCopy.style.fontSize = (M.person ? 44 : 66) * u + 'px';\n  sandSw.style.top = oy + 0.27 * fh + 'px';   // [시안] 고르는 단추는 간판과 셔터 사이 벽에 둔다")
js = rep(js, "  for (let k = i; !im && k >= 0; k--) im = frames[k];", "  let ki = i;\n  while (!im && ki > 0) im = frames[--ki];")
js = rep(js, "  slatCopy.style.transform = `translateY(${-(M.edges[0] - e) * s}px)`;", """  kx.setTransform(dpr, 0, 0, dpr, 0, 0); kx.clearRect(0, 0, vw, vh);      // [시안] 글자 위에 미모만 다시 그린다
  if (sand !== 'now' && masks[ki]) {
    kx.drawImage(masks[ki], ox, oy, fw + 0.6, fh);
    kx.globalCompositeOperation = 'source-in'; kx.drawImage(im, ox, oy, fw + 0.6, fh); kx.globalCompositeOperation = 'source-over';
  }
  slatCopy.style.transform = `translateY(${-(M.edges[0] - e) * s}px)`;""")

css = rd("style.css") + """
/* ── [시안] 글자 끼우기 ── */
.over{position:absolute;inset:0;width:100%;height:100%;display:block;pointer-events:none}
/* 미모 정수리가 "를"과 "엽" 사이 빈칸에 오도록 오른쪽으로 옮기고, 글자 아랫부분만 가리게 내린다 */
.stage[data-sand="a"].with-person .slat-copy{left:12.9%;top:6.4%}
.stage[data-sand="b"].with-person .slat-copy{left:12.9%;top:8.6%}
.sand-sw{position:absolute;left:50%;translate:-50% -50%;display:flex;gap:var(--s1);padding:var(--s1);border-radius:var(--r-pill);background:rgba(14,21,36,.78);white-space:nowrap}
.sand-sw button{min-height:var(--tap);padding:0 var(--s3);border:0;border-radius:var(--r-pill);background:none;color:var(--cream);font-weight:800;font-size:var(--fs-fine);letter-spacing:-.01em}
.sand-sw button[aria-pressed="true"]{background:var(--cream);color:var(--navy)}
/* 시안에는 아래 화면이 없으므로, 열린 뒤 아래로 가는 단추는 감춘다 */
.actions,.more{display:none!important}
.sand-back{position:absolute;left:50%;bottom:calc(var(--s6) + env(safe-area-inset-bottom,0px));translate:-50% 0;min-height:var(--tap);padding:0 var(--s5);border-radius:var(--r-pill);border:1.5px solid var(--line);background:var(--veil);color:var(--cream);font-weight:800;font-size:var(--fs-small)}
.top[hidden]~.sand-back,.titled .sand-back{display:none}
"""

scripts = "".join("<script>\n" + s + "</script>\n" for s in (rd("assets/shutter/meta.js"), rd("assets/shutter-mimo/meta.js"), rd("assets/reel-meta.js"), js))
page = f"""<!doctype html>
<html lang="ko">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>MIMO 글자 끼우기 시안</title>
<meta name="claude:viewport-fit-sides" content="cover">
<meta name="claude:search" content="MIMO 사이트 셔터 앞 화면의 시안. 셔터 위의 글자 '오늘도 스토어를 엽니다'를 셔터와 미모 사이에 끼워, 미모 머리가 글자를 살짝 가리게 한다. 지금, 살짝 끼우기, 깊게 끼우기 세 가지를 단추로 바꿔 본다.">
<meta name="theme-color" content="#0E1524">
<style>
{css}</style>
</head>
<body>
<main>
{stage}
</main>
{scripts}</body>
</html>
"""
(r / "sandwich.html").write_text(page, encoding="utf-8")
print("sandwich ok · masks", MASK_N)

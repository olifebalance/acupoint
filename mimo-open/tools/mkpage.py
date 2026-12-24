# 미리보기용 한 장짜리 페이지를 만든다: index.html 에 CSS와 스크립트를 넣어 한 파일로 합친다
# 쓰는 법: python3 tools/mkpage.py <나올 파일 경로>
import re, sys, pathlib
r = pathlib.Path(__file__).resolve().parent.parent
rd = lambda f: (r / f).read_text(encoding="utf-8")
body = re.search(r"<body>(.*)</body>", rd("index.html"), re.S).group(1)
for src in ("assets/shutter/meta.js", "assets/shutter-mimo/meta.js", "assets/reel-meta.js", "app.js", "sections.js"):
    tag = f'<script src="{src}"></script>'
    assert tag in body
    body = body.replace(tag, "<script>\n" + rd(src) + "</script>")
out = pathlib.Path(sys.argv[1]); out.parent.mkdir(parents=True, exist_ok=True)
out.write_text('<title>MIMO 셔터 인트로</title>\n<meta name="claude:viewport-fit-sides" content="cover">\n<style>\n' + rd("style.css") + "</style>\n" + body, encoding="utf-8")
print("page ok", out)

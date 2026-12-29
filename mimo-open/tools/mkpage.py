# 미리보기용 한 장짜리 페이지를 만든다: index.html 에 CSS와 스크립트를 넣어 한 파일로 합친다
# (종이 용의 three.min.js, dragon.js 는 넣지 않는다. app.js 가 assets/dragon/ 에서 불러온다)
# 쓰는 법: python3 tools/mkpage.py <나올 파일 경로>
import re, sys, pathlib
r = pathlib.Path(__file__).resolve().parent.parent
rd = lambda f: (r / f).read_text(encoding="utf-8")
body = re.search(r"<body>(.*)</body>", rd("index.html"), re.S).group(1)
for src in ("assets/shutter/meta.js", "assets/shutter-mimo/meta.js", "app.js", "stores.js", "sections.js"):
    tag = f'<script src="{src}"></script>'
    assert tag in body
    body = body.replace(tag, "<script>\n" + rd(src) + "</script>")
out = pathlib.Path(sys.argv[1]); out.parent.mkdir(parents=True, exist_ok=True)
SEARCH = "미모 스튜디오(MIMO AD STUDIO) 웹사이트. 스토어 셔터를 밀어 올리면 전단지를 접어 만든 종이 용이 나타나 스크롤을 따라 글과 스토어 광고 영상 카드 사이를 난다. 광고 영상을 눌러 크게 보고, 제작 문의 내용을 정리해 카카오톡으로 보낼 수 있다. 남색 바탕에 크림색 글자와 주황색 포인트."
out.write_text('<title>MIMO 셔터 인트로</title>\n<meta name="claude:search" content="' + SEARCH + '">\n<meta name="claude:viewport-fit-sides" content="cover">\n<style>\n' + rd("style.css") + "</style>\n" + body, encoding="utf-8")
print("page ok", out)

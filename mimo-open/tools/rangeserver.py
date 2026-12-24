# 영상 탐색(Range 요청)이 되는 작은 서버. 쓰는 법: python3 rangeserver.py <사이트 폴더>
import http.server, os, re, sys
os.chdir(sys.argv[1])
class H(http.server.SimpleHTTPRequestHandler):
    def send_head(self):
        r = self.headers.get('Range'); path = self.translate_path(self.path)
        if not r or not os.path.isfile(path): return super().send_head()
        size = os.path.getsize(path); m = re.match(r'bytes=(\d*)-(\d*)', r)
        a = int(m.group(1) or 0); b = min(int(m.group(2) or size - 1), size - 1)
        f = open(path, 'rb'); f.seek(a); self.send_response(206)
        self.send_header('Content-Type', self.guess_type(path)); self.send_header('Accept-Ranges', 'bytes')
        self.send_header('Content-Range', f'bytes {a}-{b}/{size}'); self.send_header('Content-Length', str(b - a + 1)); self.end_headers()
        self._left = b - a + 1; return f
    def copyfile(self, src, dst):
        n = getattr(self, '_left', None)
        if n is None: return super().copyfile(src, dst)
        while n > 0:
            d = src.read(min(65536, n))
            if not d: break
            dst.write(d); n -= len(d)
    def log_message(self, *a): pass
http.server.ThreadingHTTPServer(('127.0.0.1', 8791), H).serve_forever()

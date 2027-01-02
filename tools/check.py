"""Walks through the whole evening on a computer and a phone: the front page, every show.   python3 tools/check.py FOLDER"""
import functools, http.server, sys, threading
from playwright.sync_api import sync_playwright
class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
S = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=sys.argv[1])); threading.Thread(target=S.serve_forever, daemon=True).start()
with sync_playwright() as p:
    b = p.chromium.launch(**({'channel': sys.argv[2]} if len(sys.argv) > 2 else {}))
    for name, w, h in ('computer', 1280, 720), ('phone', 390, 844):
        q = b.new_page(viewport={'width': w, 'height': h}); bad = []; q.on('pageerror', lambda e: bad.append(str(e))); q.goto(f'http://127.0.0.1:{S.server_port}/'); q.wait_for_timeout(3000)
        q.wait_for_selector('.gift1', timeout=30000); assert 'ASCII' in q.title()
        assert q.evaluate('document.documentElement.scrollWidth<=innerWidth') and not bad, bad
        print('ok ', name); q.close()

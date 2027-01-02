"""Builds the test copy of the front page, hidden from search engines.   python3 tools/preview.py OUT"""
import pathlib, shutil, sys
R = pathlib.Path(__file__).resolve().parent.parent; A = R / 'ascii-anything'; O = pathlib.Path(sys.argv[1]); O.mkdir(parents=True, exist_ok=True)
s = (R / 'index.html').read_text()
s = s.replace('<meta charset="utf-8">', '<meta charset="utf-8"><meta name="robots" content="noindex,nofollow">', 1)
s = s.replace('./ascii-anything/', './').replace('ascii-anything/w0', 'w0').replace('url(ascii-anything/', 'url(')
(O / 'index.html').write_text(s)
for f in 'art.webp', 'font.woff2', 'favicon.svg', 'favicon.ico', 'favicon-96.png', 'icon-192.png', 'apple-touch-icon.png': shutil.copy(R / f, O / f)
for f in 'title.woff2', 'text.woff2', 'deva.woff2', 'lenis.js', 'walk.js', 'alive.js', 'w0.webp': shutil.copy(A / f, O / f)

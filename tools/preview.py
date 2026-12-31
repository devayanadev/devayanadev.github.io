"""Builds the test copy: the same pages, but midnight comes 15 seconds after opening.   python3 tools/preview.py OUT"""
import base64, pathlib, shutil, sys
R = pathlib.Path(__file__).resolve().parent.parent; A = R / 'ascii-anything'; O = pathlib.Path(sys.argv[1]); O.mkdir(parents=True, exist_ok=True)
b = lambda p: base64.b64encode(p.read_bytes()).decode()
def swap(s, a, c):
    assert a in s, a[:60]
    return s.replace(a, c)
hide = '<meta name="robots" content="noindex,nofollow">'
clock = "<script>{const real=Date.now.bind(Date),jump=Date.parse('2027-01-01T00:00:00+05:30')-real()-15500;Date.now=()=>real()+jump}</script>"
s = swap((R / 'index.html').read_text(), '<meta charset="utf-8">', '<meta charset="utf-8">' + hide + clock)
s = s.replace('./ascii-anything/', './').replace('ascii-anything/w0', 'w0').replace('url(ascii-anything/', 'url(')
for f in 'title', 'text', 'deva': shutil.copy(A / f'{f}.woff2', O / f'{f}.woff2')
(O / 'index.html').write_text(swap(s, 'https://ascii-anything.devayana.dev/', 'gift.html'))
for f in 'art.webp', 'favicon.svg', 'favicon.ico', 'favicon-96.png', 'icon-192.png', 'apple-touch-icon.png': shutil.copy(R / f, O / f)
h, c, j = ((A / f).read_text() for f in ('index.html', 'style.css', 'app.js'))
c = swap(c, '/deva.woff2', 'deva.woff2')
for f in 'mono', 'text', 'bold', 'title': c = swap(c, f'/{f}.woff2', 'data:font/woff2;base64,' + b(A / f'{f}.woff2'))
j = swap(j, "WebAssembly.instantiateStreaming(fetch('/shows.wasm'),", "WebAssembly.instantiate(Uint8Array.from(atob('" + b(A / 'shows.wasm') + "'),c=>c.charCodeAt(0)),")
for f in 'lenis.js', 'walk.js', 'alive.js', 'deva.woff2': shutil.copy(A / f, O / f)
h = swap(h, '<meta charset="utf-8">', '<meta charset="utf-8">' + hide)
h = swap(h, '<link rel="stylesheet" href="/style.css">', '<style>' + c + '</style>')
h = swap(h, '<link rel="preload" href="/shows.wasm" as="fetch" crossorigin>', '')
h = swap(h, '<script type="module" src="/app.js"></script>', '<script>window.LEFT=-1</script><script type="module">' + j + '</script>')
for f in sorted(A.glob('[wt][0-9].webp')): shutil.copy(f, O / f.name); h = swap(h, '"/' + f.name, '"' + f.name)
(O / 'gift.html').write_text(swap(h, 'href="https://devayana.dev/"', 'href="./"'))

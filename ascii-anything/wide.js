// "Rotate view": on an upright phone, show the full desktop layout sideways.
// The page is loaded again in a 1100px wide frame, so its desktop CSS applies.
(() => {
  if (window.top !== window) return;
  const phone = matchMedia('(orientation:portrait) and (max-width:760px)');
  const W = 1100;
  // The choices are not buttons on top of the page. They surface out of it like ink in water,
  // and once chosen they melt back into it, leaving one small ember that calls them again.
  const base = document.currentScript.src, at = f => new URL(f, base).href;
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const css = document.createElement('style');
  css.textContent = `@font-face{font-family:dvWords;src:url(${at('title.woff2')});font-display:swap}
.dv{position:fixed;z-index:2147483647;left:0;right:0;display:flex;flex-direction:column;align-items:center;pointer-events:none}
.dv[hidden]{display:none}
.dv-low{bottom:0;padding-bottom:max(6px,env(safe-area-inset-bottom))}.dv-high{top:0;padding-top:4px}
.dv-low .dv-words{padding:4px 34px 0}
.dv-words{position:relative;display:flex;gap:2px;white-space:nowrap;padding:4px 20px 0;visibility:hidden;transition:visibility 0s 2.2s}
.dv-words button{all:unset;cursor:pointer;padding:12px 10px;font:22px/1.2 dvWords,serif;color:transparent;-webkit-tap-highlight-color:transparent}
.dv-words.dv-plain button{color:#f0cf98}
.dv-words button:focus-visible{text-decoration:underline;text-decoration-color:#f0cf98}
.dv-on .dv-words{visibility:visible;transition:none;pointer-events:auto}
.dv-ember{all:unset;pointer-events:auto;cursor:pointer;width:44px;height:30px;display:grid;place-items:center}
.dv-ember::after{content:'';width:5px;height:5px;border-radius:50%;background:#ffd9a0;box-shadow:0 0 6px 2px #f2b65caa,0 0 18px 7px #f2b65c2e;animation:dv-breathe 4.5s ease-in-out infinite}
.dv-on .dv-ember{visibility:hidden}.dv-ember:focus-visible{outline:1px solid #f2b65c66;border-radius:9px}
.dv .dv-ember{position:absolute;right:calc(50% - 22px)}
.dv-low .dv-ember{bottom:max(0px,env(safe-area-inset-bottom))}.dv-high .dv-ember{top:0}
.dv:not(.dv-on) .dv-ember{right:max(0px,env(safe-area-inset-right));transition:right 1.6s cubic-bezier(.45,0,.2,1) .9s}
@media (prefers-reduced-motion:reduce){.dv:not(.dv-on) .dv-ember{transition:none}}
@keyframes dv-breathe{50%{opacity:.35}}
@media (prefers-reduced-motion:reduce){.dv-ember::after{animation:none}}`;
  document.head.append(css);
  // Chitra's phenomenon: the painting's own strokes stir into the words, and forget them again.
  const chitra = import(at('phenomenon.js?v=4'));
  // A place for choices: words that surface, and the ember left behind.
  function shelf(where, buttons) {
    const el = document.createElement('div'), words = document.createElement('div'), ember = document.createElement('button');
    el.className = 'dv ' + where;
    words.className = 'dv-words';
    words.append(...buttons);
    ember.className = 'dv-ember';
    ember.setAttribute('aria-label', 'Viewing choices');
    el.append(words, ember);
    let timer, y0, sky;
    const ready = chitra.then(m => { sky = m.choices(words); }).catch(() => words.classList.add('dv-plain'));
    const api = {
      el,
      show(ms = 7500) {
        clearTimeout(timer);
        y0 = scrollY;
        if (!el.classList.contains('dv-on')) { el.classList.add('dv-on'); ready.then(() => sky && el.classList.contains('dv-on') && sky.form()); }
        timer = setTimeout(api.hide, ms);
      },
      moved: () => Math.abs(scrollY - y0) > 80,
      hide() {
        clearTimeout(timer);
        if (!el.classList.contains('dv-on')) return;
        el.classList.remove('dv-on');
        if (sky) sky.melt();
      }
    };
    ember.onclick = () => api.show();
    return api;
  }
  // How often the paintings redraw. Chitra reads this choice.
  const saved = () => { try { return localStorage.getItem('fps') || 'auto'; } catch { return 'auto'; } };
  const rates = [];
  const name = () => rates.forEach(b => { b.textContent = 'FPS ' + (saved() === 'auto' ? 'Auto' : saved()); });
  function rate(home) {
    const b = document.createElement('button');
    b.onclick = () => {
      try { localStorage.setItem('fps', { auto: '30', 30: '60', 60: '120', 120: 'auto' }[saved()] || 'auto'); } catch {}
      name();
      home().show(1800);   // time to tap again, then it sinks back
    };
    rates.push(b);
    name();
    return b;
  }
  // The Devi yantra, painted in sindoor and breathing, while the sideways page opens.
  const mark = at('yantra-paint.webp');
  function loader() {
    const c = new Image();
    c.src = mark;
    c.alt = '';
    c.style.cssText = 'position:absolute;left:50%;top:50%;width:min(300px,80vmin);translate:-50% -50%;pointer-events:none';
    c.animate?.([{ filter: 'brightness(.72)' }, { filter: 'brightness(1.4)' }], { duration: 2200, iterations: Infinity, direction: 'alternate', easing: 'ease-in-out' });
    return c;
  }
  const btn = document.createElement('button');
  btn.textContent = 'Rotate view';
  let box, frame, overflow, flipped = false, turned = false;
  // Sideways is the default on an upright phone. Choosing "Phone view" is respected for this visit.
  const remember = v => { try { sessionStorage.setItem('dvPhone', v); } catch {} };
  const prefersPhone = () => { try { return sessionStorage.getItem('dvPhone') === '1'; } catch { return false; } };

  // No frame is ever seen. The painting is already flowing, it is the painting that turns,
  // and the sideways page surfaces out of it, always large enough to hide its own edges.
  const QUARTER = Math.PI / 2, smooth = v => { v = Math.max(0, Math.min(1, v)); return v * v * (3 - 2 * v); };
  const ease = v => { v = Math.max(0, Math.min(1, v)); return v * v * v * (v * (v * 6 - 15) + 10); };
  let ang = 0, spin = 0;
  const way = () => flipped ? -1 : 1;
  // How large a w by h sheet, turned by a, must be to leave no corner of the screen bare.
  const cover = (w, h, a) => { const c = Math.abs(Math.cos(a)), s = Math.abs(Math.sin(a)), vw = innerWidth, vh = innerHeight; return Math.max((vw * c + vh * s) / w, (vw * s + vh * c) / h); };
  function fit() {
    const vw = innerWidth, vh = innerHeight, s = vh / W;
    Object.assign(box.querySelector('.dv-turn').style, { position: 'absolute', left: '50%', top: '50%', width: vh + 'px', height: vw + 'px', transform: `translate(-50%,-50%) rotate(${way() * ang}rad) scale(${cover(vh, vw, ang)})` });
    frame.style.cssText = `border:0;width:${W}px;height:${Math.round(vw / s)}px;transform-origin:0 0;transform:scale(${s})`;
  }
  // The painting that is really on a page, still moving: its painted canvases, else its still picture.
  const painting = doc => {
    const live = [...doc.querySelectorAll('#walk, canvas#film, canvas#screen')].filter(c => !c.classList.contains('gone') && c.getClientRects().length > 0 && c.getBoundingClientRect().bottom > 0 && c.getBoundingClientRect().top < doc.defaultView.innerHeight && c.ownerDocument.defaultView.getComputedStyle(c).opacity > 0);
    return live.length ? live : [...doc.querySelectorAll('.stage .shot img')].slice(0, 1);
  };
  const lay = (x, im, w, h) => {
    const r = im.getBoundingClientRect(), win = im.ownerDocument.defaultView, kx = w / win.innerWidth, ky = h / win.innerHeight;
    try { x.drawImage(im, r.left * kx, r.top * ky, r.width * kx, r.height * ky); } catch {}
  };
  // Where the light is in a painting, as a share of its width and height from the middle.
  const lightIn = list => {
    const n = 32, x = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
    x.canvas.width = x.canvas.height = n;
    for (const im of list) lay(x, im, n, n);
    const px = x.getImageData(0, 0, n, n).data, lum = new Float32Array(n * n);
    for (let i = 0; i < n * n; i++) lum[i] = px[i * 4] * .5 + px[i * 4 + 1] * .4 + px[i * 4 + 2] * .1;
    let best = 0, at2 = [0, 0];
    for (let j = 4; j < n - 4; j++) for (let i = 4; i < n - 4; i++) {
      let v = 0;
      for (let dj = -2; dj <= 2; dj++) for (let di = -2; di <= 2; di++) v += lum[(j + dj) * n + i + di];
      if (v > best) { best = v; at2 = [(i + .5) / n - .5, (j + .5) / n - .5]; }
    }
    return at2;
  };
  const turned2 = (x, y, a) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)];
  // One shot, as a film would take it: push in on the light, roll the world round it, draw back to the wide view.
  // from and to: 0 is upright, 1 is sideways.
  function flow(node, from, to, ms, done) {
    const turn = node.querySelector('.dv-turn'), inner = node.querySelector('iframe').contentWindow;
    // Drawing from inside the other page's frame finds both paintings freshly painted.
    const next = step => inner.requestAnimationFrame(() => step(performance.now()));
    const dpr = 1, vw = innerWidth, vh = innerHeight, far = Math.hypot(vw, vh), sg = way(), id = ++spin;
    const sheet = () => { const c = document.createElement('canvas'), x = c.getContext('2d'); c.width = vw * dpr; c.height = vh * dpr; x.scale(dpr, dpr); c.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none'; return x; };
    const world = sheet(), paint = sheet();
    const small = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
    const soft = [small(vw, vh), small(vh, vw)], cool = [small(24, 24), small(24, 24)];
    let frames = 0;
    node.prepend(world.canvas);
    node.append(paint.canvas);
    const pick = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
    pick.canvas.width = pick.canvas.height = 64;
    const dabs = Array.from({ length: 360 }, () => ({ a: Math.random() * 6.283, r: Math.sqrt(Math.random()) * far * .7, w: 1.5 + Math.random() * 6, l: .08 + Math.random() * .22, v: .015 + Math.random() * .045, rgb: '60,70,110' }));
    // The two lights are matched: the one before the turn becomes the one after it.
    let A, B;
    const look = () => {
      const u1 = lightIn(painting(document)), u2 = lightIn(painting(inner.document));
      A = { x: u1[0] * vw, y: u1[1] * vh };
      A.sx = vw / 2 + A.x; A.sy = vh / 2 + A.y;
      B = { x: u2[0] * vh, y: u2[1] * vw };
      const [bx, by] = turned2(B.x, B.y, sg * QUARTER);
      B.sx = vw / 2 + bx; B.sy = vh / 2 + by;
    };
    // each stroke takes the colour that lies under it
    const colour = () => {
      try {
        pick.drawImage(world.canvas, 0, 0, 64, 64);
        const px = pick.getImageData(0, 0, 64, 64).data, at64 = (v, size) => Math.max(0, Math.min(63, v / size * 64 | 0));
        for (const d of dabs) { const i = (at64(A.sy + d.r * Math.sin(d.a), vh) * 64 + at64(A.sx + d.r * Math.cos(d.a), vw)) * 4; d.rgb = `${px[i] + 22},${px[i + 1] + 18},${px[i + 2] + 26}`; }
      } catch {}
    };
    // A painting with no edge: its colours run on around it, and it fades into them.
    const hang = (list, sheet2, mist, light, px, py, a, z, alpha, fresh) => {
      if (alpha <= 0) return;
      const w = sheet2.width, h = sheet2.height, x = sheet2.getContext('2d');
      // painting the sheet is the heavy part, so it is renewed only now and then; turning it is cheap
      if (fresh || !sheet2.painted) {
      sheet2.painted = true;
      x.globalCompositeOperation = 'source-over';
      x.clearRect(0, 0, w, h);
      x.fillStyle = '#0a070c';
      x.fillRect(0, 0, w, h);
      for (const im of list) lay(x, im, w, h);
      mist.getContext('2d').drawImage(sheet2, 0, 0, 24, 24);
      // wear the sheet away towards its rim
      x.globalCompositeOperation = 'destination-out';
      for (const [x0, y0, x1, y1] of [[0, 0, w * .2, 0], [w, 0, w * .8, 0], [0, 0, 0, h * .2], [0, h, 0, h * .8]]) {
        const g = x.createLinearGradient(x0, y0, x1, y1);
        g.addColorStop(0, '#000'); g.addColorStop(1, 'rgba(0,0,0,0)');
        x.fillStyle = g;
        x.fillRect(0, 0, w, h);
      }
      }
      world.save();
      world.translate(px, py);
      world.rotate(a);
      world.scale(z, z);
      world.translate(-light.x, -light.y);
      world.globalAlpha = alpha * .8;
      world.drawImage(mist, -far * 1.5, -far * 1.5, far * 3, far * 3);
      world.globalAlpha = alpha;
      world.drawImage(sheet2, -w / 2, -h / 2);
      world.restore();
    };
    let t0, first = true;
    const step = now => {
      if (id !== spin) return;
      t0 ??= now;
      const u = Math.min(1, (now - t0) / ms), q = from + (to - from) * u, t = (now - t0) / 1000;
      if (first) look();
      // the camera: it leans in first, then rolls, then draws back
      const roll = ease((q - .1) / .58), move = ease(q / .68), near = Math.sin(Math.PI * ease(q)), over = smooth((q - .28) / .36);
      ang = roll * QUARTER;
      const px = A.sx + (B.sx - A.sx) * move, py = A.sy + (B.sy - A.sy) * move, a = sg * ang, back = a - sg * QUARTER;
      const z = 1 + .6 * near;
      world.canvas.style.opacity = smooth(q / .1);
      world.globalAlpha = 1;
      world.fillStyle = '#0a070c';
      world.fillRect(0, 0, vw, vh);
      const fresh = frames++ % 4 === 0;
      // going in, the page beneath is taken once and then rests; coming back it keeps moving
      hang(painting(document), soft[0], cool[0], A, px, py, a, z, 1, fresh && to < from);
      if (to > from && frames === 2) document.documentElement.dataset.covered = '1';
      hang(painting(inner.document), soft[1], cool[1], B, px, py, back, z, over, fresh);
      if (first) { colour(); first = false; }
      // one light, and the dark closing in around it while the world turns
      const dark = world.createRadialGradient(px, py, far * .06, px, py, far * .55);
      dark.addColorStop(0, 'rgba(10,7,12,0)');
      dark.addColorStop(1, `rgba(10,7,12,${.9 * near})`);
      world.fillStyle = dark;
      world.fillRect(0, 0, vw, vh);
      // brush strokes that never stop, drawn long by the turn itself
      const rush = Math.sin(Math.PI * roll);
      paint.clearRect(0, 0, vw, vh);
      paint.lineCap = 'round';
      const seen = .28 * smooth(Math.min(u, 1 - u) / .28);
      for (const d of dabs) {
        const at1 = d.a + a + sg * d.v * t * 2, tail = d.l * (.3 + rush * (.6 + d.r / far));
        paint.strokeStyle = `rgba(${d.rgb},${seen})`;
        paint.lineWidth = d.w;
        paint.beginPath();
        paint.arc(px, py, d.r * z, at1 - sg * tail, at1, sg < 0);
        paint.stroke();
      }
      // the wide scene comes out of the same light as the camera draws back
      turn.style.opacity = smooth((q - .7) / .28);
      // the same placing as the painting under it: held by its light
      turn.style.transform = `translate(-50%,-50%) translate(${px - vw / 2}px,${py - vh / 2}px) rotate(${a}rad) scale(${z}) translate(${-B.x}px,${-B.y}px)`;
      if (u < 1) return next(step);
      world.canvas.remove();
      paint.canvas.remove();
      done();
    };
    next(step);
  }
  function open(asked) {
    if (box) return;
    turned = false;
    ang = 0;
    spin++;
    box = document.createElement('div');
    box.style.cssText = 'position:fixed;inset:0;z-index:2147483646;overflow:hidden;pointer-events:none';
    const turn = document.createElement('div');
    turn.className = 'dv-turn';
    turn.style.opacity = '0';
    frame = document.createElement('iframe');
    frame.title = document.title;
    frame.allow = 'clipboard-write; web-share; autoplay; fullscreen';
    frame.src = (document.getElementById('road') ? '/reveal.html' : location.pathname + location.search) + location.hash;
    // When asked for, the yantra waits with them; by itself, the upright page stays until the turn is ready.
    const wait = asked ? loader() : null;
    if (wait) { wait.style.zIndex = 2147483647; wait.style.position = 'fixed'; document.body.append(wait); }
    const back = document.createElement('button');
    back.textContent = 'Phone view';
    back.onclick = () => { remember('1'); history.back(); };
    // Turn the page the other way round, for people who hold the phone that way.
    const flip = document.createElement('button');
    flip.textContent = 'Flip';
    flip.onclick = () => { if (!turned) return; flipped = !flipped; turn.style.transition = calm ? '' : 'transform 2.4s cubic-bezier(.65,0,.25,1)'; fit(); side.hide(); setTimeout(() => { turn.style.transition = ''; }, 2500); };
    const side = shelf('dv-high', [back, flip, rate(() => side)]);
    const mine = box;
    frame.onload = () => {
      // Links that leave this site must open in the real window, not in the frame.
      frame.contentDocument.addEventListener('click', e => {
        const a = e.target.closest('a[href]');
        if (a && a.origin !== location.origin) a.target = '_top';
      }, true);
      setTimeout(() => {
        if (box !== mine) return;
        wait?.remove();
        home.hide();
        home.el.hidden = true;
        const arrive = () => {
          if (box !== mine) return;
          turned = true;
          ang = QUARTER;
          turn.style.opacity = '1';
          fit();
          box.style.background = '#0a070c';
          box.style.pointerEvents = 'auto';
          document.documentElement.dataset.covered = '1';
          side.show();
        };
        if (calm) arrive(); else flow(box, 0, 1, 5200, arrive);
      }, 900);
    };
    turn.append(frame, side.el);
    box.append(turn);
    overflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    document.body.append(box);
    history.pushState({ wide: 1 }, '');
    fit();
  }
  function close() {
    if (!box) return;
    const old = box, done = () => { old.remove(); if (!box) document.documentElement.style.overflow = overflow; };
    box = null;
    delete document.documentElement.dataset.covered;
    // Going back by choice turns the same way home. Really turning the phone needs no show.
    if (turned && !calm && phone.matches) { old.style.background = ''; old.style.pointerEvents = 'none'; old.querySelector('.dv-turn').style.transition = ''; flow(old, 1, 0, 3400, done); }
    else { spin++; done(); }
    rates.length = 1;
    name();
    home.el.hidden = !phone.matches;
  }
  btn.onclick = () => { remember(''); open(true); };
  addEventListener('popstate', close);
  addEventListener('resize', () => box && fit());
  phone.addEventListener('change', () => { if (box && !phone.matches) history.back(); else if (!box) { home.el.hidden = !phone.matches; if (phone.matches && !prefersPhone()) open(); } });
  const home = shelf('dv-low', [btn, rate(() => home)]);
  home.el.hidden = !phone.matches;
  document.body.append(home.el);
  // First let the upright page be seen, and the loader finish, then turn.
  const first = () => document.documentElement.classList.contains('loading') ? setTimeout(first, 300) : setTimeout(() => { if (phone.matches && !prefersPhone()) open(); }, 900);
  if (phone.matches && !prefersPhone()) first();
  addEventListener('scroll', () => { if (home.moved()) home.hide(); }, { passive: true });
})();

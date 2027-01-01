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

  // The page is kept centred and turned about its middle, so the turn itself can be watched.
  function fit() {
    const vw = innerWidth, vh = innerHeight, s = vh / W;
    const at = turned ? `rotate(${flipped ? -90 : 90}deg) scale(1)` : `rotate(0deg) scale(${vw / vh})`;
    Object.assign(box.firstChild.style, { position: 'absolute', left: '50%', top: '50%', width: vh + 'px', height: vw + 'px', transform: 'translate(-50%,-50%) ' + at });
    frame.style.cssText = `border:0;width:${W}px;height:${Math.round(vw / s)}px;transform-origin:0 0;transform:scale(${s})`;
  }
  // Wet strokes in the painting's own colours, carried round with the page.
  function swirl(ms) {
    const im = new Image();
    im.onload = () => {
      if (!box) return;
      const c = document.createElement('canvas'), x = c.getContext('2d'), vw = innerWidth, vh = innerHeight, far = Math.hypot(vw, vh) / 2;
      c.width = vw; c.height = vh;
      c.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none';
      const pick = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
      pick.canvas.width = pick.canvas.height = 64;
      pick.drawImage(im, 0, 0, 64, 64);
      const px = pick.getImageData(0, 0, 64, 64).data;
      const dabs = Array.from({ length: 900 }, () => {
        const a = Math.random() * 6.283, r = Math.sqrt(Math.random()) * far, i = (Math.random() * 4096 | 0) * 4;
        return { a, r, w: 2 + Math.random() * 9, l: .12 + Math.random() * .34, rgb: `${px[i] + 30},${px[i + 1] + 25},${px[i + 2] + 35}` };
      });
      box.append(c);
      x.lineCap = 'round';
      let t0;
      const step = now => {
        t0 ??= now;
        const u = (now - t0) / ms;
        if (u >= 1 || !box) return c.remove();
        x.clearRect(0, 0, vw, vh);
        for (const d of dabs) {
          const v = Math.max(0, Math.min(1, u * 1.35 - d.r / far * .35)), e = v * v * (3 - 2 * v);
          const a = d.a + e * Math.PI / 2 * (flipped ? -1 : 1), tail = d.l * Math.sin(Math.PI * v);
          x.strokeStyle = `rgba(${d.rgb},${.55 * Math.sin(Math.PI * u)})`;
          x.lineWidth = d.w;
          x.beginPath();
          x.arc(vw / 2, vh / 2, d.r, a - tail * (flipped ? -1 : 1), a, flipped);
          x.stroke();
        }
        requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    };
    im.src = at('w0.webp');
  }
  function open(asked) {
    if (box) return;
    turned = false;
    box = document.createElement('div');
    box.style.cssText = 'position:fixed;inset:0;z-index:2147483646;overflow:hidden;opacity:0;pointer-events:none;transition:opacity .7s';
    const turn = document.createElement('div');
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
    flip.onclick = () => { flipped = !flipped; fit(); side.hide(); };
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
        box.style.background = '#0a070c';
        box.style.opacity = '1';
        setTimeout(() => {
          if (box !== mine) return;
          turned = true;
          if (!calm) { turn.style.transition = 'transform 2.8s cubic-bezier(.65,0,.25,1)'; swirl(2900); }
          fit();
          setTimeout(() => { if (box !== mine) return; box.style.pointerEvents = 'auto'; document.documentElement.dataset.covered = '1'; side.show(); }, calm ? 0 : 2900);
        }, calm ? 0 : 800);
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
    box.remove();
    box = null;
    document.documentElement.style.overflow = overflow;
    delete document.documentElement.dataset.covered;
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

// "Rotate view": on an upright phone, show the full desktop layout sideways.
// The page is loaded again in a 1100px wide frame, so its desktop CSS applies.
(() => {
  if (window.top !== window) return;
  const phone = matchMedia('(orientation:portrait) and (max-width:760px)');
  const W = 1100;
  // The choices are not buttons on top of the page. They surface out of it like ink in water,
  // and once chosen they melt back into it, leaving one small ember that calls them again.
  const at = f => new URL(f, document.currentScript.src).href;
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
  // Two lights on an endless path, shown while the sideways page opens.
  function loader() {
    const c = document.createElement('canvas');
    c.width = 480; c.height = 240;
    c.style.cssText = 'position:absolute;left:50%;top:50%;width:240px;translate:-50% -50%;pointer-events:none';
    const g = c.getContext('2d');
    (function draw(ms) {
      if (ms && !c.isConnected) return;
      g.clearRect(0, 0, 480, 240);
      g.globalCompositeOperation = 'lighter';
      const t = (ms || 0) / 420, meet = Math.abs(Math.cos(t)) ** 8;
      for (const [way, colour] of [[1, '90,190,255'], [-1, '242,182,92']]) {
        for (let i = 26; i >= 0; i--) {
          const a = Math.PI / 2 + way * (t - i * 0.06), d = 1 + Math.sin(a) ** 2;
          const x = 240 + 190 * Math.cos(a) / d, y = 120 + 190 * Math.sin(a) * Math.cos(a) / d;
          const white = i < 6 ? meet : 0;
          g.fillStyle = white > 0.5 ? `rgba(255,250,235,${(1 - i / 27) * 0.5})` : `rgba(${colour},${(1 - i / 27) * 0.35})`;
          g.beginPath(); g.arc(x, y, 13 * (1 - i / 34) + 4 * meet, 0, 7); g.fill();
        }
      }
      requestAnimationFrame(draw);
    })(0);
    return c;
  }
  const btn = document.createElement('button');
  btn.textContent = 'Rotate view';
  let box, frame, overflow, flipped = false;

  function fit() {
    const vw = innerWidth, vh = innerHeight, s = vh / W;
    box.firstChild.style.cssText = `position:absolute;left:${flipped ? 0 : vw}px;top:${flipped ? vh : 0}px;width:${vh}px;height:${vw}px;transform-origin:0 0;transform:rotate(${flipped ? -90 : 90}deg)`;
    frame.style.cssText = `border:0;width:${W}px;height:${Math.round(vw / s)}px;transform-origin:0 0;transform:scale(${s})`;
  }
  function open() {
    box = document.createElement('div');
    box.style.cssText = 'position:fixed;inset:0;z-index:2147483647;background:#0a070c;overflow:hidden';
    const turn = document.createElement('div');
    frame = document.createElement('iframe');
    frame.title = document.title;
    frame.allow = 'clipboard-write; web-share; autoplay; fullscreen';
    frame.src = location.href;
    // Links that leave this site must open in the real window, not in the frame.
    const wait = loader();
    frame.onload = () => {
      setTimeout(() => wait.remove(), 500);
      frame.contentDocument.addEventListener('click', e => {
        const a = e.target.closest('a[href]');
        if (a && a.origin !== location.origin) a.target = '_top';
      }, true);
    };
    const back = document.createElement('button');
    back.textContent = 'Phone view';
    back.onclick = () => history.back();
    // Turn the page the other way round, for people who hold the phone that way.
    const flip = document.createElement('button');
    flip.textContent = 'Flip';
    flip.onclick = () => { flipped = !flipped; fit(); side.hide(); };
    const side = shelf('dv-high', [back, flip, rate(() => side)]);
    turn.append(frame, wait, side.el);
    box.append(turn);
    overflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    document.body.append(box);
    home.hide();
    home.el.hidden = true;
    setTimeout(() => side.show(), 900);
    document.documentElement.dataset.covered = '1';   // the page behind stops painting
    fit();
    history.pushState({ wide: 1 }, '');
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
  btn.onclick = open;
  addEventListener('popstate', close);
  addEventListener('resize', () => box && fit());
  phone.addEventListener('change', () => { if (box && !phone.matches) history.back(); else if (!box) home.el.hidden = !phone.matches; });
  const home = shelf('dv-low', [btn, rate(() => home)]);
  home.el.hidden = !phone.matches;
  document.body.append(home.el);
  // Offered once to a new visitor; after that only the ember waits.
  let seen = false;
  try { seen = localStorage.getItem('dvSeen') === '1'; } catch {}
  if (!seen && phone.matches) setTimeout(() => { home.show(); try { localStorage.setItem('dvSeen', '1'); } catch {} }, 2500);
  addEventListener('scroll', () => { if (home.moved()) home.hide(); }, { passive: true });
})();

// "Rotate view": on an upright phone, show the full desktop layout sideways.
// The page is loaded again in a 1100px wide frame, so its desktop CSS applies.
(() => {
  if (window.top !== window) return;
  const phone = matchMedia('(orientation:portrait) and (max-width:760px)');
  const W = 1100;
  // The choices are not buttons on top of the page. They surface out of it like ink in water,
  // and once chosen they run back into it, leaving one small ember that calls them again.
  const at = f => new URL(f, document.currentScript.src).href;
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const css = document.createElement('style');
  css.textContent = `@font-face{font-family:dvWords;src:url(${at('title.woff2')});font-display:swap}
.dv{position:fixed;z-index:2147483647;left:0;right:0;display:flex;flex-direction:column;align-items:center;pointer-events:none}
.dv[hidden]{display:none}
.dv-low{bottom:0;padding-bottom:max(6px,env(safe-area-inset-bottom))}.dv-high{top:0;padding-top:4px}
.dv-low .dv-ember{position:absolute;bottom:max(2px,env(safe-area-inset-bottom))}.dv-low .dv-words{padding:4px 34px 0}
.dv-words{display:flex;gap:6px;white-space:nowrap;padding:18px 34px 2px;background:radial-gradient(closest-side,#05040ae0,#05040a99 55%,transparent);visibility:hidden;transition:visibility 0s 1.4s}
.dv-words button{all:unset;cursor:pointer;padding:12px 10px;font:19px/1.2 dvWords,serif;color:#f0cf98;text-shadow:0 0 14px #f2b65c66,0 1px 3px #000;opacity:0;filter:blur(12px);transform:translateY(26px) scale(1.18);transition:opacity 1.3s,filter 1.4s,transform 1.4s cubic-bezier(.2,.7,.2,1);-webkit-tap-highlight-color:transparent}
.dv-words button:focus-visible{text-decoration:underline}
.dv-on .dv-words{visibility:visible;transition:none;pointer-events:auto}
.dv-on .dv-words button{opacity:1;filter:blur(0);transform:none}
.dv-gone .dv-words button{transform:translateY(-6px) scale(1.5)}
.dv-ember{all:unset;pointer-events:auto;cursor:pointer;width:44px;height:30px;display:grid;place-items:center}
.dv-ember::after{content:'';width:5px;height:5px;border-radius:50%;background:#ffd9a0;box-shadow:0 0 6px 2px #f2b65caa,0 0 18px 7px #f2b65c2e;animation:dv-breathe 4.5s ease-in-out infinite}
.dv-on .dv-ember{visibility:hidden}.dv-ember:focus-visible{outline:1px solid #f2b65c66;border-radius:9px}
@keyframes dv-breathe{50%{opacity:.35}}
@media (prefers-reduced-motion:reduce){.dv-words button{transform:none!important;filter:none!important}.dv-ember::after{animation:none}}`;
  document.head.append(css);
  // the ragged edge of ink, only while the words are moving
  document.body.insertAdjacentHTML('beforeend', '<svg width="0" height="0" style="position:absolute" aria-hidden="true"><filter id="dv-ink" x="-40%" y="-150%" width="180%" height="400%"><feTurbulence type="fractalNoise" baseFrequency=".025 .06" numOctaves="3" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="0" xChannelSelector="R" yChannelSelector="G"/></filter></svg>');
  const warp = document.querySelector('#dv-ink feDisplacementMap');
  function swirl(el, from, to) {
    if (calm) return;
    const t0 = performance.now();
    el.style.filter = 'url(#dv-ink)';
    (function step(now) {
      const k = Math.min(1, ((now || t0) - t0) / 1400), e = 1 - (1 - k) ** 2;
      warp.setAttribute('scale', Math.max(0, from + (to - from) * e));
      if (k < 1) requestAnimationFrame(step); else el.style.filter = '';
    })();
  }
  // A place for choices: words that surface, and the ember left behind.
  function shelf(where, buttons) {
    const el = document.createElement('div'), words = document.createElement('div'), ember = document.createElement('button');
    el.className = 'dv ' + where;
    words.className = 'dv-words';
    words.append(...buttons);
    ember.className = 'dv-ember';
    ember.setAttribute('aria-label', 'Viewing choices');
    el.append(words, ember);
    let timer, y0;
    const api = {
      el,
      show(ms = 6000) {
        clearTimeout(timer);
        y0 = scrollY;
        if (!el.classList.contains('dv-on')) { el.classList.remove('dv-gone'); el.classList.add('dv-on'); swirl(words, 46, 0); }
        timer = setTimeout(api.hide, ms);
      },
      moved: () => Math.abs(scrollY - y0) > 80,
      hide() {
        clearTimeout(timer);
        if (!el.classList.contains('dv-on')) return;
        el.classList.remove('dv-on');
        el.classList.add('dv-gone');
        swirl(words, 0, 70);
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

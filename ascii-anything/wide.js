// "Rotate view": on an upright phone, show the full desktop layout sideways.
// The page is loaded again in a 1100px wide frame, so its desktop CSS applies.
(() => {
  if (window.top !== window) return;
  const phone = matchMedia('(orientation:portrait) and (max-width:760px)');
  const W = 1100;
  const look = 'position:fixed;z-index:2147483647;font:600 14px/1 sans-serif;color:#f3e9d8;background:#0a070cd9;border:1px solid #f2b65c;border-radius:99px;padding:13px 16px;cursor:pointer';
  // How often the paintings redraw. Chitra reads this choice.
  const saved = () => { try { return localStorage.getItem('fps') || 'auto'; } catch { return 'auto'; } };
  const rates = [];
  const name = () => rates.forEach(b => { b.textContent = 'FPS ' + (saved() === 'auto' ? 'Auto' : saved()); });
  function rate(css) {
    const b = document.createElement('button');
    b.style.cssText = css;
    b.onclick = () => {
      try { localStorage.setItem('fps', { auto: '30', 30: '60', 60: '120', 120: 'auto' }[saved()] || 'auto'); } catch {}
      name();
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
  btn.textContent = '\u27F3 Rotate view';
  btn.style.cssText = look + ';right:12px;bottom:max(12px,env(safe-area-inset-bottom))';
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
    back.textContent = '\u2715 Phone view';
    back.style.cssText = look + ';position:static';
    back.onclick = () => history.back();
    // Turn the page the other way round, for people who hold the phone that way.
    const flip = document.createElement('button');
    flip.textContent = '\u21C5 Flip';
    flip.style.cssText = back.style.cssText;
    flip.onclick = () => { flipped = !flipped; fit(); };
    const bar = document.createElement('div');
    bar.style.cssText = 'position:absolute;left:50%;top:8px;translate:-50% 0;display:flex;gap:8px;white-space:nowrap';
    bar.append(back, flip, rate(back.style.cssText));
    turn.append(frame, wait, bar);
    box.append(turn);
    overflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    document.body.append(box);
    btn.hidden = fps.hidden = true;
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
    btn.hidden = fps.hidden = !phone.matches;
  }
  btn.onclick = open;
  addEventListener('popstate', close);
  addEventListener('resize', () => box && fit());
  phone.addEventListener('change', () => { if (box && !phone.matches) history.back(); else if (!box) btn.hidden = fps.hidden = !phone.matches; });
  const fps = rate(look + ';left:12px;bottom:max(12px,env(safe-area-inset-bottom))');
  btn.hidden = fps.hidden = !phone.matches;
  document.body.append(btn, fps);
})();

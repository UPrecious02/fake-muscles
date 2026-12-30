const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const still = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- Scroll reveal fallback (browsers without scroll-driven animations) ---------- */
(() => {
  const native = window.CSS && CSS.supports && CSS.supports('animation-timeline: view()');
  if (native || still() || !('IntersectionObserver' in window)) return;
  document.documentElement.classList.add('io');
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (!en.isIntersecting) return;
      en.target.classList.add('seen');
      io.unobserve(en.target);
    });
  }, { rootMargin: '0px 0px -8% 0px' });
  $$('.rv').forEach((el) => io.observe(el));
})();

/* ---------- Navigation: section indicator and the phone bottom bar ---------- */
(() => {
  const links = $('[data-links]');
  const pill = $('.pill');
  const navb = $('.navb');
  const bnav = $('.bnav');
  const bnNow = $('[data-bn-now]');
  const bnBtn = $('[data-bn-open]');
  const bnLinks = $$('.bn-e a');
  if (!links || !pill || !navb || !bnav || !bnNow || !bnBtn) return;

  const names = { passes: 'Passes', bar: 'Load the bar', coach: 'The coach', coaching: 'Coaching', visit: 'Visit' };
  const ids = ['top', 'passes', 'bar', 'coach', 'coaching', 'visit'];
  const vis = {};
  let active = '';

  const paint = () => {
    navb.classList.toggle('on', active !== '');
    $$('a', links).concat(bnLinks).forEach((a) => {
      a.setAttribute('aria-current', String(a.getAttribute('href') === '#' + active));
    });
    bnNow.textContent = names[active] || 'Menu';
    const a = active ? links.querySelector('a[href="#' + active + '"]') : null;
    if (a && a.offsetWidth) {
      pill.style.width = a.offsetWidth + 'px';
      pill.style.height = a.offsetHeight + 'px';
      pill.style.transform = 'translate(' + a.offsetLeft + 'px, ' + a.offsetTop + 'px)';
      pill.style.opacity = '1';
    } else {
      pill.style.opacity = '0';
    }
  };

  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => { vis[en.target.id] = en.isIntersecting; });
      const hit = ids.find((id) => vis[id]);
      if (!hit) return;
      const k = hit === 'top' ? '' : hit;
      if (k === active) return;
      active = k;
      paint();
    }, { rootMargin: '-20% 0px -80% 0px' });
    ids.forEach((id) => { const el = document.getElementById(id); if (el) io.observe(el); });
  }
  window.addEventListener('resize', paint);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(paint);

  // Bottom bar: hidden at the top, a small pill while scrolling down, full bar when scrolling back up.
  let open = false;
  let show = false;
  let lastY = 0;
  const paintBar = () => {
    bnav.classList.toggle('open', open);
    bnav.classList.toggle('show', show);
    bnBtn.setAttribute('aria-expanded', String(open));
    bnBtn.tabIndex = open || !show ? -1 : 0;
    bnLinks.forEach((a) => { a.tabIndex = open && show ? 0 : -1; });
  };
  window.addEventListener('scroll', () => {
    const y = window.scrollY;
    const d = y - lastY;
    if (Math.abs(d) < 8) return;
    lastY = y;
    const nextOpen = d < 0 && y > 120;
    const nextShow = y > 120;
    if (nextOpen !== open || nextShow !== show) { open = nextOpen; show = nextShow; paintBar(); }
  }, { passive: true });
  bnBtn.addEventListener('click', () => { open = true; paintBar(); });
  paintBar();
})();

/* ---------- Passes: switch with a sliding thumb and one ticket ---------- */
(() => {
  const sec = $('#passes');
  if (!sec) return;
  const data = JSON.parse(sec.dataset.passes || '[]');
  const number = sec.dataset.wa || '';
  const tabs = $$('[data-pass]', sec);
  const thumb = $('[data-thumb]', sec);
  const price = $('[data-price]', sec);
  const per = $('[data-per]', sec);
  const blurb = $('[data-blurb]', sec);
  const labels = $$('[data-pass-label]', sec);
  const book = $('[data-book]', sec);
  if (!data.length || !thumb || !price || !per || !blurb || !book) return;
  const swaps = [price, per, blurb];
  let current = Number(sec.dataset.start || 0);
  let timer;

  const pick = (i) => {
    if (i === current) return;
    current = i;
    clearTimeout(timer);
    tabs.forEach((t, n) => t.setAttribute('aria-pressed', String(n === i)));
    thumb.style.transform = 'translateX(' + (i * 100) + '%)';
    swaps.forEach((el) => el.classList.add('swap'));
    timer = setTimeout(() => {
      const p = data[i];
      price.textContent = p.price;
      per.textContent = p.per;
      blurb.textContent = p.blurb;
      labels.forEach((l) => { l.textContent = p.label; });
      if (number) book.href = 'https://wa.me/' + number + '?text=' + encodeURIComponent('Hi, I would like to book the ' + p.label + ' pass.');
      swaps.forEach((el) => el.classList.remove('swap'));
    }, 140);
  };
  tabs.forEach((t) => t.addEventListener('click', () => pick(Number(t.dataset.pass))));
})();

/* ---------- Load the bar ---------- */
(() => {
  const sec = $('#bar');
  if (!sec) return;
  const glow = $('[data-glow]', sec);
  const dip = $('[data-dip]', sec);
  const shake = $('[data-shake]', sec);
  const bends = $$('[data-bend]', sec);
  const trk = $('[data-trk]', sec);
  const stops = $$('.stop', sec);
  const goal = $('[data-goal]', sec);
  const wnum = $('[data-wnum]', sec);
  const wEl = $('[data-w]', sec);
  const lineEl = $('[data-line]', sec);
  const addBtn = $('[data-add]', sec);
  const holdBtn = $('[data-hold]', sec);
  const liftedLink = $('[data-lifted]', sec);
  const stripBtn = $('[data-strip]', sec);
  if (!glow || !dip || !shake || bends.length !== 2 || !trk || !goal || !wnum || !wEl || !lineEl || !addBtn || !holdBtn || !liftedLink || !stripBtn) return;

  const MAX = 7;
  const lines = [
    'Empty bar. Everybody starts here.',
    'A warm-up. Nobody is filming yet.',
    'Now it looks like a lift.',
    'Your gym bro just walked over.',
    'This is where people go quiet.',
    'Chalk up.',
    'One more pair. You know you want to.',
    'That is the owner’s deadlift. Think you can pull it?',
  ];
  let pairs = 1;
  let shown = 135;
  let bump = false;
  let holding = false;
  let lifted = false;
  let holdTimer;
  let bumpTimer;
  let raf;

  const makePlate = (dir) => {
    const el = document.createElement('div');
    el.className = 'plate';
    el.style.cssText = '--from: ' + (dir * 28) + 'px; width: clamp(9px, 2vw, 26px); height: clamp(100px, 26vw, 200px); border-radius: 6px; background: linear-gradient(180deg, #F03A2E, #8E1410); flex: none';
    return el;
  };

  const render = () => {
    bends.forEach((b) => {
      const dir = Number(b.dataset.bend);
      let plates = $$('.plate', b);
      while (plates.length < pairs) { const p = makePlate(dir); b.appendChild(p); plates.push(p); }
      while (plates.length > pairs) plates.pop().remove();
      plates.forEach((p, i) => {
        p.style.filter = pairs >= MAX ? 'brightness(1.4) saturate(1.25)' : 'none';
        p.style.transitionDelay = (i * 45) + 'ms';
      });
      b.style.transform = 'rotate(' + (dir * pairs * 0.5) + 'deg)';
    });
    dip.style.transform = 'translateY(' + (holding || lifted ? '-44px' : bump ? (4 + pairs * 1.5) + 'px' : '0px') + ')';
    dip.style.transitionDuration = holding ? '1600ms' : '420ms';
    dip.style.transitionTimingFunction = holding ? 'linear' : 'cubic-bezier(.34,1.56,.64,1)';
    shake.classList.toggle('shake', holding);
    trk.style.transform = 'scaleX(' + (pairs / MAX) + ')';
    stops.forEach((s, i) => s.classList.toggle('on', i <= pairs));
    goal.style.color = pairs >= MAX ? '#FFC531' : '#9A9085';
    wnum.classList.toggle('max', pairs >= MAX);
    glow.style.opacity = String(0.35 + pairs * 0.09);
    lineEl.textContent = lifted ? 'Good lift. Three white lights.' : holding ? 'Keep pulling.' : lines[pairs];
    addBtn.hidden = pairs >= MAX;
    holdBtn.hidden = !(pairs >= MAX && !lifted);
    holdBtn.classList.toggle('holding', holding);
    liftedLink.hidden = !lifted;
  };

  const load = (n) => {
    clearTimeout(holdTimer);
    clearTimeout(bumpTimer);
    cancelAnimationFrame(raf);
    const from = shown;
    const to = 45 + n * 90;
    pairs = n;
    holding = false;
    lifted = false;
    if (still()) { bump = false; shown = to; wEl.textContent = String(to); render(); return; }
    bump = n > 0;
    render();
    bumpTimer = setTimeout(() => { bump = false; render(); }, 140);
    const t0 = performance.now();
    const tick = (t) => {
      const k = Math.min(1, (t - t0) / 520);
      const e = 1 - Math.pow(1 - k, 3);
      shown = k < 1 ? Math.round((from + (to - from) * e) / 5) * 5 : to;
      wEl.textContent = String(shown);
      if (k < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
  };

  const hold = (on) => {
    clearTimeout(holdTimer);
    if (lifted || pairs < MAX) return;
    if (!on) { if (holding) { holding = false; render(); } return; }
    holding = true;
    render();
    holdTimer = setTimeout(() => {
      const hadFocus = document.activeElement === holdBtn;
      holding = false;
      lifted = true;
      render();
      if (hadFocus) liftedLink.focus();
    }, 1600);
  };

  addBtn.addEventListener('click', () => { if (pairs < MAX) load(pairs + 1); });
  stripBtn.addEventListener('click', () => load(0));
  holdBtn.addEventListener('pointerdown', () => hold(true));
  ['pointerup', 'pointerleave', 'pointercancel', 'keyup'].forEach((ev) => holdBtn.addEventListener(ev, () => hold(false)));
  holdBtn.addEventListener('keydown', (e) => {
    if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); hold(true); }
  });
  holdBtn.addEventListener('contextmenu', (e) => e.preventDefault());
  render();
})();

/* ---------- Coaching list on phones: one row open at a time, one always open ---------- */
(() => {
  const acc = $('[data-acc]');
  if (!acc) return;
  const rows = $$('.crow', acc);
  rows.forEach((row) => {
    const btn = $('button', row);
    if (!btn) return;
    btn.addEventListener('click', () => {
      if (row.classList.contains('open')) return;
      rows.forEach((r) => {
        const on = r === row;
        r.classList.toggle('open', on);
        const b = $('button', r);
        if (b) b.setAttribute('aria-expanded', String(on));
      });
    });
  });
})();

/* ---------- Reels: bottom sheet with the TikTok player ---------- */
(() => {
  const sec = $('[data-reels]');
  if (!sec) return;
  const reels = JSON.parse(sec.dataset.reels || '[]');
  const handle = sec.dataset.handle || '';
  const wrap = $('[data-sheet]', sec);
  const player = $('[data-player]', sec);
  const views = $('[data-reel-views]', sec);
  const cap = $('[data-reel-cap]', sec);
  const url = $('[data-reel-url]', sec);
  const closeBtn = $('[data-sheet-x]', sec);
  if (!reels.length || !wrap || !player || !views || !cap || !url || !closeBtn) return;
  let opener = null;
  let clearTimer;

  const open = (i, from) => {
    const r = reels[i];
    if (!r) return;
    clearTimeout(clearTimer);
    opener = from;
    views.textContent = r.views;
    cap.textContent = r.cap;
    url.href = 'https://www.tiktok.com/@' + handle + '/video/' + r.id;
    const frame = document.createElement('iframe');
    frame.src = 'https://www.tiktok.com/player/v1/' + r.id + '?autoplay=1&rel=0';
    frame.title = r.cap;
    frame.allow = 'autoplay; encrypted-media; fullscreen';
    frame.allowFullscreen = true;
    frame.style.cssText = 'display: block; width: 100%; height: 100%; border: 0';
    player.replaceChildren(frame);
    wrap.inert = false;
    wrap.classList.add('open');
    document.documentElement.style.overflow = 'hidden';
    closeBtn.focus({ preventScroll: true });
  };

  const close = () => {
    if (!wrap.classList.contains('open')) return;
    wrap.classList.remove('open');
    wrap.inert = true;
    document.documentElement.style.overflow = '';
    clearTimer = setTimeout(() => player.replaceChildren(), 320);
    if (opener) opener.focus({ preventScroll: true });
  };

  $$('[data-reel]', sec).forEach((b) => b.addEventListener('click', () => open(Number(b.dataset.reel), b)));
  $$('[data-sheet-close]', sec).forEach((b) => b.addEventListener('click', close));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });
})();

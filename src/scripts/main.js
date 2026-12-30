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

/* ---------- Load the bar: add plates, hold to lift, three referee lights ---------- */
(() => {
  const sec = $('#bar');
  if (!sec) return;
  const glow = $('[data-glow]', sec);
  const dip = $('[data-dip]', sec);
  const shake = $('[data-shake]', sec);
  const bends = $$('[data-bend]', sec);
  const shadows = $$('[data-shd]', sec);
  const trk = $('[data-trk]', sec);
  const stops = $$('.stop', sec);
  const goal = $('[data-goal]', sec);
  const lights = $('[data-lights]', sec);
  const units = $$('[data-unit]', sec);
  const wnum = $('[data-wnum]', sec);
  const wEl = $('[data-w]', sec);
  const uEl = $('[data-u]', sec);
  const lineEl = $('[data-line]', sec);
  const pairsEl = $('[data-pairs]', sec);
  const addBtns = $$('[data-add]', sec);
  const dropBtn = $('[data-drop]', sec);
  const holdBtn = $('[data-hold]', sec);
  const holdLabels = $$('[data-hold-label]', sec);
  const fill = $('.holdfill', sec);
  const liftedLink = $('[data-lifted]', sec);
  const stripBtn = $('[data-strip]', sec);
  if (!glow || !dip || !shake || bends.length !== 2 || !trk || !goal || !lights || !wnum || !wEl || !uEl || !lineEl || !pairsEl || !addBtns.length || !dropBtn || !holdBtn || !fill || !liftedLink || !stripBtn) return;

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
  const good = [
    'Good lift. It was an empty bar, but it counts.',
    'Good lift. Easy day.',
    'Good lift. Three white lights.',
    'Good lift. Somebody at the back nodded.',
    'Good lift. The room went quiet for that one.',
    'Good lift. That is a serious pull.',
    'Good lift. One more pair and you match the owner.',
    'Good lift. That is the owner’s deadlift.',
  ];
  let pairs = 2;
  let shown = 225;
  let unit = 'lb';
  let bump = false;
  let holding = false;
  let up = false;
  let verdict = '';
  let holdMs = 1600;
  let holdTimer;
  let upTimer;
  let bumpTimer;
  let raf;

  const makePlate = (dir) => {
    const el = document.createElement('div');
    el.className = 'plate plt';
    el.style.setProperty('--from', (dir * 28) + 'px');
    return el;
  };
  const showWeight = () => { wEl.textContent = String(unit === 'kg' ? Math.round(shown / 2.2046) : shown); };

  const render = () => {
    const lifting = holding || up;
    bends.forEach((b) => {
      const dir = Number(b.dataset.bend);
      const ghost = $('.ghost', b);
      const plates = $$('.plate', b);
      while (plates.length < pairs) { const p = makePlate(dir); b.insertBefore(p, ghost); plates.push(p); }
      while (plates.length > pairs) plates.pop().remove();
      plates.forEach((p, i) => {
        p.style.filter = pairs >= MAX ? 'brightness(1.25) saturate(1.2)' : 'none';
        p.style.transitionDelay = (i * 45) + 'ms';
      });
      if (ghost) ghost.hidden = pairs >= MAX;
      b.style.transform = 'rotate(' + (lifting ? dir * pairs * 0.45 : 0) + 'deg)';
    });
    dip.style.transform = 'translateY(' + (lifting ? 'clamp(-50px, -5vw, -30px)' : bump ? (3 + pairs) + 'px' : '0px') + ')';
    dip.style.transitionDuration = holding ? holdMs + 'ms' : bump ? '170ms' : '460ms';
    dip.style.transitionTimingFunction = holding ? 'cubic-bezier(.3,.05,.35,1)' : bump ? 'cubic-bezier(.55,0,1,.45)' : 'cubic-bezier(.34,1.56,.64,1)';
    shake.classList.toggle('shake', holding && pairs >= 4);
    shadows.forEach((s) => { s.style.opacity = lifting ? '0.3' : '1'; });
    trk.style.transform = 'scaleX(' + (pairs / MAX) + ')';
    stops.forEach((s, i) => s.classList.toggle('on', i <= pairs));
    goal.style.color = pairs >= MAX ? '#FFC531' : '#9A9085';
    wnum.classList.toggle('max', pairs >= MAX);
    glow.style.opacity = String(0.35 + pairs * 0.09);
    lights.classList.toggle('good', verdict === 'good');
    lights.classList.toggle('no', verdict === 'no');
    lights.setAttribute('aria-label', verdict === 'good' ? 'Three white lights: good lift' : verdict === 'no' ? 'Three red lights: no lift' : 'Referee lights, waiting for a lift');
    units.forEach((u) => u.setAttribute('aria-pressed', String(u.dataset.unit === unit)));
    uEl.textContent = unit === 'kg' ? 'KG' : 'LB';
    showWeight();
    lineEl.textContent = verdict === 'good' ? good[pairs] : verdict === 'no' ? 'No lift. Hold it all the way to lockout.' : holding ? 'Keep pulling.' : lines[pairs];
    pairsEl.textContent = pairs === 0 ? 'Empty bar' : pairs + (pairs === 1 ? ' plate a side' : ' plates a side');
    addBtns.forEach((b) => { if (b.classList.contains('barbtn')) b.setAttribute('aria-disabled', String(pairs >= MAX)); });
    dropBtn.setAttribute('aria-disabled', String(pairs <= 0));
    holdLabels.forEach((l) => { l.textContent = up ? 'Good lift' : holding ? 'Keep pulling' : 'Hold to lift'; });
    fill.style.transition = 'clip-path ' + (holding ? holdMs + 'ms linear' : '220ms cubic-bezier(.23,1,.32,1)');
    fill.style.clipPath = lifting ? 'inset(0 0 0 0)' : 'inset(0 100% 0 0)';
    liftedLink.hidden = !(verdict === 'good' && pairs >= MAX);
  };

  const load = (n) => {
    clearTimeout(holdTimer);
    clearTimeout(upTimer);
    clearTimeout(bumpTimer);
    cancelAnimationFrame(raf);
    try { if (navigator.vibrate) navigator.vibrate(8); } catch (e) { /* not available */ }
    const from = shown;
    const to = 45 + n * 90;
    pairs = n;
    holding = false;
    up = false;
    verdict = '';
    if (still()) { bump = false; shown = to; render(); return; }
    bump = n > 0;
    render();
    bumpTimer = setTimeout(() => { bump = false; render(); }, 140);
    const t0 = performance.now();
    const tick = (t) => {
      const k = Math.min(1, (t - t0) / 520);
      const e = 1 - Math.pow(1 - k, 3);
      shown = k < 1 ? Math.round((from + (to - from) * e) / 5) * 5 : to;
      showWeight();
      if (k < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
  };

  const hold = (on) => {
    clearTimeout(holdTimer);
    if (!on) {
      if (!holding) return;
      clearTimeout(bumpTimer);
      holding = false;
      verdict = 'no';
      bump = true;
      render();
      bumpTimer = setTimeout(() => { bump = false; render(); }, 170);
      return;
    }
    if (holding || up) return;
    clearTimeout(upTimer);
    holdMs = still() ? 300 : 800 + pairs * 190;
    holding = true;
    verdict = '';
    render();
    holdTimer = setTimeout(() => {
      holding = false;
      up = true;
      verdict = 'good';
      render();
      upTimer = setTimeout(() => { up = false; render(); }, 1500);
    }, holdMs);
  };

  addBtns.forEach((b) => b.addEventListener('click', () => { if (pairs < MAX) load(pairs + 1); }));
  dropBtn.addEventListener('click', () => { if (pairs > 0) load(pairs - 1); });
  stripBtn.addEventListener('click', () => load(0));
  units.forEach((u) => u.addEventListener('click', () => { unit = u.dataset.unit; render(); }));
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

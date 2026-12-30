const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const still = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- Scenes settle in the first time they are seen ---------- */
(() => {
  const scenes = $$('.sc');
  if (!scenes.length || still() || !('IntersectionObserver' in window)) return;
  document.documentElement.classList.add('js');
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (!en.isIntersecting) return;
      en.target.classList.add('seen');
      io.unobserve(en.target);
    });
  }, { threshold: 0.35 });
  scenes.forEach((s) => io.observe(s));
})();

/* ---------- Passes ---------- */
(() => {
  const sec = $('#s-pass');
  if (!sec) return;
  const data = JSON.parse(sec.dataset.passes || '[]');
  const number = sec.dataset.wa || '';
  const rows = $$('[data-pass]', sec);
  const blurb = $('[data-blurb]', sec);
  const label = $('[data-pass-label]', sec);
  const book = $('[data-book]', sec);
  if (!data.length || !blurb || !label || !book) return;
  let current = Number(sec.dataset.start || 0);
  let timer;

  const apply = (i) => {
    current = i;
    const p = data[i];
    rows.forEach((r, n) => r.setAttribute('aria-pressed', String(n === i)));
    blurb.textContent = p.blurb;
    label.textContent = p.label;
    if (number) book.href = 'https://wa.me/' + number + '?text=' + encodeURIComponent('Hi, I would like to book the ' + p.label + ' pass.');
  };
  const pick = (i) => {
    if (i === current) return;
    clearTimeout(timer);
    if (still()) { apply(i); return; }
    blurb.classList.add('swap');
    timer = setTimeout(() => { apply(i); blurb.classList.remove('swap'); }, 140);
  };
  rows.forEach((r) => r.addEventListener('click', () => pick(Number(r.dataset.pass))));
})();

/* ---------- Load the bar ---------- */
(() => {
  const sec = $('#s-bar');
  if (!sec) return;
  const lines = JSON.parse(sec.dataset.lines || '[]');
  const bb = $('[data-bb]', sec);
  const sides = $$('[data-side]', sec);
  const wEl = $('[data-w]', sec);
  const lineEl = $('[data-line]', sec);
  const lights = $('[data-lights]', sec);
  const addBtn = $('[data-add]', sec);
  const stripBtn = $('[data-strip]', sec);
  if (!bb || sides.length !== 2 || !wEl || !lineEl || !lights || !addBtn || !stripBtn) return;

  const MAX = 7;
  let pairs = 1;
  let shown = 135;
  let bump = false;
  let bumpTimer;
  let raf;

  const render = () => {
    sides.forEach((side) => {
      const dir = Number(side.dataset.side);
      const plates = $$('.plate', side);
      while (plates.length < pairs) {
        const p = document.createElement('div');
        p.className = 'plate';
        p.style.setProperty('--from', (dir * 22) + 'px');
        side.appendChild(p);
        plates.push(p);
      }
      while (plates.length > pairs) plates.pop().remove();
    });
    bb.style.transform = 'translateY(' + (bump ? (3 + pairs) + 'px' : '0px') + ')';
    lineEl.textContent = lines[pairs] || '';
    lights.classList.toggle('on', pairs >= MAX);
    const hadFocus = document.activeElement === addBtn;
    addBtn.hidden = pairs >= MAX;
    if (hadFocus && addBtn.hidden) stripBtn.focus();
  };

  const load = (n) => {
    clearTimeout(bumpTimer);
    cancelAnimationFrame(raf);
    const from = shown;
    const to = 45 + n * 90;
    pairs = n;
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

  addBtn.addEventListener('click', () => { if (pairs < MAX) load(pairs + 1); });
  stripBtn.addEventListener('click', () => load(0));
})();

/* ---------- Videos: sheet with the TikTok player ---------- */
(() => {
  const sec = $('#s-visit');
  const wrap = $('[data-sheet]');
  if (!sec || !wrap) return;
  const reels = JSON.parse(sec.dataset.reels || '[]');
  const handle = sec.dataset.handle || '';
  const player = $('[data-player]', wrap);
  const cap = $('[data-reel-cap]', wrap);
  const url = $('[data-reel-url]', wrap);
  const closeBtn = $('[data-sheet-x]', wrap);
  if (!reels.length || !player || !cap || !url || !closeBtn) return;
  let opener = null;
  let clearTimer;

  const open = (i, from) => {
    const r = reels[i];
    if (!r) return;
    clearTimeout(clearTimer);
    opener = from;
    cap.textContent = 'POV: ' + r.cap;
    url.href = 'https://www.tiktok.com/@' + handle + '/video/' + r.id;
    const frame = document.createElement('iframe');
    frame.src = 'https://www.tiktok.com/player/v1/' + r.id + '?autoplay=1&rel=0';
    frame.title = 'POV: ' + r.cap;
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
  $$('[data-sheet-close]', wrap).forEach((b) => b.addEventListener('click', close));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });
})();

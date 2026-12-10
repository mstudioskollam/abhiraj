(() => {
'use strict';

/* ─────────────────────────────────────────────
   EDIT ME
   ───────────────────────────────────────────── */
const CONFIG = {
  // Keep the envelope locked until this moment. null = always open.
  // Example: '2026-12-22T00:00:00+05:30'
  unlockAt: null,

  message:
    "You are my favourite person, my happiest thought, and my sweetest feeling. " +
    "Your smile makes everything better, and your presence makes my world more beautiful. " +
    "I may not say it every day, but you mean more to me than words can explain. " +
    "I'm lucky to have you, Gayathri. ❤️🫶🏻"
};

const $  = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const wait = ms => new Promise(r => setTimeout(r, ms));

/* ───────── music ───────── */
const song = $('#song');
const musicBtn = $('#music');
let musicOn = false;

async function startMusic() {
  musicBtn.hidden = false;
  try {
    song.volume = 0;
    await song.play();
    musicOn = true;
    // gentle fade-in
    let v = 0;
    const t = setInterval(() => {
      v = Math.min(v + 0.04, 0.75);
      song.volume = v;
      if (v >= 0.75) clearInterval(t);
    }, 80);
  } catch (e) {
    musicOn = false;
  }
  syncMusicBtn();
}
function syncMusicBtn() {
  musicBtn.setAttribute('aria-pressed', musicOn ? 'false' : 'true');
  musicBtn.setAttribute('aria-label', musicOn ? 'Mute music' : 'Play music');
}
musicBtn.addEventListener('click', async () => {
  if (musicOn) { song.pause(); musicOn = false; }
  else { try { song.volume = .75; await song.play(); musicOn = true; } catch (e) {} }
  syncMusicBtn();
});
let duck = v => { if (musicOn) song.volume = v; };

/* ───────── gate ───────── */
const gate = $('#gate');
const env = $('#envelope');
const hint = $('#gate-hint');
let opened = false;

const lockedNow = () => CONFIG.unlockAt && Date.now() < new Date(CONFIG.unlockAt).getTime();

function tickCountdown() {
  if (!lockedNow()) { hint.textContent = 'tap to open'; return; }
  const d = new Date(CONFIG.unlockAt).getTime() - Date.now();
  const s = Math.floor(d / 1000);
  const dd = Math.floor(s / 86400), hh = Math.floor(s % 86400 / 3600),
        mm = Math.floor(s % 3600 / 60), ss = s % 60;
  hint.textContent = `not yet… ${dd}d ${hh}h ${mm}m ${ss}s`;
  setTimeout(tickCountdown, 1000);
}
tickCountdown();

env.addEventListener('click', async () => {
  if (opened || lockedNow()) return;
  opened = true;
  gate.classList.add('open');
  startMusic();
  await wait(reduce ? 0 : 1900);
  gate.classList.add('gone');
  document.body.classList.remove('locked');
  $('#story').removeAttribute('aria-hidden');
  window.scrollTo(0, 0);
  startStory();
});

/* ───────── story ───────── */
function startStory() {
  const name = $('#hname');
  const txt = name.textContent;
  name.setAttribute('aria-label', txt);
  name.innerHTML = [...txt].map((c, i) =>
    `<span aria-hidden="true" style="transition-delay:${0.7 + i * 0.07}s">${c}</span>`).join('');
  requestAnimationFrame(() => requestAnimationFrame(() => $('#hero').classList.add('ready')));

  const io = new IntersectionObserver(es => {
    es.forEach(e => {
      if (!e.isIntersecting) return;
      e.target.classList.add('in');
      io.unobserve(e.target);
    });
  }, { threshold: 0.18, rootMargin: '0px 0px -6% 0px' });
  $$('.reveal').forEach(el => io.observe(el));

  watchOnce('#mirror .mirror-photo', .55, typeMessage);
  watchOnce('#last', .5, () => {
    $('#last').classList.add('in');
    setTimeout(() => burst(innerWidth / 2, innerHeight * .45, 70), 450);
  });
}

function watchOnce(sel, threshold, fn) {
  const el = $(sel);
  const o = new IntersectionObserver(es => {
    if (es.some(e => e.isIntersecting)) { o.disconnect(); fn(); }
  }, { threshold });
  o.observe(el);
}

/* flip cards */
$$('.card').forEach(c => c.addEventListener('click', () => c.classList.toggle('flipped')));

/* ───────── typed message ───────── */
async function typeMessage() {
  const el = $('#typed');
  el.setAttribute('aria-label', CONFIG.message);
  const segs = 'Segmenter' in Intl
    ? [...new Intl.Segmenter(undefined, { granularity: 'grapheme' }).segment(CONFIG.message)].map(s => s.segment)
    : Array.from(CONFIG.message);

  if (reduce) { el.textContent = CONFIG.message; return; }

  const caret = document.createElement('span');
  caret.className = 'caret';
  const text = document.createTextNode('');
  el.append(text, caret);
  await wait(900);
  let out = '';
  for (const g of segs) {
    out += g;
    text.nodeValue = out;
    let d = 44;
    if (/[,]/.test(g)) d = 260;
    else if (/[.!]/.test(g)) d = 520;
    await wait(d);
  }
}

/* ───────── scratch card ───────── */
(function scratch() {
  const cv = $('#scratch-canvas');
  const cap = $('#scratch-cap');
  const ctx = cv.getContext('2d', { willReadFrequently: true });
  let w = 0, h = 0, drawing = false, done = false, touched = false, moves = 0;

  function paint() {
    const r = cv.getBoundingClientRect();
    if (!r.width) return;
    const dpr = Math.min(devicePixelRatio || 1, 2);
    w = r.width; h = r.height;
    cv.width = w * dpr; cv.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.globalCompositeOperation = 'source-over';
    const g = ctx.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, '#f2a3bb'); g.addColorStop(.5, '#e8688f'); g.addColorStop(1, '#f6c9d6');
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = 'rgba(255,255,255,.28)';
    ctx.font = '26px Kalam, cursive';
    ctx.textAlign = 'center';
    for (let y = 30; y < h; y += 56) for (let x = (y / 56 % 2 ? 20 : 50); x < w; x += 60) ctx.fillText('♥', x, y);
    ctx.fillStyle = '#fff';
    ctx.font = '700 30px Kalam, cursive';
    ctx.fillText('scratch me', w / 2, h / 2 + 8);
  }

  const pos = e => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  function dot(e) {
    const [x, y] = pos(e);
    ctx.globalCompositeOperation = 'destination-out';
    ctx.beginPath(); ctx.arc(x, y, 24, 0, 7); ctx.fill();
    if (last) { ctx.lineWidth = 48; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(last[0], last[1]); ctx.lineTo(x, y); ctx.stroke(); }
    last = [x, y];
  }
  let last = null;

  function cleared() {
    const dpr = cv.width / w; let n = 0, tot = 0;
    for (let y = 8; y < h; y += 22) for (let x = 8; x < w; x += 22) {
      tot++;
      if (ctx.getImageData(x * dpr, y * dpr, 1, 1).data[3] < 40) n++;
    }
    return n / tot;
  }

  cv.addEventListener('pointerdown', e => { drawing = true; touched = true; last = null; cv.setPointerCapture(e.pointerId); dot(e); });
  cv.addEventListener('pointermove', e => { if (drawing && !done) { dot(e); if (++moves % 12 === 0) check(); } });
  const end = () => { drawing = false; last = null; if (!done) check(); };
  cv.addEventListener('pointerup', end);
  cv.addEventListener('pointercancel', end);

  function check() {
    if (cleared() > 0.5) {
      done = true; cv.classList.add('done'); cap.textContent = 'back seat, soft smile';
      const r = cv.getBoundingClientRect();
      burst(r.left + r.width / 2, r.top + r.height / 2, 50);
    }
  }
  new ResizeObserver(() => { if (!touched) paint(); }).observe(cv);
  document.fonts && document.fonts.ready.then(() => { if (!touched) paint(); });
  paint();
})();

/* ───────── confetti ───────── */
const cv = $('#confetti'), cx = cv.getContext('2d');
let W = 0, H = 0, parts = [], raf = 0;
const COLORS = ['#d6457a', '#f6c9d6', '#e4a93a', '#2f9aa6', '#fffdf8', '#a3315f', '#f4d58a'];

function size() {
  const dpr = Math.min(devicePixelRatio || 1, 2);
  W = innerWidth; H = innerHeight;
  cv.width = W * dpr; cv.height = H * dpr;
  cx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
size(); addEventListener('resize', size);

function burst(x, y, n = 90) {
  if (reduce) return;
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2, p = 4 + Math.random() * 9;
    parts.push(mk(x, y, Math.cos(a) * p, Math.sin(a) * p - 5));
  }
  run();
}
function rain(ms = 5000) {
  if (reduce) return;
  const t0 = performance.now();
  (function drop() {
    for (let i = 0; i < 4; i++) parts.push(mk(Math.random() * W, -14, (Math.random() - .5) * 2, 1.5 + Math.random() * 2.5));
    run();
    if (performance.now() - t0 < ms) setTimeout(drop, 90);
  })();
}
function mk(x, y, vx, vy) {
  return { x, y, vx, vy, w: 6 + Math.random() * 7, h: 9 + Math.random() * 9, r: Math.random() * 6, vr: (Math.random() - .5) * .35,
           c: COLORS[Math.random() * COLORS.length | 0], round: Math.random() < .25 };
}
function run() { if (!raf) raf = requestAnimationFrame(frame); }
function frame() {
  cx.clearRect(0, 0, W, H);
  parts = parts.filter(p => p.y < H + 30);
  if (parts.length > 500) parts.splice(0, parts.length - 500);
  for (const p of parts) {
    p.vx *= .985; p.vy = p.vy * .985 + .16;
    p.x += p.vx; p.y += p.vy; p.r += p.vr;
    cx.save(); cx.translate(p.x, p.y); cx.rotate(p.r); cx.fillStyle = p.c;
    if (p.round) { cx.beginPath(); cx.arc(0, 0, p.w / 2, 0, 7); cx.fill(); }
    else cx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h * Math.abs(Math.cos(p.r * 1.7)) + 2);
    cx.restore();
  }
  raf = parts.length ? requestAnimationFrame(frame) : 0;
  if (!raf) cx.clearRect(0, 0, W, H);
}

/* ───────── the cake ───────── */
let blown = false;
const cakeBtn = $('#cake-btn');

function blowOut() {
  if (blown) return;
  blown = true;
  cakeBtn.classList.add('out');
  $('#blow-row').classList.add('gone');
  $('#mic-hint').hidden = true;
  $('#wish').textContent = 'there it goes.';
  duck(.75);
  setTimeout(() => {
    const r = cakeBtn.getBoundingClientRect();
    burst(r.left + r.width / 2, r.top + r.height * .3, 140);
    rain(6000);
    const after = $('#after');
    after.hidden = false;
    setTimeout(() => after.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' }), 600);
  }, 650);
}
cakeBtn.addEventListener('click', blowOut);
$('#blow').addEventListener('click', blowOut);

$('#mic').addEventListener('click', async () => {
  const hintEl = $('#mic-hint');
  hintEl.hidden = false;
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    hintEl.textContent = 'ok, blow on the candles…';
    duck(.08);
    const ac = new (window.AudioContext || window.webkitAudioContext)();
    const an = ac.createAnalyser(); an.fftSize = 512;
    ac.createMediaStreamSource(stream).connect(an);
    const buf = new Uint8Array(an.fftSize);
    let loud = 0;
    const stop = () => { stream.getTracks().forEach(t => t.stop()); ac.close(); };
    (function poll() {
      if (blown) return stop();
      an.getByteTimeDomainData(buf);
      let s = 0; for (const v of buf) { const d = (v - 128) / 128; s += d * d; }
      loud = Math.sqrt(s / buf.length) > 0.2 ? loud + 1 : 0;
      if (loud > 9) { stop(); blowOut(); } else requestAnimationFrame(poll);
    })();
  } catch (e) {
    hintEl.textContent = "mic isn't available, just tap the candles";
  }
});

$('#replay').addEventListener('click', () => location.reload());

})();

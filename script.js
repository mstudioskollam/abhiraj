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

// photos for the heart (file, focus point). The two finale photos are left out on purpose.
const HEART_PHOTOS = [
  ['01-shy-smile', '50% 22%'], ['02-sunglasses', '50% 24%'], ['03-chai', '38% 40%'],
  ['04-hilltop', '50% 64%'], ['05-car', '50% 28%'], ['06-purple', '50% 30%'],
  ['07-cheek-hand', '50% 34%'], ['08-door', '62% 50%'], ['09-biryani', '50% 36%'],
  ['10-cafe-dream', '50% 30%'], ['11-grin', '70% 40%'], ['12-facemask', '50% 14%'],
  ['13-tree-1', '56% 40%'], ['14-pout', '50% 12%'], ['15-hug-red', '50% 40%'],
  ['16-tree-2', '50% 40%'], ['17-dinner', '55% 45%'], ['18-bouquet', '50% 30%']
];

const $  = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const wait = ms => new Promise(r => setTimeout(r, ms));
const rand = (a, b) => a + Math.random() * (b - a);
const pick = a => a[Math.random() * a.length | 0];
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
let started = false;

/* ───────── doodles, balloons, marquee, stars ───────── */
// [shape, left, top, size, colour, motion ('spin' | 'twink' | ''), parallax speed]
const DOODLES = {
  hero: [['star','7%','14%',26,'#ff3d81','twink'],['flower','88%','40%',40,'#ff3d81','spin'],['heart','9%','50%',28,'#14b8c4',''],
         ['star','92%','66%',22,'#7a4dff','twink'],['squig','66%','88%',22,'#ffb627',''],['flower','3%','78%',34,'#ffb627','spin']],
  c1:   [['star','6%','7%',32,'#ff3d81','twink',.12],['heart','88%','10%',34,'#ff3d81','',-.1],['flower','87%','46%',46,'#14b8c4','spin',.08],
         ['squig','3%','38%',24,'#7a4dff','',-.06],['star','9%','70%',28,'#ff6b4a','twink',.1],['heart','84%','84%',30,'#7a4dff','',.12]],
  c2:   [['flower','6%','9%',42,'#fff','spin',.1],['star','90%','14%',30,'#7a4dff','twink',-.12],['heart','5%','44%',32,'#fff','',.1],
         ['squig','80%','52%',24,'#14b8c4','',-.08],['star','12%','76%',26,'#ffb627','twink',.12],['flower','88%','86%',38,'#fff','spin',-.06]],
  c3:   [['heart','7%','8%',34,'#ff3d81','',-.1],['star','88%','12%',30,'#ffb627','twink',.12],['flower','4%','48%',40,'#7a4dff','spin',.08],
         ['star','92%','56%',24,'#ff3d81','twink',-.1],['squig','10%','82%',26,'#fff','',.1],['heart','86%','88%',30,'#ffb627','',.08]],
  c4:   [['star','8%','8%',30,'#fff','twink',.12],['flower','88%','16%',42,'#ffb627','spin',-.08],['heart','4%','50%',30,'#ff3d81','',.1],
         ['squig','78%','46%',24,'#fff','',-.06],['flower','10%','84%',36,'#14b8c4','spin',.1],['star','90%','80%',26,'#ff3d81','twink',.1]],
  c5:   [['heart','8%','10%',32,'#7a4dff','',.1],['star','90%','14%',32,'#fff','twink',-.1],['flower','5%','60%',40,'#ff3d81','spin',.08],
         ['star','88%','66%',24,'#7a4dff','twink',.12],['squig','72%','90%',24,'#fff','',-.08]],
  fin:  [['star','7%','8%',34,'#fff','twink',.12],['heart','88%','14%',36,'#fff','',-.1],['flower','5%','46%',44,'#ffb627','spin',.08],
         ['star','90%','50%',28,'#24131f','twink',-.1],['heart','8%','84%',32,'#24131f','',.1],['flower','86%','88%',40,'#fff','spin',-.06]]
};
const parallaxEls = [];
$$('.dd-layer').forEach(layer => {
  (DOODLES[layer.dataset.doodles] || []).forEach(([t, l, tp, s, c, m, sp]) => {
    const el = document.createElement('span');
    el.className = 'dd ' + t + (m ? ' ' + m : '');
    el.style.cssText = `left:${l};top:${tp};--s:${s}px;--c:${c};--dur:${m === 'spin' ? rand(14, 22) : rand(5, 8)}s;--dl:${rand(-4, 0)}s`;
    el.innerHTML = `<svg viewBox="0 0 24 24"><use href="#i-${t}" width="100%" height="100%"/></svg>`;
    layer.append(el);
    if (sp) parallaxEls.push({ el, layer, top: parseFloat(tp) / 100, sp });
  });
});

const BAL = c => `<svg viewBox="0 0 60 112" aria-hidden="true"><path d="M30 2C52 2 58 24 50 44 44 58 36 64 30 68 24 64 16 58 10 44 2 24 8 2 30 2Z"/><ellipse cx="20" cy="22" rx="5" ry="9" fill="#fff" opacity=".38" transform="rotate(20 20 22)"/><path d="M30 68l-5 8h10z" fill="${c}"/><path d="M30 76c-8 12 8 20 0 34" fill="none" stroke="#24131f" stroke-width="1.5" opacity=".55"/></svg>`;
function makeBalloons(box, specs) {
  const h = box.offsetHeight || innerHeight;
  box.innerHTML = specs.map(([x, c, w, f, d, t]) =>
    `<span class="bl" style="--x:${x};--c:${c};--w:${w}px;--up:${Math.round(h * f)}px;--d:${d}s;--t:${t}s">${BAL(c)}</span>`).join('');
}
const HERO_BAL = [['1%','#ff3d81',56,.74,.6,3.8],['86%','#14b8c4',50,.5,1.1,4.2],['91%','#7a4dff',42,.8,1.6,4.6],['10%','#ffb627',44,.42,2.0,4.0],['76%','#ff6b4a',40,.34,2.4,4.8]];
const FIN_BAL  = [['3%','#fff',54,.8,0,3.6],['86%','#24131f',50,.62,.4,4],['70%','#ff3d81',46,.9,.8,4.4],['18%','#7a4dff',44,.5,1.1,3.8],['50%','#14b8c4',40,.94,1.4,4.6]];

$$('.marquee .track').forEach(tr => {
  const mk = () => { const s = document.createElement('span'); s.textContent = tr.dataset.text.repeat(7); return s; };
  tr.append(mk(), mk());
});

// night sky
const starBox = $('#stars');
for (let i = 0; i < 90; i++) {
  const s = document.createElement('i'), z = rand(1, 2.8);
  s.style.cssText = `left:${rand(0, 100)}%;top:${rand(0, 66)}%;width:${z}px;height:${z}px;--t:${rand(1.6, 4)}s;--d:${rand(-4, 0)}s;opacity:${rand(.4, 1)}`;
  starBox.append(s);
}
const flyBox = $('#flies');
for (let i = 0; i < 16; i++) {
  const f = document.createElement('i');
  f.style.cssText = `left:${rand(4, 94)}%;top:${rand(50, 88)}%;--dx:${rand(-60, 60)}px;--dy:${rand(-90, -20)}px;--t:${rand(6, 12)}s;--d:${rand(-8, 0)}s`;
  flyBox.append(f);
}
// envelope sparkles
for (let i = 0; i < 18; i++) {
  const s = document.createElement('i'), z = rand(8, 22);
  s.style.cssText = `left:${rand(3, 95)}%;top:${rand(4, 92)}%;width:${z}px;height:${z}px;--t:${rand(1.8, 3.8)}s;--d:${rand(-3, 0)}s`;
  s.innerHTML = '<svg viewBox="0 0 24 24"><use href="#i-star"/></svg>';
  $('#gate-sparks').append(s);
}

/* ───────── scroll: progress bar + parallax ───────── */
let tick = false;
function onScroll() {
  if (tick) return; tick = true;
  requestAnimationFrame(() => {
    tick = false;
    const max = document.documentElement.scrollHeight - innerHeight;
    $('#progress').style.width = (max > 0 ? scrollY / max * 100 : 0) + '%';
    if (reduce) return;
    const vh = innerHeight, rects = new Map();
    for (const p of parallaxEls) {
      let r = rects.get(p.layer);
      if (!r) { r = p.layer.getBoundingClientRect(); rects.set(p.layer, r); }
      if (r.bottom < -300 || r.top > vh + 300) continue;
      p.el.style.setProperty('--py', ((r.top + r.height * p.top - vh / 2) * p.sp).toFixed(1) + 'px');
    }
  });
}
addEventListener('scroll', onScroll, { passive: true });
addEventListener('resize', onScroll);

/* ───────── music + little sound effects ───────── */
const song = $('#song');
const musicBtn = $('#music');
let musicOn = false;

async function startMusic() {
  musicBtn.hidden = false;
  try {
    song.volume = 0;
    await song.play();
    musicOn = true;
    let v = 0;
    const t = setInterval(() => { v = Math.min(v + 0.04, 0.7); song.volume = v; if (v >= 0.7) clearInterval(t); }, 80);
  } catch (e) { musicOn = false; }
  syncMusicBtn();
}
function syncMusicBtn() {
  musicBtn.setAttribute('aria-pressed', musicOn ? 'false' : 'true');
  musicBtn.setAttribute('aria-label', musicOn ? 'Mute sound' : 'Play sound');
}
musicBtn.addEventListener('click', async () => {
  if (musicOn) { song.pause(); musicOn = false; }
  else { try { song.volume = .7; await song.play(); musicOn = true; } catch (e) {} }
  syncMusicBtn();
});

let AC = null;
function ensureAudio() {
  if (!AC) { try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) {} }
  if (AC && AC.state === 'suspended') AC.resume();
}
function noise(dur, shape) {
  const n = Math.max(1, AC.sampleRate * dur | 0), b = AC.createBuffer(1, n, AC.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, shape);
  const s = AC.createBufferSource(); s.buffer = b; return s;
}
function boom(vol = .4) {
  if (!AC || !musicOn) return;
  const t = AC.currentTime, src = noise(.9, 3), f = AC.createBiquadFilter(), g = AC.createGain();
  f.type = 'lowpass'; f.frequency.setValueAtTime(1500, t); f.frequency.exponentialRampToValueAtTime(110, t + .8);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + .9);
  src.connect(f); f.connect(g); g.connect(AC.destination); src.start(t);
  const o = AC.createOscillator(), og = AC.createGain();
  o.frequency.setValueAtTime(110, t); o.frequency.exponentialRampToValueAtTime(38, t + .35);
  og.gain.setValueAtTime(vol * .9, t); og.gain.exponentialRampToValueAtTime(.001, t + .4);
  o.connect(og); og.connect(AC.destination); o.start(t); o.stop(t + .45);
}
function crackle(vol = .1) {
  if (!AC || !musicOn) return;
  for (let i = 0; i < 6; i++) {
    const t = AC.currentTime + .15 + Math.random() * .7, s = noise(.04, 2), f = AC.createBiquadFilter(), g = AC.createGain();
    f.type = 'highpass'; f.frequency.value = 2500; g.gain.value = vol * (.4 + Math.random() * .6);
    s.connect(f); f.connect(g); g.connect(AC.destination); s.start(t);
  }
}
function whoosh(vol = .12, dur = .7) {
  if (!AC || !musicOn) return;
  const t = AC.currentTime, s = noise(dur, 1), f = AC.createBiquadFilter(), g = AC.createGain();
  f.type = 'bandpass'; f.Q.value = 1.2; f.frequency.setValueAtTime(400, t); f.frequency.exponentialRampToValueAtTime(3000, t + dur);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + dur);
  s.connect(f); f.connect(g); g.connect(AC.destination); s.start(t);
}
const buzz = p => { try { navigator.vibrate && navigator.vibrate(p); } catch (e) {} };

/* ───────── canvases: confetti + fireworks ───────── */
const cvC = $('#confetti'), cC = cvC.getContext('2d');
const cvF = $('#fx'), cF = cvF.getContext('2d');
let W = 0, H = 0;
function size() {
  const dpr = Math.min(devicePixelRatio || 1, 2);
  W = innerWidth; H = innerHeight;
  for (const [cv, c] of [[cvC, cC], [cvF, cF]]) { cv.width = W * dpr; cv.height = H * dpr; c.setTransform(dpr, 0, 0, dpr, 0, 0); }
}
size(); addEventListener('resize', size);

const HEART = new Path2D('M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z');
const STAR  = new Path2D('M12 0C13 8 16 11 24 12 16 13 13 16 12 24 11 16 8 13 0 12 8 11 11 8 12 0Z');
const CONF = ['#ff3d81', '#ffb6cf', '#ffb627', '#14b8c4', '#fffdf8', '#7a4dff', '#ff6b4a'];

let parts = [], cRaf = 0, cLast = 0;
function cRun() { if (!cRaf) { cLast = performance.now(); cRaf = requestAnimationFrame(cFrame); } }
function cFrame(now) {
  const k = Math.min((now - cLast) / 16.667, 2.5); cLast = now;
  cC.clearRect(0, 0, W, H);
  parts = parts.filter(p => p.y < H + 40 && p.y > -80 && p.life > 0);
  if (parts.length > 700) parts.splice(0, parts.length - 700);
  for (const p of parts) {
    if (p.k === 'c') {
      p.vx *= Math.pow(.985, k); p.vy = p.vy * Math.pow(.985, k) + .16 * k;
      p.x += p.vx * k; p.y += p.vy * k; p.r += p.vr * k;
      cC.save(); cC.translate(p.x, p.y); cC.rotate(p.r); cC.fillStyle = p.c;
      if (p.round) { cC.beginPath(); cC.arc(0, 0, p.w / 2, 0, 7); cC.fill(); }
      else cC.fillRect(-p.w / 2, -p.h / 2, p.w, p.h * Math.abs(Math.cos(p.r * 1.7)) + 2);
      cC.restore();
    } else {
      p.life -= k; p.vx *= Math.pow(.98, k); p.vy += p.g * k;
      p.x += (p.vx + (p.wob ? Math.sin(p.life * .06 + p.ph) * .5 : 0)) * k; p.y += p.vy * k; p.r += p.vr * k;
      cC.save(); cC.globalAlpha = clamp(p.life / 30, 0, 1) * (p.a || 1); cC.fillStyle = p.c;
      cC.translate(p.x, p.y); cC.rotate(p.r); cC.scale(p.s / 24, p.s / 24); cC.translate(-12, -12);
      cC.fill(p.k === 'h' ? HEART : STAR); cC.restore();
    }
  }
  cRaf = parts.length ? requestAnimationFrame(cFrame) : 0;
  if (!cRaf) cC.clearRect(0, 0, W, H);
}
function conf(x, y, vx, vy) {
  return { k: 'c', life: 1, x, y, vx, vy, w: 6 + Math.random() * 7, h: 9 + Math.random() * 9, r: Math.random() * 6,
           vr: (Math.random() - .5) * .35, c: pick(CONF), round: Math.random() < .25 };
}
function burst(x, y, n = 90) {
  if (reduce) return;
  for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, p = 4 + Math.random() * 9; parts.push(conf(x, y, Math.cos(a) * p, Math.sin(a) * p - 5)); }
  cRun();
}
function cannon(x, y, angle, n = 70) {
  if (reduce) return;
  for (let i = 0; i < n; i++) {
    const a = angle + (Math.random() - .5) * .7, p = 11 + Math.random() * 12;
    parts.push(conf(x, y, Math.cos(a) * p, Math.sin(a) * p));
  }
  cRun();
}
function rain(ms = 5000) {
  if (reduce) return;
  const t0 = performance.now();
  (function drop() {
    for (let i = 0; i < 4; i++) parts.push(conf(Math.random() * W, -14, (Math.random() - .5) * 2, 1.5 + Math.random() * 2.5));
    cRun();
    if (performance.now() - t0 < ms) setTimeout(drop, 90);
  })();
}
function glyph(x, y, kind, o = {}) {
  parts.push({ k: kind, x, y, vx: o.vx ?? rand(-1.2, 1.2), vy: o.vy ?? rand(-2.6, -.8), g: o.g ?? .02, r: rand(-.4, .4), vr: rand(-.03, .03),
               s: o.s ?? rand(12, 22), c: o.c ?? pick(['#ff3d81', '#ffb6cf', '#ffb627', '#fff', '#7a4dff']), life: o.life ?? rand(50, 80), a: o.a ?? 1, wob: o.wob, ph: rand(0, 6) });
  cRun();
}
function sparkleAt(x, y) {
  if (reduce) return;
  for (let i = 0; i < 7; i++) {
    const a = rand(0, 6.283), p = rand(1.2, 3.6);
    glyph(x, y, Math.random() < .55 ? 'h' : 's', { vx: Math.cos(a) * p, vy: Math.sin(a) * p - 1.2, g: .06, s: rand(10, 20), life: rand(36, 56) });
  }
}

/* fireworks */
const FW = ['255,61,129', '255,182,39', '20,184,196', '255,255,255', '160,120,255', '255,107,74', '255,226,150'];
let sparks = [], rockets = [], fRaf = 0, fLast = 0;
function fRun() { if (!fRaf) { fLast = performance.now(); fRaf = requestAnimationFrame(fFrame); } }
function spark(x, y, vx, vy, c, s, max, g, d, tw) { sparks.push({ x, y, vx, vy, c, s, max, g, d, tw, life: 0 }); }

function explode(x, y, type, c) {
  boom(type === 'heart' ? .32 : .26); crackle(.07);
  const col = () => c || pick(FW);
  if (type === 'ring') {
    const n = 56, c1 = col(); for (let i = 0; i < n; i++) { const a = i / n * 6.283; spark(x, y, Math.cos(a) * 4.4, Math.sin(a) * 4.4, c1, 2.6, rand(55, 75), .035, .965); }
  } else if (type === 'heart') {
    const n = 76; for (let i = 0; i < n; i++) {
      const t = i / n * 6.283, hx = 16 * Math.pow(Math.sin(t), 3), hy = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);
      spark(x, y, hx * .27, -hy * .27, c || '255,61,129', 2.8, rand(70, 90), .03, .955);
    }
  } else if (type === 'willow') {
    for (let i = 0; i < 64; i++) { const a = rand(0, 6.283), sp = rand(.6, 3.8); spark(x, y, Math.cos(a) * sp, Math.sin(a) * sp, c || '255,200,90', 2.2, rand(110, 170), .06, .985, true); }
  } else {
    const c1 = col(), c2 = Math.random() < .4 ? pick(FW) : c1;
    for (let i = 0; i < 84; i++) { const a = rand(0, 6.283), sp = rand(.8, 5.6); spark(x, y, Math.cos(a) * sp, Math.sin(a) * sp, i % 3 ? c1 : c2, 2.5, rand(55, 90), .045, .965, Math.random() < .3); }
  }
  fRun();
}
function launch(x, ty, type, c) {
  whoosh(.07, .55);
  rockets.push({ x, y: H + 10, vy: -(H * .0135 + rand(0, 2)), ty, type, c });
  fRun();
}

const easeOutExpo = t => t >= 1 ? 1 : 1 - Math.pow(2, -10 * t);
function fFrame(now) {
  const dt = Math.min(now - fLast, 50), k = dt / 16.667; fLast = now;
  cF.globalCompositeOperation = 'destination-out'; cF.fillStyle = 'rgba(0,0,0,.24)'; cF.fillRect(0, 0, W, H);
  cF.globalCompositeOperation = 'lighter';

  rockets = rockets.filter(r => {
    r.y += r.vy * k; r.vy *= Math.pow(.992, k);
    spark(r.x + rand(-1, 1), r.y + 4, rand(-.3, .3), rand(.4, 1.2), '255,214,150', 2, rand(14, 24), .02, .96);
    cF.fillStyle = 'rgba(255,240,210,1)'; cF.fillRect(r.x - 1.6, r.y - 1.6, 3.2, 3.2);
    if (r.y <= r.ty) { explode(r.x, r.y, r.type, r.c); return false; }
    return true;
  });

  let w = 0;
  for (let i = 0; i < sparks.length; i++) {
    const s = sparks[i];
    if (s.txt) {
      s.t += dt;
      let a;
      if (s.t < s.dur) { const e = easeOutExpo(s.t / s.dur); s.x = s.sx + (s.tx - s.sx) * e; s.y = s.sy + (s.ty - s.sy) * e; a = .35 + .65 * e; }
      else if (s.t < s.dur + s.hold) { s.x = s.tx + Math.sin(s.t / 140 + s.ph) * .5; s.y = s.ty + Math.cos(s.t / 170 + s.ph) * .5; a = .72 + .28 * Math.sin(s.t / 90 + s.ph); }
      else {
        const f = (s.t - s.dur - s.hold) / 1500;
        if (f >= 1) continue;
        if (!s.fall) { s.fall = 1; s.vx = rand(-.6, .6); s.vy = rand(-.5, .2); }
        s.vy += .05 * k; s.x += s.vx * k; s.y += s.vy * k; a = 1 - f;
      }
      cF.fillStyle = `rgba(${s.c},${a.toFixed(2)})`; cF.fillRect(s.x - s.s / 2, s.y - s.s / 2, s.s, s.s);
      sparks[w++] = s; continue;
    }
    s.life += k;
    if (s.life >= s.max) continue;
    const dk = Math.pow(s.d, k);
    s.vx *= dk; s.vy = s.vy * dk + s.g * k; s.x += s.vx * k; s.y += s.vy * k;
    let a = 1 - s.life / s.max; a *= a; if (s.tw) a *= .5 + Math.random() * .5;
    cF.fillStyle = `rgba(${s.c},${a.toFixed(2)})`; cF.fillRect(s.x - s.s / 2, s.y - s.s / 2, s.s, s.s);
    sparks[w++] = s;
  }
  sparks.length = w;

  if (rockets.length || sparks.length) fRaf = requestAnimationFrame(fFrame);
  else { fRaf = 0; cF.clearRect(0, 0, W, H); }
}

/* the name, written in sparks */
async function writeName(ox, oy) {
  try { await document.fonts.load('100px "DM Serif Display"'); } catch (e) {}
  const off = document.createElement('canvas'); off.width = Math.ceil(W); off.height = Math.ceil(H);
  const c = off.getContext('2d', { willReadFrequently: true });
  c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.fillStyle = '#fff';
  let fs2 = Math.min(W * .3, 170);
  c.font = `${fs2}px "DM Serif Display"`;
  const w2 = c.measureText('Gayathri').width;
  if (w2 > W * .9) fs2 *= W * .9 / w2;
  const fs1 = fs2 * .4, y1 = H * .4, y2 = y1 + fs2 * 1.02;
  c.font = `${fs1}px "DM Serif Display"`; c.fillText('Happy Birthday', W / 2, y1);
  c.font = `${fs2}px "DM Serif Display"`; c.fillText('Gayathri', W / 2, y2);
  const step = fs2 > 130 ? 4 : 3, data = c.getImageData(0, 0, off.width, off.height).data;
  const born = sparks.length;
  for (let y = 0; y < off.height; y += step) for (let x = 0; x < off.width; x += step) {
    if (data[(y * off.width + x) * 4 + 3] < 140) continue;
    const big = y > y1 + fs1 * .45;
    const col = big ? pick(['255,61,129', '255,61,129', '255,61,129', '255,255,255', '255,182,39', '255,107,74'])
                    : pick(['255,214,102', '255,214,102', '255,255,255']);
    sparks.push({ txt: 1, t: -rand(0, 140), x: ox, y: oy, sx: ox + rand(-6, 6), sy: oy + rand(-6, 6), tx: x, ty: y, c: col,
                  s: step * .86, dur: rand(1100, 1800), hold: 3300, ph: rand(0, 6.283) });
  }
  boom(.45); boom(.3); crackle(.12);
  fRun();
  // ambient fireworks around the words while they hold
  const t0 = performance.now();
  const iv = setInterval(() => {
    if (performance.now() - t0 > 4300) return clearInterval(iv);
    const left = Math.random() < .5;
    launch(left ? rand(W * .08, W * .24) : rand(W * .76, W * .92), rand(H * .14, H * .3), pick(['peony', 'ring', 'willow']));
  }, 950);
  await wait(1800 + 3300 + 1000);
  return sparks.length - born;
}

/* ───────── gate ───────── */
const gate = $('#gate'), env = $('#envelope'), hint = $('#gate-hint');
let opened = false;
const lockedNow = () => CONFIG.unlockAt && Date.now() < new Date(CONFIG.unlockAt).getTime();
function tickCountdown() {
  if (!lockedNow()) { hint.textContent = 'tap to open'; return; }
  const s = Math.floor((new Date(CONFIG.unlockAt).getTime() - Date.now()) / 1000);
  hint.textContent = `not yet… ${Math.floor(s / 86400)}d ${Math.floor(s % 86400 / 3600)}h ${Math.floor(s % 3600 / 60)}m ${s % 60}s`;
  setTimeout(tickCountdown, 1000);
}
tickCountdown();

env.addEventListener('click', async () => {
  if (opened || lockedNow()) return;
  opened = true;
  ensureAudio();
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
  started = true;
  const name = $('#hname'), txt = name.textContent;
  name.setAttribute('aria-label', txt);
  name.innerHTML = [...txt].map((ch, i) => `<span aria-hidden="true" style="transition-delay:${0.7 + i * 0.07}s">${ch}</span>`).join('');
  makeBalloons($('#hero-balloons'), HERO_BAL);
  requestAnimationFrame(() => requestAnimationFrame(() => {
    $('#hero').classList.add('ready');
    $('#hero-balloons').classList.add('go');
    setTimeout(() => burst(innerWidth / 2, innerHeight * .34, 120), 700);
    setTimeout(() => $$('.hp').forEach(h => h.classList.add('settled')), 5200);
  }));
  onScroll();

  const io = new IntersectionObserver(es => {
    es.forEach(e => { if (!e.isIntersecting) return; e.target.classList.add('in'); io.unobserve(e.target); });
  }, { threshold: 0.18, rootMargin: '0px 0px -6% 0px' });
  $$('.reveal').forEach(el => io.observe(el));

  watchOnce('#mirror .mirror-photo', .55, typeMessage);
  watchOnce('#finale', .3, finale);
  setTimeout(() => HEART_PHOTOS.forEach(([f]) => { new Image().src = `img/${f}.webp`; }), 5000);

  // floating hearts while the message plays
  let hv = 0;
  new IntersectionObserver(es => {
    clearInterval(hv);
    if (es[0].isIntersecting && !reduce) hv = setInterval(() => {
      glyph(rand(0, W), H + 16, 'h', { vx: rand(-.3, .3), vy: rand(-1.6, -.9), g: 0, s: rand(12, 28), life: 520, a: .8, wob: 1, c: pick(['#ff3d81', '#ffb6cf', '#ff6b9a']) });
    }, 430);
  }, { threshold: .15 }).observe($('#mirror'));
}
function watchOnce(sel, threshold, fn) {
  const o = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { o.disconnect(); fn(); } }, { threshold });
  o.observe($(sel));
}

/* tap sparkles anywhere */
document.addEventListener('pointerdown', e => {
  if (!started || e.target.closest('#lantern,#scratch-canvas')) return;
  sparkleAt(e.clientX, e.clientY);
});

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
  const caret = document.createElement('span'); caret.className = 'caret';
  const text = document.createTextNode('');
  el.append(text, caret);
  await wait(900);
  let out = '';
  for (const g of segs) {
    out += g; text.nodeValue = out;
    await wait(/[,]/.test(g) ? 260 : /[.!]/.test(g) ? 520 : 44);
  }
}

/* ───────── scratch card ───────── */
(function scratch() {
  const cv = $('#scratch-canvas'), cap = $('#scratch-cap');
  const ctx = cv.getContext('2d', { willReadFrequently: true });
  let w = 0, h = 0, drawing = false, done = false, touched = false, moves = 0, last = null;

  function paint() {
    const r = cv.getBoundingClientRect();
    if (!r.width) return;
    const dpr = Math.min(devicePixelRatio || 1, 2);
    w = r.width; h = r.height;
    cv.width = w * dpr; cv.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.globalCompositeOperation = 'source-over';
    const g = ctx.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, '#ffb627'); g.addColorStop(.5, '#ff3d81'); g.addColorStop(1, '#7a4dff');
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = 'rgba(255,255,255,.3)';
    ctx.font = '26px Kalam, cursive'; ctx.textAlign = 'center';
    for (let y = 30; y < h; y += 56) for (let x = (y / 56 % 2 ? 20 : 50); x < w; x += 60) ctx.fillText('♥', x, y);
    ctx.fillStyle = '#fff'; ctx.font = '700 30px Kalam, cursive';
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
  function cleared() {
    const dpr = cv.width / w; let n = 0, tot = 0;
    for (let y = 8; y < h; y += 22) for (let x = 8; x < w; x += 22) { tot++; if (ctx.getImageData(x * dpr, y * dpr, 1, 1).data[3] < 40) n++; }
    return n / tot;
  }
  cv.addEventListener('pointerdown', e => { drawing = true; touched = true; last = null; cv.setPointerCapture(e.pointerId); dot(e); });
  cv.addEventListener('pointermove', e => { if (drawing && !done) { dot(e); if (++moves % 12 === 0) check(); } });
  const end = () => { drawing = false; last = null; if (!done) check(); };
  cv.addEventListener('pointerup', end); cv.addEventListener('pointercancel', end);
  function check() {
    if (cleared() > 0.5) {
      done = true; cv.classList.add('done'); cap.textContent = 'back seat, soft smile';
      const r = cv.getBoundingClientRect(); burst(r.left + r.width / 2, r.top + r.height / 2, 60);
    }
  }
  new ResizeObserver(() => { if (!touched) paint(); }).observe(cv);
  document.fonts && document.fonts.ready.then(() => { if (!touched) paint(); });
  paint();
})();

/* ───────── the lantern ritual ───────── */
const sky = $('#sky'), lwrap = $('#lantern-wrap'), lbtn = $('#lantern'), ring = $('#ring'), lhint = $('#lantern-hint');
const RING = 427.3;
let hold = 0, holding = false, lit = false, hLast = 0, hRaf = 0;

const stopper = e => e.preventDefault();
let frozen = false;
function freeze(on) {
  if (on === frozen) return; frozen = on;
  document.documentElement.classList.toggle('freeze', on);
  const m = on ? 'addEventListener' : 'removeEventListener';
  window[m]('wheel', stopper, { passive: false });
  window[m]('touchmove', stopper, { passive: false });
}
function setHold(v) {
  hold = v;
  lbtn.style.setProperty('--g', v.toFixed(3));
  ring.style.strokeDashoffset = (RING * (1 - v)).toFixed(1);
}
function holdLoop(now) {
  if (lit) return;
  const dt = Math.min(now - hLast, 50); hLast = now;
  setHold(clamp(hold + (holding ? dt / 1900 : -dt / 1100), 0, 1));
  if (holding && Math.random() < .55) {
    const r = lbtn.getBoundingClientRect();
    spark(r.left + r.width / 2 + rand(-12, 12), r.top + r.height / 2 + rand(8, 26), rand(-.3, .3), rand(-2.2, -.8), '255,190,90', 2.2, rand(34, 52), -.005, .985, true);
    fRun();
  }
  if (hold >= 1) return light();
  hRaf = (hold > 0 || holding) ? requestAnimationFrame(holdLoop) : 0;
}
function startHold() {
  if (lit) return;
  ensureAudio(); holding = true; lbtn.classList.add('charging'); buzz(12);
  lhint.textContent = 'keep holding…';
  hLast = performance.now(); if (!hRaf) hRaf = requestAnimationFrame(holdLoop);
}
function endHold() {
  if (!holding) return; holding = false; lbtn.classList.remove('charging');
  if (!lit) lhint.textContent = 'press & hold';
}
lbtn.addEventListener('pointerdown', e => { e.preventDefault(); try { lbtn.setPointerCapture(e.pointerId); } catch (_) {} startHold(); });
['pointerup', 'pointercancel', 'lostpointercapture'].forEach(t => lbtn.addEventListener(t, endHold));
lbtn.addEventListener('contextmenu', e => e.preventDefault());
lbtn.addEventListener('keydown', e => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); startHold(); } });
lbtn.addEventListener('keyup', e => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); endHold(); } });

async function light() {
  lit = true; holding = false; setHold(1);
  const top = sky.getBoundingClientRect().top;
  if (Math.abs(top) > 4) window.scrollTo({ top: top + scrollY, behavior: 'instant' });
  freeze(true);
  sky.classList.add('flying'); lwrap.classList.add('fly');
  whoosh(.16, 1.4); buzz([40, 50, 120]);
  await wait(reduce ? 30 : 4450);

  const r = lbtn.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
  lwrap.style.visibility = 'hidden';
  if (reduce) { await mosaic(); return; }

  explode(cx, cy, 'willow', '255,200,90');
  await wait(900);
  for (let i = 0; i < 6; i++) {
    launch(rand(W * .12, W * .88), rand(H * .14, H * .4), pick(['peony', 'ring', 'peony', 'willow']));
    await wait(470);
  }
  await wait(1000);
  launch(W * .5, H * .26, 'heart', '255,61,129');
  await wait(1700);
  await writeName(W / 2, H * .62);
  await mosaic();
}

/* the heart of photos */
async function mosaic() {
  const wrap = $('#heart-wrap'), n = 9, cells = [];
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) {
    const x = ((c + .5) / n) * 2.6 - 1.3, y = 1.45 - ((r + .5) / n) * 2.6;
    if (Math.pow(x * x + y * y - 1, 3) - x * x * y * y * y <= 0) cells.push({ c, r, d: Math.hypot(c - 4, r - 4) });
  }
  cells.sort((a, b) => (a.r * 9 + a.c) - (b.r * 9 + b.c));
  let last = 0;
  cells.forEach((cell, i) => {
    const [file, op] = HEART_PHOTOS[(i * 7) % HEART_PHOTOS.length];
    const t = document.createElement('div'); t.className = 'tile';
    const rot = rand(-6, 6);
    t.style.cssText = `left:${(cell.c - 1) / 7 * 100 - .7}%;top:${(cell.r - 1) / 7 * 100 - .7}%;width:${100 / 7 * 1.1}%;height:${100 / 7 * 1.1}%;transform:rotate(${rot}deg)`;
    t.innerHTML = `<img src="img/${file}.webp" alt="" style="object-position:${op}">`;
    wrap.append(t);
    const ang = rand(0, 6.283), dist = Math.max(W, H) * rand(.8, 1.2), delay = reduce ? 0 : cell.d * 150 + rand(0, 350);
    last = Math.max(last, delay);
    t.animate([
      { transform: `translate(${Math.cos(ang) * dist}px,${Math.sin(ang) * dist}px) rotate(${rand(-200, 200)}deg) scale(.25)`, opacity: 0 },
      { transform: `rotate(${rot}deg) scale(1)`, opacity: 1 }
    ], { duration: reduce ? 1 : 1300, delay, easing: 'cubic-bezier(.2,.9,.3,1.08)', fill: 'both' });
  });
  await wait(reduce ? 50 : last + 1500);
  wrap.classList.add('beat');
  boom(.3); buzz([30, 60, 30]);
  burst(W / 2, H * .43, 140);
  for (let i = 0; i < 18; i++) setTimeout(() => glyph(W / 2 + rand(-120, 120), H * .43 + rand(-60, 60), Math.random() < .6 ? 'h' : 's', { vy: rand(-3, -1), s: rand(14, 26), life: rand(70, 110), g: .01 }), i * 90);
  $('#heart-cap').classList.add('show');
  await wait(1200);
  $('#next').classList.add('show');
  freeze(false);
}
$('#next').addEventListener('click', () => $('#finale').scrollIntoView({ behavior: 'smooth', block: 'start' }));

/* ───────── finale ───────── */
function splitLetters(el, start) {
  let i = start;
  const words = el.textContent.trim().split(/\s+/);
  el.setAttribute('aria-hidden', 'true');
  el.innerHTML = words.map(w =>
    `<span style="display:inline-block;white-space:nowrap">${[...w].map(ch => `<span class="l" style="--i:${i++}">${ch}</span>`).join('')}</span>`).join(' ');
  return i;
}
let nIdx = splitLetters($('.hb1'), 0);
splitLetters($('.hb2'), nIdx);

function finale() {
  makeBalloons($('#fin-balloons'), FIN_BAL);
  $('#fin-balloons').classList.add('go');
  const photo = $('#last');
  photo.classList.add('in');
  setTimeout(() => { cannon(0, H, -1.05, 80); cannon(W, H, -2.09, 80); boom(.2); }, 500);
  setTimeout(() => $('#after').classList.add('in'), 1000);
  setTimeout(() => photo.classList.add('settled'), 1500);
  setTimeout(() => { cannon(0, H, -1.1, 60); cannon(W, H, -2.04, 60); rain(7000); }, 2600);
}

$('#replay').addEventListener('click', () => location.reload());

})();

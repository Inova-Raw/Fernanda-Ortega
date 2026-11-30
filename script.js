/* =========================================================
   CONFIGURACIÓN · Coloca tus fotos en /fotos como 1.jpg ... 6.jpg
   ========================================================= */
const CONFIG = {
  carpeta: 'fotos/',
  extension: '.jpg',
  total: 6,
  intro: 5000,          // ms de la intro cinematográfica
  duracionViaje: 16000, // ms de las 18 vueltas al Sol
  tiempoFoto: 8000,     // ms por foto en reproducción automática
  mensajes: [
    'Hoy cumples 18 y empieza el capítulo más tuyo de todos. Escríbelo con valentía.',
    'Tus sueños no tienen fecha de vencimiento: persíguelos con todo lo que eres.',
    'El miedo solo es la señal de que vas por algo grande. Sigue adelante.',
    'No dejes que nadie te diga hasta dónde puedes llegar. El límite lo pones tú.',
    'Cree en ti incluso cuando nadie más lo haga. Ahí empieza todo.',
    '¡Feliz cumpleaños número 18! Ve por tus sueños sin pedir permiso. Tu historia apenas comienza 🚀'
  ]
};

const $ = s => document.querySelector(s);
const TAU = Math.PI * 2;
const isTouch = matchMedia('(pointer:coarse)').matches;

/* =========================================================
   CANVAS · ESTRELLAS 3D + PARTÍCULAS
   ========================================================= */
const sc = $('#stars'), sx = sc.getContext('2d');
const fc = $('#fx'), fx = fc.getContext('2d');
let W, H, DPR, stars = [], shooting = [], parts = [];
let warp = 0, warpTarget = 0, galleryOn = false;

function resizeCanvas() {
  DPR = Math.min(window.devicePixelRatio || 1, 2);
  W = innerWidth; H = innerHeight;
  [sc, fc].forEach(c => { c.width = W * DPR; c.height = H * DPR; });
  sx.setTransform(DPR, 0, 0, DPR, 0, 0);
  fx.setTransform(DPR, 0, 0, DPR, 0, 0);
  const n = Math.min(1000, Math.floor(W * H / 1700));
  stars = Array.from({ length: n }, () => newStar(false));
}
function newStar(far) {
  const r = Math.random();
  return {
    x: (Math.random() * 2 - 1) * W,
    y: (Math.random() * 2 - 1) * H,
    z: far ? W : Math.random() * W + 1,
    m: Math.random() * 1.2 + 0.4,
    tw: Math.random() * 0.004 + 0.001,
    ph: Math.random() * TAU,
    hue: r < 0.08 ? 330 : r < 0.16 ? 265 : r < 0.22 ? 45 : 220
  };
}
const proj = (s, z) => ({ x: W / 2 + (s.x / z) * (W / 2), y: H / 2 + (s.y / z) * (W / 2) });

function drawStars(t) {
  warp += (warpTarget - warp) * 0.045;
  const speed = 0.1 + warp * 42;
  sx.clearRect(0, 0, W, H);

  for (const s of stars) {
    const pz = s.z;
    s.z -= speed;
    if (s.z < 1) { Object.assign(s, newStar(true)); continue; }
    const p = proj(s, s.z);
    if (p.x < -60 || p.x > W + 60 || p.y < -60 || p.y > H + 60) { Object.assign(s, newStar(true)); continue; }

    const depth = 1 - s.z / W;
    const size = depth * 2.3 * s.m + 0.25;
    const a = Math.min(1, (0.35 + depth) * (0.55 + 0.45 * Math.sin(t * s.tw + s.ph)));

    if (warp > 0.05) {
      const q = proj(s, pz + speed * 2.8);
      sx.strokeStyle = `hsla(${s.hue},90%,85%,${a})`;
      sx.lineWidth = size;
      sx.beginPath(); sx.moveTo(q.x, q.y); sx.lineTo(p.x, p.y); sx.stroke();
    } else {
      sx.fillStyle = `hsla(${s.hue},80%,92%,${a})`;
      sx.beginPath(); sx.arc(p.x, p.y, size, 0, TAU); sx.fill();
      if (size > 2) {
        sx.fillStyle = `hsla(${s.hue},90%,85%,${a * 0.18})`;
        sx.beginPath(); sx.arc(p.x, p.y, size * 3, 0, TAU); sx.fill();
      }
    }
  }

  if (warp < 0.05 && Math.random() < 0.007) {
    const ang = Math.PI / 6 + Math.random() * 0.5, v = 12 + Math.random() * 8;
    shooting.push({ x: Math.random() * W, y: Math.random() * H * 0.5, vx: Math.cos(ang) * v, vy: Math.sin(ang) * v, life: 1 });
  }
  shooting = shooting.filter(s => s.life > 0);
  for (const s of shooting) {
    const tx = s.x - s.vx * 9, ty = s.y - s.vy * 9;
    const g = sx.createLinearGradient(s.x, s.y, tx, ty);
    g.addColorStop(0, `rgba(255,255,255,${s.life})`);
    g.addColorStop(1, 'rgba(255,180,230,0)');
    sx.strokeStyle = g; sx.lineWidth = 2;
    sx.beginPath(); sx.moveTo(s.x, s.y); sx.lineTo(tx, ty); sx.stroke();
    s.x += s.vx; s.y += s.vy; s.life -= 0.017;
  }
}

/* ---------- Partículas: confeti, chispas, brasas ---------- */
const COLORS = ['#ffd27a', '#ff6fb5', '#8a6bff', '#7ee0ff', '#ffffff', '#ff4f9a', '#b8ff9e'];
const pick = a => a[(Math.random() * a.length) | 0];

function conf(x, y, vx, vy) {
  return { k: 'conf', x, y, vx, vy, w: Math.random() * 8 + 5, h: Math.random() * 5 + 3, c: pick(COLORS),
    rot: Math.random() * TAU, vr: (Math.random() - 0.5) * 0.3, circle: Math.random() < 0.35, life: 0, max: 520 };
}
function burst(x, y, n = 160, power = 14) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * TAU, v = Math.random() * power + 3;
    parts.push(conf(x, y, Math.cos(a) * v, Math.sin(a) * v - 6));
  }
  for (let i = 0; i < 40; i++) {
    const a = Math.random() * TAU, v = Math.random() * power * 1.4 + 4;
    parts.push({ k: 'spark', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: Math.random() * 2 + 1, c: pick(['#fff', '#ffd27a', '#ffb3d9']), life: 0, max: 50 });
  }
}
function rain(ms) {
  const end = performance.now() + ms;
  (function drop() {
    for (let i = 0; i < 5; i++) parts.push(conf(Math.random() * W, -20, (Math.random() - 0.5) * 3, Math.random() * 3 + 2));
    if (performance.now() < end) requestAnimationFrame(drop);
  })();
}
function spark(x, y) {
  parts.push({ k: 'spark', x, y, vx: (Math.random() - 0.5) * 1.6, vy: (Math.random() - 0.5) * 1.6 + 0.4,
    r: Math.random() * 1.8 + 0.8, c: pick(['#fff', '#ffd27a', '#ff9fd0', '#bfaaff']), life: 0, max: 45 });
}
function ember() {
  parts.push({ k: 'ember', x: Math.random() * W, y: H + 10, vx: (Math.random() - 0.5) * 0.4, vy: -(Math.random() * 0.8 + 0.4),
    r: Math.random() * 1.8 + 0.6, c: pick(['#ffd27a', '#ff9fd0', '#ffffff']), ph: Math.random() * TAU, life: 0, max: 900 });
}

function drawParts() {
  fx.clearRect(0, 0, W, H);
  if (galleryOn && Math.random() < 0.35) ember();
  parts = parts.filter(p => p.life < p.max && p.y < H + 40 && p.y > -60);

  for (const p of parts) {
    p.life++;
    if (p.k === 'conf') {
      p.vy += 0.22; p.vx *= 0.985; p.vy *= 0.985;
      p.x += p.vx + Math.sin(p.life * 0.08) * 0.6; p.y += p.vy; p.rot += p.vr;
      fx.save();
      fx.translate(p.x, p.y); fx.rotate(p.rot); fx.scale(1, Math.cos(p.rot * 2));
      fx.fillStyle = p.c;
      if (p.circle) { fx.beginPath(); fx.arc(0, 0, p.h * 0.7, 0, TAU); fx.fill(); }
      else fx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      fx.restore();
    } else {
      if (p.k === 'spark') { p.vx *= 0.94; p.vy *= 0.94; }
      else { p.x += Math.sin(p.life * 0.02 + p.ph) * 0.3; }
      p.x += p.vx; p.y += p.vy;
      const a = p.k === 'spark' ? 1 - p.life / p.max : Math.min(1, p.life / 60) * 0.55 * (1 - p.life / p.max);
      fx.globalAlpha = Math.max(0, a);
      fx.fillStyle = p.c;
      fx.shadowColor = p.c; fx.shadowBlur = 10;
      fx.beginPath(); fx.arc(p.x, p.y, p.r, 0, TAU); fx.fill();
      fx.shadowBlur = 0; fx.globalAlpha = 1;
    }
  }
}

// chispas que siguen al cursor
if (!isTouch) {
  addEventListener('pointermove', e => { for (let i = 0; i < 2; i++) spark(e.clientX, e.clientY); });
}

/* =========================================================
   SISTEMA SOLAR
   ========================================================= */
const PLANETS = [
  { id: 'mercurio', r: .18, s: .012, p: .241, bg: 'radial-gradient(circle at 35% 35%,#eee8e2,#9b8f86 55%,#3e3631)' },
  { id: 'venus',    r: .25, s: .020, p: .615, bg: 'radial-gradient(circle at 35% 35%,#fff3d1,#e0b468 55%,#7a5520)' },
  { id: 'tierra',   r: .33, s: .024, p: 1,    bg: 'radial-gradient(circle at 30% 30%,#d4f1ff,#2f8fe0 40%,#2e8b57 58%,#1b4f8a 75%,#0a1f3a)', tag: 'Tú' },
  { id: 'marte',    r: .41, s: .016, p: 1.881,bg: 'radial-gradient(circle at 35% 35%,#ffc1a6,#d2512a 55%,#5c1d0c)' },
  { id: 'jupiter',  r: .57, s: .052, p: 11.86,bg: 'repeating-linear-gradient(170deg,#e8c9a0 0 9%,#b07d55 9% 15%,#f3dfbf 15% 22%,#c4895f 22% 27%)' },
  { id: 'saturno',  r: .70, s: .042, p: 29.46,bg: 'repeating-linear-gradient(175deg,#f1dcae 0 12%,#d6b87c 12% 20%,#fbecc8 20% 30%)' },
  { id: 'urano',    r: .84, s: .030, p: 84.01,bg: 'radial-gradient(circle at 35% 35%,#e6ffff,#7fe0e8 50%,#2b8a99)' },
  { id: 'neptuno',  r: .96, s: .029, p: 164.8,bg: 'radial-gradient(circle at 35% 35%,#c9d8ff,#3f6ee8 50%,#152a7a)' }
];

const system = $('#system'), trail = $('#trail'), belt = $('#belt');
let S = 0, tiltDeg = 64, earth;

PLANETS.forEach(pl => {
  const orbit = document.createElement('div');
  orbit.className = 'orbit ' + pl.id;
  orbit.style.setProperty('--r', pl.r);
  system.insertBefore(orbit, trail);

  const el = document.createElement('div');
  el.className = 'planet ' + pl.id;
  el.style.background = pl.bg;
  if (pl.tag) {
    const tag = document.createElement('span');
    tag.className = 'tag'; tag.textContent = pl.tag;
    el.appendChild(tag);
  }
  system.appendChild(el);
  pl.el = el;
  pl.a0 = pl.id === 'tierra' ? Math.PI / 2 : Math.random() * TAU;
  if (pl.id === 'tierra') earth = pl;
});
trail.style.setProperty('--r', earth.r);

// cinturón de asteroides
for (let i = 0; i < 220; i++) {
  const a = Math.random() * TAU, r = (0.465 + Math.random() * 0.05) * 50;
  const d = document.createElement('i'), s = Math.random() * 2 + 0.8;
  d.style.left = (50 + Math.cos(a) * r) + '%';
  d.style.top = (50 + Math.sin(a) * r) + '%';
  d.style.width = d.style.height = s + 'px';
  d.style.opacity = (0.25 + Math.random() * 0.6).toFixed(2);
  belt.appendChild(d);
}

function sizeSystem() {
  S = system.offsetWidth;
  tiltDeg = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--tilt')) || 64;
  PLANETS.forEach(pl => {
    const sz = Math.max(5, pl.s * S);
    pl.el.style.width = pl.el.style.height = sz + 'px';
    pl.el.style.marginLeft = pl.el.style.marginTop = (-sz / 2) + 'px';
  });
}

function placePlanets(years) {
  const half = S / 2;
  for (const pl of PLANETS) {
    const a = pl.a0 + years * TAU / pl.p;
    pl.el.style.transform =
      `translate3d(${Math.cos(a) * pl.r * half}px,${Math.sin(a) * pl.r * half}px,0) rotateX(${-tiltDeg}deg)`;
    if (pl === earth) trail.style.transform = `translate(-50%,-50%) rotate(${a * 180 / Math.PI + 90}deg)`;
  }
}

/* =========================================================
   INTRO + VIAJE (365 días × 18 vueltas)
   ========================================================= */
const daysEl = $('#days'), yearsEl = $('#years'), barEl = $('#bar');
let travelStart = null, travelDone = false, spaceVisible = true;
const t0 = performance.now();

const easeInOut = k => k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;

setTimeout(() => {
  $('#systemWrap').classList.add('reveal');
  $('#hud').classList.add('on');
}, CONFIG.intro - 900);

function finishTravel() {
  travelDone = true;
  daysEl.textContent = 365;
  yearsEl.textContent = 18;
  barEl.style.width = '100%';
  $('#hud').classList.add('done');
  $('#introText').classList.add('show');
  burst(W / 2, H * 0.32, 110, 11);
}

function loop(t) {
  let p = 0;
  if (t - t0 > CONFIG.intro) {
    if (travelStart === null) travelStart = t;
    const el = t - travelStart, D = CONFIG.duracionViaje;
    if (el < D) {
      p = easeInOut(el / D) * 18;
      const yrs = Math.floor(p);
      daysEl.textContent = Math.floor((p - yrs) * 365);
      yearsEl.textContent = yrs;
      barEl.style.width = (p / 18 * 100) + '%';
    } else {
      if (!travelDone) finishTravel();
      p = 18 + (el - D) / 9000;
    }
  }
  if (spaceVisible) placePlanets(p);
  drawStars(t);
  drawParts();
  requestAnimationFrame(loop);
}

/* =========================================================
   ABRIR REGALO
   ========================================================= */
const show = id => document.querySelectorAll('.scene').forEach(s => s.classList.toggle('active', s.id === id));
function flash() { const f = $('#flash'); f.classList.remove('on'); void f.offsetWidth; f.classList.add('on'); }

$('#btnGift').addEventListener('click', e => {
  e.currentTarget.disabled = true;
  const r = e.currentTarget.getBoundingClientRect();
  burst(r.left + r.width / 2, r.top + r.height / 2, 60, 9);
  warpTarget = 1;
  $('#space').classList.add('warp');

  setTimeout(() => { show('giftScene'); warpTarget = 0; }, 1500);
  setTimeout(() => { spaceVisible = false; $('#gift').classList.add('shake'); }, 3000);
  setTimeout(() => {
    const g = $('#gift');
    g.classList.remove('shake'); g.classList.add('open');
    flash();
    burst(W / 2, H / 2, 260, 18);
    rain(3000);
  }, 4400);
  setTimeout(() => { show('gallery'); galleryOn = true; render(0, true); }, 5700);
});

/* =========================================================
   GALERÍA
   ========================================================= */
const N = CONFIG.total;
const img = $('#photo'), photoBox = $('#photoBox'), card = $('#card'), stage = $('#stage');
const msgEl = $('#msg'), numEl = $('#num'), bgBlur = $('#bgBlur'), dotsEl = $('#dots');
const prog = $('#prog'), playBtn = $('#play'), holo = $('#holo');
const src = i => `${CONFIG.carpeta}${i + 1}${CONFIG.extension}`;
let cur = -1, typing = null, busy = false, paused = false, hover = false;

prog.style.setProperty('--dur', CONFIG.tiempoFoto + 'ms');

for (let i = 0; i < N; i++) { const im = new Image(); im.src = src(i); }

for (let i = 0; i < N; i++) {
  const d = document.createElement('button');
  d.setAttribute('aria-label', 'Foto ' + (i + 1));
  d.addEventListener('click', () => go(i, i > cur ? 1 : -1));
  dotsEl.appendChild(d);
}

img.addEventListener('load', () => photoBox.classList.remove('missing'));
img.addEventListener('error', () => { photoBox.classList.add('missing'); bgBlur.style.backgroundImage = 'none'; });

function typeText(text) {
  clearInterval(typing);
  const chars = Array.from(text);
  let k = 0;
  msgEl.textContent = '';
  typing = setInterval(() => {
    msgEl.textContent = chars.slice(0, ++k).join('');
    if (k >= chars.length) clearInterval(typing);
  }, 26);
}

function applyPlay() {
  prog.style.animationPlayState = (paused || hover) ? 'paused' : 'running';
  playBtn.textContent = paused ? '▶' : '❚❚';
  playBtn.setAttribute('aria-label', paused ? 'Reproducir' : 'Pausar');
}
function restartProg() {
  prog.classList.remove('run'); void prog.offsetWidth; prog.classList.add('run');
  applyPlay();
}
prog.addEventListener('animationend', () => go(cur + 1, 1));

function render(i, first) {
  cur = i;
  photoBox.dataset.label = src(i);
  img.src = src(i);
  bgBlur.style.backgroundImage = `url("${src(i)}")`;
  numEl.textContent = String(i + 1).padStart(2, '0') + ' / ' + String(N).padStart(2, '0');
  [...dotsEl.children].forEach((d, j) => d.classList.toggle('active', j === i));
  typeText(CONFIG.mensajes[i] || '¡Feliz cumpleaños! Ve por tus sueños.');
  restartProg();
  if (first) { card.classList.add('in-r'); }
  if (i === N - 1) { burst(W / 2, H * 0.4, 220, 16); rain(2500); }
}

function go(i, dir = 1) {
  if (busy) return;
  i = (i + N) % N;
  if (i === cur) return;
  busy = true;
  card.classList.remove('in-l', 'in-r');
  card.classList.add(dir > 0 ? 'out-l' : 'out-r');
  setTimeout(() => {
    render(i);
    card.classList.remove('out-l', 'out-r');
    void card.offsetWidth;
    card.classList.add(dir > 0 ? 'in-r' : 'in-l');
    setTimeout(() => { busy = false; }, 450);
  }, 380);
}

$('#next').addEventListener('click', () => go(cur + 1, 1));
$('#prev').addEventListener('click', () => go(cur - 1, -1));
playBtn.addEventListener('click', () => { paused = !paused; applyPlay(); });

document.addEventListener('keydown', e => {
  if (!galleryOn) return;
  if (e.key === 'ArrowRight') go(cur + 1, 1);
  if (e.key === 'ArrowLeft') go(cur - 1, -1);
  if (e.key === ' ') { e.preventDefault(); paused = !paused; applyPlay(); }
});

// swipe
let tx = null;
stage.addEventListener('touchstart', e => { tx = e.touches[0].clientX; }, { passive: true });
stage.addEventListener('touchend', e => {
  if (tx === null) return;
  const dx = e.changedTouches[0].clientX - tx;
  if (Math.abs(dx) > 45) dx < 0 ? go(cur + 1, 1) : go(cur - 1, -1);
  tx = null;
});

// inclinación 3D + brillo holográfico
if (!isTouch) {
  stage.addEventListener('mousemove', e => {
    const r = stage.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width - 0.5;
    const py = (e.clientY - r.top) / r.height - 0.5;
    stage.style.transform = `perspective(1000px) rotateY(${px * 16}deg) rotateX(${-py * 16}deg)`;
    holo.style.setProperty('--mx', (px + 0.5) * 100 + '%');
    holo.style.setProperty('--my', (py + 0.5) * 100 + '%');
    holo.style.setProperty('--hx', (px + 0.5) * 100 + '%');
    holo.style.setProperty('--hy', (py + 0.5) * 100 + '%');
  });
  stage.addEventListener('mouseenter', () => { hover = true; applyPlay(); });
  stage.addEventListener('mouseleave', () => {
    hover = false; applyPlay();
    stage.style.transform = 'perspective(1000px) rotateY(0) rotateX(0)';
  });
}

/* =========================================================
   INICIO
   ========================================================= */
addEventListener('resize', () => { resizeCanvas(); sizeSystem(); });
resizeCanvas();
sizeSystem();
requestAnimationFrame(loop);
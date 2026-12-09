// Scroll-driven tour of the TurtleNet pod, built from an image sequence (Google Flow / Veo video frames).
// Swim in, take apart, then fly the camera to each part while the cards explain it and run a small simulation.
const sec = document.querySelector('.explore');
const canvas = document.getElementById('ex3d');
if (sec && canvas) init();

function init() {
  const cards = [...sec.querySelectorAll('.ex-card')];
  const dots = [...sec.querySelectorAll('.ex-dots li')];
  const N = cards.length;
  const g = canvas.getContext('2d');
  const NA = 95, NB = 95, V = '20261209f';
  const pad = n => String(n).padStart(3, '0');
  const A = [], B = []; let HI = null;
  const load = (src) => new Promise(res => { const im = new Image(); im.decoding = 'async'; im.onload = () => res(im); im.onerror = () => res(null); im.src = src; });
  const bar = sec.querySelector('.ex-load i');
  let loaded = 0; const total = NA + NB + 1;
  const tick = () => { loaded++; if (bar) bar.style.width = (loaded / total * 100) + '%'; if (loaded >= total) sec.classList.add('loaded'); };
  (async () => {
    A[0] = await load(`site/seq/a001.webp?v=${V}`); tick();
    for (let i = 1; i < NA; i++) { load(`site/seq/a${pad(i + 1)}.webp?v=${V}`).then(im => { A[i] = im; tick(); }); if (i % 8 === 0) await new Promise(r => setTimeout(r, 30)); }
    for (let i = 0; i < NB; i++) { load(`site/seq/b${pad(i + 1)}.webp?v=${V}`).then(im => { B[i] = im; tick(); }); if (i % 8 === 0) await new Promise(r => setTimeout(r, 30)); }
    HI = await load(`site/seq/final-hi.webp?v=${V}`); tick();
  })();
  const nearest = (arr, i) => { for (let d = 0; d < Math.max(NA, NB); d++) { if (arr[i - d]) return arr[i - d]; if (arr[i + d]) return arr[i + d]; } return null; };

  // where each part sits on the final exploded frame (fractions of the frame) and how close to fly in
  const VIEW = {
    full: [.5, .5, .8], ex: [.5, .5, .82], swim: [.5, .5, 1], cap: [.54, .5, 1.6], oil: [.18, .62, 1.85], hear: [.38, .26, 1.8],
    probe: [.45, .84, 1.9], sonar: [.62, .84, 2.0], thr: [.87, .47, 1.75],
  };
  const order = [null, 'cap', 'oil', 'hear', 'probe', 'sonar', 'thr', 'full'];

  let W = 1, H = 1, dpr = 1, mobile = false;
  function size() { dpr = Math.min(devicePixelRatio || 1, 2); W = canvas.clientWidth; H = canvas.clientHeight; mobile = W < 860; canvas.width = W * dpr; canvas.height = H * dpr; }
  addEventListener('resize', size);

  let prog = 0, smooth = 0, shown = -1;
  const readScroll = () => { const r = sec.getBoundingClientRect(); prog = Math.min(1, Math.max(0, -r.top / Math.max(1, r.height - innerHeight))); };
  addEventListener('scroll', readScroll, { passive: true }); readScroll(); smooth = prog;
  dots.forEach((d, i) => d.addEventListener('click', () => { const r = sec.getBoundingClientRect(); scrollTo({ top: scrollY + r.top + (i / (N - 1)) * (r.height - innerHeight) + 2, behavior: 'smooth' }); }));

  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, t) => a + (b - a) * t;
  const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

  function mix(a, b, w, dip) {
    let z = lerp(a[2], b[2], w);
    if (dip) z = z - Math.sin(Math.PI * w) * (z - 1) * .72; // pull back between parts, then dive in again
    return [lerp(a[0], b[0], w), lerp(a[1], b[1], w), z];
  }
  function stateAt(s) {
    if (s < .8) return { img: nearest(A, Math.round(clamp(s / .8) * (NA - 1))), view: VIEW.swim, ch: 0, swim: true };
    if (s < 1.35) return { img: nearest(B, Math.round(clamp((s - .8) / .55) * (NB - 1))) || nearest(A, NA - 1), view: VIEW.ex, ch: 1 };
    const hi = HI || nearest(B, NB - 1);
    if (s < 1.6) return { img: hi, view: mix(VIEW.ex, VIEW.cap, ease(clamp((s - 1.35) / .25)), false), ch: 1 };
    const k = Math.min(N - 1, Math.floor(s + .003)), f = Math.max(0, s - k);
    const from = VIEW[order[k]] || VIEW.full, to = VIEW[order[Math.min(N - 1, k + 1)]] || VIEW.full;
    if (k >= N - 1 || f < .5) return { img: hi, view: from, ch: k, hold: true };
    const w = ease(clamp((f - .5) / .45));
    return { img: hi, view: mix(from, to, w, true), ch: f > .75 ? k + 1 : k };
  }

  let BG = '#00325e';
  const S = { oil: false, sound: null, soundT: 0, algae: 0, lift: 0, liftT: 0, storm: false };

  // ---- life: bubbles, light rays, drift, callouts ----
  const FX = { px: 0, py: 0, mx: 0, my: 0, call: 0, shownAt: 0, last: 0, lastProg: 0, vel: 0 };
  const rnd = (a, b) => a + Math.random() * (b - a);
  const bubbles = Array.from({ length: 46 }, () => ({ x: Math.random(), y: Math.random(), r: rnd(1.5, 6), sp: rnd(.03, .09), w: rnd(0, 7), z: rnd(.4, 1) }));
  const snow = Array.from({ length: 70 }, () => ({ x: Math.random(), y: Math.random(), r: rnd(.6, 1.8), sp: rnd(.004, .014), w: rnd(0, 7) }));
  addEventListener('pointermove', e => { FX.mx = e.clientX / innerWidth - .5; FX.my = e.clientY / innerHeight - .5; }, { passive: true });
  const CALL = {
    1: [[.54, .5, 'Titanium capsule', '#ffffff']],
    2: [[.105, .71, 'UV + refractive oil sensor', '#ff7a59']],
    3: [[.32, .16, 'Hydrophone', '#ffc83d'], [.39, .2, 'Hydrophone', '#ffc83d']],
    4: [[.389, .94, 'Water probes', '#3fe0c5']],
    5: [[.61, .9, 'Down-looking sonar', '#8fe9ff']],
    6: [[.838, .49, 'Rear thruster', '#ff7a59'], [.932, .46, 'Rear thruster', '#ff7a59']],
    7: [[.105, .71, 'Oil', '#ff7a59'], [.32, .16, 'Sound', '#ffc83d'], [.389, .94, 'Water', '#3fe0c5'], [.61, .9, 'Seabed', '#8fe9ff'], [.885, .47, 'Move', '#ff7a59']],
  };
  function rays(t) { // soft light shafts from the surface, drawn over the pod
    g.save(); g.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 5; i++) {
      const x0 = W * (.2 + i * .17) + Math.sin(t * .21 + i * 1.7) * W * .04, wd = W * (.05 + .03 * Math.sin(i * 2.1 + 1)), sk = W * .14;
      const a = .05 + .03 * Math.sin(t * .45 + i * 1.3);
      g.setTransform(dpr, 0, 0, dpr, 0, 0); g.transform(1, 0, -sk / H, 1, x0, 0);
      const gx = g.createLinearGradient(-wd, 0, wd, 0); gx.addColorStop(0, 'rgba(170,230,255,0)'); gx.addColorStop(.5, `rgba(170,230,255,${a})`); gx.addColorStop(1, 'rgba(170,230,255,0)');
      g.fillStyle = gx; const steps = 6; for (let j = 0; j < steps; j++) { g.globalAlpha = 1 - j / steps; g.fillRect(-wd, H * .85 * j / steps, wd * 2, H * .85 / steps + 1); }
    }
    g.restore(); g.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  function particles(dt, t) {
    g.save();
    const push = FX.vel * 26; // bubbles stream past when you scroll
    snow.forEach(p => { p.y += (p.sp - push * .25) * dt; p.y = (p.y + 1.1) % 1.1; const x = (p.x + Math.sin(t * .3 + p.w) * .01) * W - FX.px * .4;
      g.fillStyle = 'rgba(220,245,255,.35)'; g.beginPath(); g.arc(x, p.y * H, p.r, 0, 7); g.fill(); });
    bubbles.forEach(b => { b.y -= (b.sp + push * b.z) * dt; if (b.y < -.05) { b.y = 1.05; b.x = Math.random(); } if (b.y > 1.06) { b.y = -.04; b.x = Math.random(); }
      const x = (b.x + Math.sin(t * 1.4 + b.w) * .006) * W - FX.px * b.z * 1.5, y = b.y * H, r = b.r * b.z;
      g.strokeStyle = `rgba(210,245,255,${.35 * b.z})`; g.lineWidth = 1; g.beginPath(); g.arc(x, y, r, 0, 7); g.stroke();
      g.fillStyle = `rgba(255,255,255,${.5 * b.z})`; g.beginPath(); g.arc(x - r * .35, y - r * .35, r * .28, 0, 7); g.fill(); });
    g.restore();
  }
  function scan(P, k) { // a light sweep across the pod while it comes apart
    if (k <= 0 || k >= 1) return; const bw = P.iw * P.sc, x = P.x + bw * (.08 + k * .84), a = Math.sin(Math.PI * k);
    g.save(); g.globalCompositeOperation = 'lighter';
    const band = g.createLinearGradient(x - 110, 0, x + 6, 0); band.addColorStop(0, 'rgba(63,224,197,0)'); band.addColorStop(1, 'rgba(63,224,197,.3)');
    const n = 24; for (let j = 0; j < n; j++) { const v = Math.sin(Math.PI * (j + .5) / n), y0 = Math.round(H * j / n), y1 = Math.round(H * (j + 1) / n); g.globalAlpha = a * v;
      g.fillStyle = band; g.fillRect(x - 110, y0, 116, y1 - y0); g.fillStyle = 'rgba(200,255,245,.85)'; g.fillRect(x + 4, y0, 2, y1 - y0); }
    g.restore();
  }
  function callouts(list, at, t) {
    const k = clamp((t - FX.shownAt - .25) / .7), e = 1 - Math.pow(1 - k, 3), A = FX.call; if (A < .02) return;
    g.save(); g.font = `650 ${mobile ? 12 : 14}px "Instrument Sans", system-ui, sans-serif`; g.textBaseline = 'middle';
    list.forEach(([nx, ny, label, col], i) => {
      const [x, y] = at(nx, ny); const dirX = x > W * .78 ? -1 : 1;
      const ex = x + dirX * (mobile ? 34 : 56) * (i % 2 ? .7 : 1), ey = y + (ny > .5 ? 1 : -1) * (mobile ? 44 : 70) * (i % 2 ? 1.5 : 1);
      const hx = ex + dirX * (mobile ? 20 : 34);
      // pulse rings
      for (let r = 0; r < 2; r++) { const ph = (t * .8 + r * .5) % 1; g.strokeStyle = col; g.globalAlpha = A * (1 - ph) * .9; g.lineWidth = 2; g.beginPath(); g.arc(x, y, 6 + ph * 26, 0, 7); g.stroke(); }
      g.globalAlpha = A; g.fillStyle = col; g.beginPath(); g.arc(x, y, 4.5, 0, 7); g.fill();
      g.strokeStyle = '#fff'; g.lineWidth = 2; g.beginPath(); g.arc(x, y, 4.5, 0, 7); g.stroke();
      // leader line draws itself in
      const L1 = Math.hypot(ex - x, ey - y), L2 = Math.abs(hx - ex), tot = L1 + L2, d = e * tot;
      g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x, y);
      if (d <= L1) g.lineTo(x + (ex - x) * d / L1, y + (ey - y) * d / L1); else { g.lineTo(ex, ey); g.lineTo(ex + dirX * (d - L1), ey); } g.stroke();
      if (k > .55) { const ta = A * clamp((k - .55) / .45), tw = g.measureText(label).width, padX = 10, bh = mobile ? 24 : 28;
        const bx = dirX > 0 ? hx + 4 : hx - 4 - tw - padX * 2; g.globalAlpha = ta;
        g.fillStyle = 'rgba(4,30,58,.82)'; g.beginPath(); g.roundRect(bx, ey - bh / 2, tw + padX * 2, bh, bh / 2); g.fill();
        g.fillStyle = col; g.fillRect(dirX > 0 ? bx : bx + tw + padX * 2 - 3, ey - bh / 2 + 7, 3, bh - 14);
        g.fillStyle = '#fff'; g.fillText(label, bx + padX, ey + 1); }
    });
    g.restore();
  }

  function place(img, view) {
    const iw = img.naturalWidth, ih = img.naturalHeight;
    const base = mobile ? (W / iw) * 1.22 : Math.max(W / iw, H / ih);
    const sc = base * view[2];
    const fx = mobile ? .5 : view[2] < 1 ? .58 : lerp(.62, .66, clamp(view[2] - 1)), fy = mobile ? .32 : .52;
    return { x: fx * W - view[0] * iw * sc + FX.px, y: fy * H - view[1] * ih * sc + S.lift * H + FX.py, sc, iw, ih };
  }

  function draw(t) {
    const s = smooth * (N - 1), st = stateAt(s);
    const dt = Math.min(.05, t - (FX.last || t)); FX.last = t;
    FX.call = lerp(FX.call, st.hold && CALL[st.ch] ? 1 : 0, .12);
    const still2 = still; FX.px = lerp(FX.px, still2 ? 0 : FX.mx * (mobile ? 0 : -18), .05); FX.py = lerp(FX.py, still2 ? 0 : Math.sin(t * .9) * (mobile ? 3 : 6) + FX.my * (mobile ? 0 : -10), .08);
    if (st.ch !== shown) { FX.shownAt = t; shown = st.ch; cards.forEach((c, k) => c.classList.toggle('on', k === shown)); dots.forEach((d, k) => { d.classList.toggle('on', k === shown); d.classList.toggle('past', k < shown); }); }
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.fillStyle = st.swim ? '#0a4f6e' : BG; g.fillRect(0, 0, W, H);
        if (!st.img) return;
    const P = place(st.img, st.view);
    g.imageSmoothingQuality = 'high';
    g.drawImage(st.img, P.x, P.y, P.iw * P.sc, P.ih * P.sc);
    if (!still && !st.swim) rays(t);
    if (st.swim) { // melt the water frame's edges into the page colour
      const bw = P.iw * P.sc, bh = P.ih * P.sc, fb = '10,79,110';
      let gr = g.createLinearGradient(0, P.y + bh * .78, 0, P.y + bh); gr.addColorStop(0, `rgba(${fb},0)`); gr.addColorStop(1, `rgba(${fb},1)`); g.fillStyle = gr; g.fillRect(P.x, P.y + bh * .78, bw, bh * .22 + 1);
      gr = g.createLinearGradient(0, P.y, 0, P.y + bh * .15); gr.addColorStop(0, `rgba(${fb},1)`); gr.addColorStop(1, `rgba(${fb},0)`); g.fillStyle = gr; g.fillRect(P.x, P.y - 1, bw, bh * .15);
      gr = g.createLinearGradient(P.x, 0, P.x + bw * .12, 0); gr.addColorStop(0, `rgba(${fb},1)`); gr.addColorStop(1, `rgba(${fb},0)`); g.fillStyle = gr; g.fillRect(P.x - 1, P.y, bw * .12, bh);
    }
    const at = (nx, ny) => [P.x + nx * P.iw * P.sc, P.y + ny * P.ih * P.sc], u = P.ih * P.sc / 720;
    const ch = shown, onHi = st.img === HI || st.img === B[NB - 1];
    g.save();
    if (ch === 2 && onHi) { // UV light from the oil sensor
      const [x, y] = at(.105, .71); const col = S.oil ? '255,154,46' : '160,110,255';
      const grd = g.createRadialGradient(x, y, 0, x, y, 260 * u); grd.addColorStop(0, `rgba(${col},.55)`); grd.addColorStop(1, `rgba(${col},0)`);
      g.globalCompositeOperation = 'lighter'; g.fillStyle = grd; g.beginPath(); g.moveTo(x, y); g.arc(x, y, 260 * u, Math.PI * .62, Math.PI * 1.02); g.closePath(); g.fill();
      g.globalAlpha = .5 + .3 * Math.sin(t * 6); g.fillStyle = `rgba(${col},1)`; g.beginPath(); g.arc(x, y, 7 * u, 0, 7); g.fill();
    }
    if (ch === 3 && onHi && S.sound) { // sound arriving at the hydrophones
      const pts = [at(.32, .16), at(.39, .2)];
      for (let r = 0; r < 4; r++) { const ph = ((t - S.soundT) * .55 + r / 4) % 1; g.strokeStyle = S.sound === 'boat' ? `rgba(255,200,61,${(1 - ph) * .9})` : `rgba(255,255,255,${(1 - ph) * .9})`; g.lineWidth = 3;
        pts.forEach(([x, y]) => { g.beginPath(); g.arc(x, y - 30 * u, (12 + ph * 150) * u, 0, 7); g.stroke(); }); }
    }
    if (ch === 4 && onHi) { // probe tips sampling
      const tips = [.336, .362, .389, .416, .443]; const cols = ['#5fd4ff', '#5fd4ff', '#ffc83d', '#8bd450', '#ffc83d'];
      tips.forEach((nx, i) => { const [x, y] = at(nx, .94); g.globalAlpha = .4 + .5 * Math.max(0, Math.sin(t * 3 + i)); g.fillStyle = cols[i]; g.beginPath(); g.arc(x, y, (6 + S.algae * 8) * u, 0, 7); g.fill(); });
    }
    if (ch === 5 && onHi) { // sonar ping
      const [x, y] = at(.61, .9); const ph = (t * .7) % 1, L = 520 * u;
      const grd = g.createLinearGradient(x, y, x, y + L); grd.addColorStop(0, 'rgba(143,233,255,.45)'); grd.addColorStop(1, 'rgba(143,233,255,0)');
      g.globalCompositeOperation = 'lighter'; g.fillStyle = grd; g.beginPath(); g.moveTo(x - 30 * u, y); g.lineTo(x + 30 * u, y); g.lineTo(x + 240 * u, y + L); g.lineTo(x - 240 * u, y + L); g.closePath(); g.fill();
      g.strokeStyle = `rgba(200,245,255,${1 - ph})`; g.lineWidth = 3; g.beginPath(); g.ellipse(x, y + ph * L, (30 + ph * 210) * u, (8 + ph * 40) * u, 0, 0, 7); g.stroke();
    }
    if (ch === 6 && onHi) { // thrusters spinning
      [[.838, .49], [.932, .46]].forEach(([nx, ny], i) => { const [x, y] = at(nx, ny); g.translate(x, y); g.rotate(t * (S.storm ? 1 : Math.abs(S.liftT) > .001 ? 22 : 9) * (i ? -1 : 1));
        g.strokeStyle = 'rgba(255,140,60,.6)'; g.lineWidth = 4 * u; g.setLineDash([14 * u, 18 * u]); g.beginPath(); g.arc(0, 0, 40 * u, 0, 7); g.stroke(); g.setLineDash([]); g.setTransform(dpr, 0, 0, dpr, 0, 0); });
    }
    g.restore();
    if (s >= .8 && s < 1.35) scan(P, (s - .8) / .55);
    if (!still) particles(dt, t);
    if (onHi && CALL[ch]) callouts(CALL[ch], at, t);
    const cx = W * (mobile ? .5 : .62), cy = H * (mobile ? .32 : .5);
    const vg = g.createRadialGradient(cx, cy, Math.min(W, H) * .4, cx, cy, Math.max(W, H) * .85);
    vg.addColorStop(0, 'rgba(7,42,76,0)'); vg.addColorStop(1, 'rgba(7,42,76,.6)'); g.fillStyle = vg; g.fillRect(0, 0, W, H);
  }

  let visible = true; new IntersectionObserver(e => { visible = e[0].isIntersecting; }).observe(sec);
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function loop() {
    requestAnimationFrame(loop);
    if (!visible) return;
    const before = smooth; smooth = still ? prog : lerp(smooth, prog, .16); if (Math.abs(prog - smooth) < 2e-4) smooth = prog; FX.vel = lerp(FX.vel, smooth - before, .2);
    S.lift = lerp(S.lift, S.liftT, .06);
    draw(performance.now() / 1000);
  }

  const $ = q => sec.querySelector(q);
  sec.querySelectorAll('[data-oil]').forEach(b => b.addEventListener('click', () => {
    S.oil = b.dataset.oil === '1';
    sec.querySelectorAll('[data-oil]').forEach(x => x.setAttribute('aria-pressed', x === b));
    animNum($('#riVal'), S.oil ? 1.452 : 1.333, 3);
    $('#uvVal').textContent = S.oil ? 'bright glow' : 'faint';
    const v = $('#oilVerdict'); v.textContent = S.oil ? 'Both sensors agree: oil. Orange alert sent to the dashboard.' : 'Clean seawater. Nothing to report.'; v.className = 'verdict ' + (S.oil ? 'bad' : 'ok');
  }));
  let actx = null;
  sec.querySelectorAll('[data-sound]').forEach(b => b.addEventListener('click', () => {
    S.sound = b.dataset.sound; S.soundT = performance.now() / 1000;
    sec.querySelectorAll('[data-sound]').forEach(x => x.setAttribute('aria-pressed', x === b));
    const v = $('#hearVerdict');
    v.textContent = S.sound === 'boat' ? 'Engine tone near 90 Hz with harmonics: boat. Inside the reserve at night, so it becomes a yellow alert.' : 'Whistles sweeping 7–12 kHz: dolphins. Logged for researchers.';
    v.className = 'verdict ' + (S.sound === 'boat' ? 'warn' : 'ok');
    try { actx = actx || new (window.AudioContext || window.webkitAudioContext)(); play(actx, S.sound); } catch (e) { }
  }));
  const alg = $('#algae');
  if (alg) { const upd = () => { const a = alg.value / 100; S.algae = a; const chl = 1.2 + a * 8, o2 = 6.6 - a * 3.4;
    $('#chlVal').textContent = chl.toFixed(1); $('#o2Val').textContent = o2.toFixed(1);
    const v = $('#probeVerdict'); const risk = chl > 5 && o2 < 4.8;
    v.textContent = risk ? 'Chlorophyll high and oxygen falling: red tide risk. Yellow alert, more samples every minute.' : a > .3 ? 'Chlorophyll rising. The pod samples more often.' : 'Water looks healthy.';
    v.className = 'verdict ' + (risk ? 'bad' : a > .3 ? 'warn' : 'ok'); };
    alg.addEventListener('input', upd); upd();
    setInterval(() => { const tv = $('#tVal'), sv = $('#sVal'); if (tv) tv.textContent = (27.4 + Math.sin(Date.now() / 3000) * .2).toFixed(1); if (sv) sv.textContent = (41.8 + Math.cos(Date.now() / 4000) * .1).toFixed(1); }, 1000); }
  sec.querySelectorAll('[data-move]').forEach(b => b.addEventListener('click', () => {
    const m = b.dataset.move; sec.querySelectorAll('[data-move]').forEach(x => x.setAttribute('aria-pressed', x === b));
    const v = $('#moveVerdict');
    if (m === 'rise') { S.storm = false; S.liftT = -.08; v.textContent = 'Heave thrusters push the pod up level to check the surface, then it sinks back to 6 m.'; v.className = 'verdict ok'; setTimeout(() => { S.liftT = 0; }, 3000); }
    else { S.storm = true; S.liftT = .1; v.textContent = 'Waves over 4 m: thrusters off, the pod rests on the seabed with the tether slack until the storm passes.'; v.className = 'verdict warn'; setTimeout(() => { S.storm = false; S.liftT = 0; }, 5000); }
  }));

  const sc = $('#sonarTrace'), sg = sc && sc.getContext('2d'); const depth = [];
  setInterval(() => { if (!sg || shown !== 5) return; const t = performance.now() / 1000, w = sc.width, h = sc.height;
    depth.push(.55 + .18 * Math.sin(t * .7) + .08 * Math.sin(t * 2.3) + (Math.random() - .5) * .03); if (depth.length > w / 2) depth.shift();
    sg.clearRect(0, 0, w, h); sg.beginPath(); depth.forEach((dv, k) => { const x = k * 2, y = dv * h; k ? sg.lineTo(x, y) : sg.moveTo(x, y); }); sg.lineTo(w, h); sg.lineTo(0, h); sg.closePath();
    sg.fillStyle = 'rgba(255,200,61,.25)'; sg.fill(); sg.strokeStyle = '#ffc83d'; sg.lineWidth = 2; sg.stroke();
    const dv = $('#depthVal'); if (dv) dv.textContent = (6 + depth[depth.length - 1] * 10).toFixed(1); }, 50);

  function animNum(el, to, dp) { if (!el) return; const from = parseFloat(el.textContent) || 0, t0 = performance.now(); const st = n => { const k = Math.min(1, (n - t0) / 600); el.textContent = (from + (to - from) * (1 - Math.pow(1 - k, 3))).toFixed(dp); if (k < 1) requestAnimationFrame(st); }; requestAnimationFrame(st); }

  function play(ctx, kind) {
    const now = ctx.currentTime, out = ctx.createGain(); out.gain.value = .0001; out.connect(ctx.destination);
    out.gain.exponentialRampToValueAtTime(.25, now + .1); out.gain.exponentialRampToValueAtTime(.0001, now + 2.2);
    if (kind === 'boat') {
      const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 900; lp.connect(out);
      [90, 180, 270, 450].forEach((f, k) => { const o = ctx.createOscillator(); o.type = k ? 'sine' : 'sawtooth'; o.frequency.value = f; const gg = ctx.createGain(); gg.gain.value = .5 / (k + 1); o.connect(gg).connect(lp); o.start(now); o.stop(now + 2.3); });
    } else {
      for (let k = 0; k < 4; k++) { const o = ctx.createOscillator(), gg = ctx.createGain(), s0 = now + k * .5; o.type = 'sine';
        o.frequency.setValueAtTime(7000 + k * 600, s0); o.frequency.exponentialRampToValueAtTime(11500 - k * 400, s0 + .25); o.frequency.exponentialRampToValueAtTime(8000, s0 + .42);
        gg.gain.setValueAtTime(.0001, s0); gg.gain.exponentialRampToValueAtTime(.35, s0 + .03); gg.gain.exponentialRampToValueAtTime(.0001, s0 + .44); o.connect(gg).connect(out); o.start(s0); o.stop(s0 + .45); }
    }
  }

  sec.classList.add('ready');
  size(); loop();
}

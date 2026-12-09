// Scroll-driven 3D tour of the TurtleNet pod: it comes apart chapter by chapter, each with a small simulation.
import * as THREE from 'three';
import { RoomEnvironment } from './vendor/RoomEnvironment.js';
import { buildTurtle } from './turtle3d.js?v=20261209c';

const sec = document.querySelector('.explore');
const canvas = document.getElementById('ex3d');
if (sec && canvas) init();

function init() {
  const cards = [...sec.querySelectorAll('.ex-card')];
  const dots = [...sec.querySelectorAll('.ex-dots li')];
  const N = cards.length;

  // chapters: camera (azimuth, elevation, distance, target) and how far each part moves out
  const CH = [
    { cam: [32, 16, 6.0, .1, 0, 0], ex: {} },
    { cam: [50, 32, 6.6, 0, .4, 0], ex: { shell: 1.25, core: .7 } },
    { cam: [24, 12, 4.6, 1.2, 0, 0], ex: { shell: .35, core: .15, head: .45, nose: .6 } },
    { cam: [70, 38, 5.2, .3, .4, 0], ex: { shell: .5, core: .15 } },
    { cam: [36, -16, 6.0, 0, -.6, 0], ex: { probes: 1, skid: .9, sonar: .5, flFL: .3, flFR: .3 } },
    { cam: [96, -2, 7.0, -.3, -1.0, 0], ex: { sonar: .7, skid: .6 } },
    { cam: [148, 16, 6.0, -.6, 0, 0], ex: { thrL: 1, thrR: 1, tether: .5, flBL: .5, flBR: .5 } },
    { cam: [392, 20, 6.2, .1, 0, 0], ex: {} },
  ];

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
  const scene = new THREE.Scene();
  scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), .04).texture;
  scene.environmentIntensity = .55;
  const cam = new THREE.PerspectiveCamera(32, 1, .1, 60);
  const key = new THREE.DirectionalLight(0xffffff, 2.2); key.position.set(3, 5, 2); scene.add(key);
  const rimL = new THREE.DirectionalLight(0x8fe9ff, 1.2); rimL.position.set(-4, 2, -3); scene.add(rimL);
  scene.add(new THREE.HemisphereLight(0xcff6ff, 0x0a3a66, .7));

  const T = buildTurtle(); const pod = new THREE.Group(); pod.add(T.root); scene.add(pod);
  const P = T.parts;

  // ---- effects
  const beam = P.nose.userData.beam, cone = P.sonar.userData.cone, tip = P.shell.userData.tip;
  const slick = new THREE.Mesh(new THREE.CircleGeometry(.55, 48), new THREE.MeshPhysicalMaterial({ color: 0x1a1208, roughness: .05, metalness: .3, iridescence: 1, iridescenceIOR: 1.45, transparent: true, opacity: 0 }));
  slick.rotation.x = -Math.PI / 2; slick.position.set(2.35, -.12, 0); scene.add(slick);
  const rings = [];
  for (let i = 0; i < 4; i++) { const m = new THREE.Mesh(new THREE.TorusGeometry(1, .012, 8, 64), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthWrite: false })); scene.add(m); rings.push(m); }
  const bubbles = new THREE.Group(); scene.add(bubbles);
  const bMat = new THREE.MeshPhysicalMaterial({ color: 0xffffff, transmission: .9, roughness: .05, transparent: true, opacity: .35 });
  for (let i = 0; i < 40; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(.012 + Math.random() * .03, 10, 8), bMat); b.position.set((Math.random() - .5) * 8, (Math.random() - .5) * 5, (Math.random() - .5) * 6); b.userData.v = .1 + Math.random() * .25; bubbles.add(b); }

  // ---- state from the simulations
  const S = { oil: false, sound: null, soundT: 0, algae: 0, rise: 0, riseT: 0, storm: false };

  // ---- layout
  let W = 1, H = 1, mobile = false;
  function size() {
    W = canvas.clientWidth; H = canvas.clientHeight; mobile = W < 860;
    renderer.setSize(W, H, false); cam.aspect = W / H;
    // move the turtle to the right of the text on desktop, up above the card on phones
    if (mobile) cam.setViewOffset(W, H, 0, H * .2, W, H); else cam.setViewOffset(W * 1.36, H, W * .02, 0, W, H);
    cam.updateProjectionMatrix();
  }
  addEventListener('resize', size); size();

  // ---- scroll progress
  let prog = 0, shown = -1;
  function readScroll() {
    const r = sec.getBoundingClientRect(), total = r.height - innerHeight;
    prog = Math.min(1, Math.max(0, -r.top / Math.max(1, total)));
  }
  addEventListener('scroll', readScroll, { passive: true }); readScroll();
  dots.forEach((d, i) => d.addEventListener('click', () => { const r = sec.getBoundingClientRect(); scrollTo({ top: scrollY + r.top + (i / (N - 1)) * (r.height - innerHeight) + 2, behavior: 'smooth' }); }));

  const lerp = (a, b, t) => a + (b - a) * t, ss = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  const cur = { cam: CH[0].cam.slice() };
  const exNow = {};
  Object.keys(P).forEach(k => exNow[k] = 0);
  const clock = new THREE.Clock();
  let visible = true;
  new IntersectionObserver(e => { visible = e[0].isIntersecting; }).observe(sec);

  function frame() {
    requestAnimationFrame(frame);
    if (!visible) return;
    const dt = Math.min(.05, clock.getDelta()), t = clock.elapsedTime;
    const s = prog * (N - 1), i = Math.min(N - 2, Math.floor(s)), f = s - i, w = ss(.5, 1, f);
    const A = CH[i], B = CH[i + 1];
    const active = Math.min(N - 1, Math.round(s - .15 + .15));
    const ch = f > .75 ? i + 1 : i;
    if (ch !== shown) { shown = ch; cards.forEach((c, k) => c.classList.toggle('on', k === ch)); dots.forEach((d, k) => { d.classList.toggle('on', k === ch); d.classList.toggle('past', k < ch); }); }
    // camera
    const tc = A.cam.map((v, k) => lerp(v, B.cam[k], w));
    cur.cam = cur.cam.map((v, k) => lerp(v, tc[k], 1 - Math.pow(.0015, dt)));
    const [az, el, d, tx, ty, tz] = cur.cam, a = az * Math.PI / 180, b = el * Math.PI / 180;
    const dd = d * (mobile ? Math.max(1, .88 / cam.aspect) : 1);
    cam.position.set(tx + Math.cos(a) * Math.cos(b) * dd, ty + Math.sin(b) * dd, tz + Math.sin(a) * Math.cos(b) * dd);
    cam.lookAt(tx, ty, tz);
    // explode
    Object.keys(P).forEach(k => {
      const target = lerp(A.ex[k] || 0, B.ex[k] || 0, w);
      exNow[k] = lerp(exNow[k], target, 1 - Math.pow(.002, dt));
      const p = P[k]; p.position.copy(p.userData.home).addScaledVector(p.userData.dir, exNow[k] * .6);
    });
    // idle life: bob, flippers, props, antenna blink
    S.rise = lerp(S.rise, S.riseT, 1 - Math.pow(.25, dt));
    pod.position.y = Math.sin(t * 1.1) * .04 + S.rise;
    pod.rotation.z = Math.sin(t * .9) * .02;
    const flap = S.storm ? .05 : .22;
    ['flFL', 'flFR'].forEach((k, j) => P[k].rotation.x = Math.sin(t * 1.6) * flap * (j ? -1 : 1));
    ['flBL', 'flBR'].forEach((k, j) => P[k].rotation.y = Math.sin(t * 1.6 + 1) * flap * .6 * (j ? -1 : 1));
    const spin = S.storm ? .5 : (Math.abs(S.riseT) > .01 || ch === 6 ? 28 : 7);
    T.root.userData.props.forEach(p => p.rotation.x += spin * dt);
    tip.material.emissiveIntensity = 1.2 + Math.max(0, Math.sin(t * 3)) * 2.5;
    // oil chapter: UV beam + slick
    const oilOn = ch === 2 ? 1 : 0;
    beam.material.opacity = lerp(beam.material.opacity, oilOn * ((S.oil ? .3 : .16) + .06 * Math.sin(t * 6)), .1);
    beam.material.color.lerp(new THREE.Color(S.oil ? 0xff9a2e : 0x9b6dff), .1);
    slick.material.opacity = 0;
    // hearing chapter: sound rings travel towards the hydrophones
    const hp = new THREE.Vector3(.56, .62, 0).add(pod.position);
    rings.forEach((r, k) => {
      if (!S.sound || ch !== 3) { r.material.opacity = lerp(r.material.opacity, 0, .15); return; }
      const ph = ((t - S.soundT) * .6 + k / rings.length) % 1;
      const src = S.sound === 'boat' ? new THREE.Vector3(-1.6, .9, 1.8) : new THREE.Vector3(1.8, .9, -1.6);
      r.position.copy(src).lerp(hp, .15); r.lookAt(hp);
      r.scale.setScalar(.15 + ph * 2.4); r.material.opacity = (1 - ph) * .8;
      r.material.color.set(S.sound === 'boat' ? 0xffc83d : 0xffffff);
    });
    // sonar chapter: pulse
    cone.material.opacity = lerp(cone.material.opacity, ch === 5 ? .06 + .1 * Math.max(0, Math.sin(t * 4)) : 0, .12);
    // bubbles drift up
    bubbles.children.forEach(bb => { bb.position.y += bb.userData.v * dt; if (bb.position.y > 2.6) bb.position.y = -2.6; });
    renderer.render(scene, cam);
    if (ch === 5) drawSonar(t);
  }

  // ---- simulations wired to the cards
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
    S.sound = b.dataset.sound; S.soundT = clock.elapsedTime;
    sec.querySelectorAll('[data-sound]').forEach(x => x.setAttribute('aria-pressed', x === b));
    const v = $('#hearVerdict');
    v.textContent = S.sound === 'boat' ? 'Engine tone near 90 Hz with harmonics: boat. Inside the reserve at night, so it becomes a yellow alert.' : 'Whistles sweeping 7–12 kHz: dolphins. Logged for researchers.';
    v.className = 'verdict ' + (S.sound === 'boat' ? 'warn' : 'ok');
    try { actx = actx || new (window.AudioContext || window.webkitAudioContext)(); play(actx, S.sound); } catch (e) { }
  }));
  const alg = $('#algae');
  if (alg) { const upd = () => { const a = alg.value / 100; const chl = 1.2 + a * 8, o2 = 6.6 - a * 3.4;
    $('#chlVal').textContent = chl.toFixed(1); $('#o2Val').textContent = o2.toFixed(1);
    const v = $('#probeVerdict'); const risk = chl > 5 && o2 < 4.8;
    v.textContent = risk ? 'Chlorophyll high and oxygen falling: red tide risk. Yellow alert, more samples every minute.' : a > .3 ? 'Chlorophyll rising. The pod samples more often.' : 'Water looks healthy.';
    v.className = 'verdict ' + (risk ? 'bad' : a > .3 ? 'warn' : 'ok'); };
    alg.addEventListener('input', upd); upd();
    setInterval(() => { const tv = $('#tVal'), sv = $('#sVal'); if (tv) tv.textContent = (27.4 + Math.sin(Date.now() / 3000) * .2).toFixed(1); if (sv) sv.textContent = (41.8 + Math.cos(Date.now() / 4000) * .1).toFixed(1); }, 1000); }
  sec.querySelectorAll('[data-move]').forEach(b => b.addEventListener('click', () => {
    const m = b.dataset.move; sec.querySelectorAll('[data-move]').forEach(x => x.setAttribute('aria-pressed', x === b));
    const v = $('#moveVerdict');
    if (m === 'rise') { S.storm = false; S.riseT = .7; v.textContent = 'Heave thrusters push the pod up level to check the surface, then it sinks back to 6 m.'; v.className = 'verdict ok'; setTimeout(() => { S.riseT = 0; }, 3200); }
    else { S.storm = true; S.riseT = -.55; v.textContent = 'Waves over 4 m: thrusters off, the pod rests on the seabed with the tether slack until the storm passes.'; v.className = 'verdict warn'; setTimeout(() => { S.storm = false; S.riseT = 0; }, 5000); }
  }));

  // sonar trace
  const sc = $('#sonarTrace'), sg = sc && sc.getContext('2d'); let sx = 0; const depth = [];
  function drawSonar(t) {
    if (!sg) return; const w = sc.width, h = sc.height;
    depth.push(.55 + .18 * Math.sin(t * .7) + .08 * Math.sin(t * 2.3) + (Math.random() - .5) * .03); if (depth.length > w / 2) depth.shift();
    sg.clearRect(0, 0, w, h); sg.beginPath(); depth.forEach((dv, k) => { const x = k * 2, y = dv * h; k ? sg.lineTo(x, y) : sg.moveTo(x, y); }); sg.lineTo(w, h); sg.lineTo(0, h); sg.closePath();
    sg.fillStyle = 'rgba(255,200,61,.25)'; sg.fill(); sg.strokeStyle = '#ffc83d'; sg.lineWidth = 2; sg.stroke();
    const dl = depth[depth.length - 1]; const dv = $('#depthVal'); if (dv) dv.textContent = (6 + dl * 10).toFixed(1);
  }

  function animNum(el, to, dp) { if (!el) return; const from = parseFloat(el.textContent) || 0, t0 = performance.now(); const st = n => { const k = Math.min(1, (n - t0) / 600); el.textContent = (from + (to - from) * (1 - Math.pow(1 - k, 3))).toFixed(dp); if (k < 1) requestAnimationFrame(st); }; requestAnimationFrame(st); }

  function play(ctx, kind) {
    const now = ctx.currentTime, out = ctx.createGain(); out.gain.value = .0001; out.connect(ctx.destination);
    out.gain.exponentialRampToValueAtTime(.25, now + .1); out.gain.exponentialRampToValueAtTime(.0001, now + 2.2);
    if (kind === 'boat') {
      const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 900; lp.connect(out);
      [90, 180, 270, 450].forEach((f, k) => { const o = ctx.createOscillator(); o.type = k ? 'sine' : 'sawtooth'; o.frequency.value = f; const g = ctx.createGain(); g.gain.value = .5 / (k + 1); o.connect(g).connect(lp); o.start(now); o.stop(now + 2.3); });
      const lfo = ctx.createOscillator(), lg = ctx.createGain(); lfo.frequency.value = 6; lg.gain.value = 150; lfo.connect(lg).connect(lp.frequency); lfo.start(now); lfo.stop(now + 2.3);
    } else {
      for (let k = 0; k < 4; k++) { const o = ctx.createOscillator(), g = ctx.createGain(), s0 = now + k * .5; o.type = 'sine';
        o.frequency.setValueAtTime(7000 + k * 600, s0); o.frequency.exponentialRampToValueAtTime(11500 - k * 400, s0 + .25); o.frequency.exponentialRampToValueAtTime(8000, s0 + .42);
        g.gain.setValueAtTime(.0001, s0); g.gain.exponentialRampToValueAtTime(.35, s0 + .03); g.gain.exponentialRampToValueAtTime(.0001, s0 + .44); o.connect(g).connect(out); o.start(s0); o.stop(s0 + .45); }
    }
  }

  sec.classList.add('ready');
  frame();
}

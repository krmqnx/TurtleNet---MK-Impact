// Hero: a slowly scrolling spectrogram of the sea. Low orange lines = boat engine, teal sweeps = dolphin whistles.
(function () {
  const c = document.getElementById('sea'); if (!c) return;
  const g = c.getContext('2d'); let W, H, t = 0;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function size() { const r = devicePixelRatio || 1; W = c.clientWidth; H = c.clientHeight; c.width = W * r; c.height = H * r; g.setTransform(r, 0, 0, r, 0, 0); }
  // frequency (log) -> y
  const fy = f => H - 14 - (Math.log10(f) - 1.6) / (Math.log10(24000) - 1.6) * (H - 30);
  const whistles = []; for (let i = 0; i < 9; i++) whistles.push({ x0: 140 + i * 260 + Math.random() * 120, len: 70 + Math.random() * 90, f0: 7000 + Math.random() * 3000, df: 2000 + Math.random() * 3000, dir: Math.random() < .5 ? 1 : -1 });
  function frame() {
    g.clearRect(0, 0, W, H);
    // noise floor
    for (let i = 0; i < 260; i++) { const x = Math.random() * W, y = H * .35 + Math.random() * H * .65; g.fillStyle = `rgba(255,255,255,${Math.random() * .08})`; g.fillRect(x, y, 2, 2); }
    // engine: harmonics of a ~90 Hz tone, fading in and out as a boat passes
    const pass = .5 + .5 * Math.sin(t / 380);
    [90, 180, 270, 360, 540, 720].forEach((f, k) => {
      const y = fy(f); const grd = g.createLinearGradient(0, 0, W, 0);
      grd.addColorStop(0, 'rgba(255,201,74,0)'); grd.addColorStop(.25 + .3 * pass, `rgba(255,201,74,${(.75 - k * .1) * (.35 + .65 * pass)})`); grd.addColorStop(1, 'rgba(255,201,74,0)');
      g.strokeStyle = grd; g.lineWidth = k ? 2 : 3; g.beginPath(); for (let x = 0; x <= W; x += 8) { const yy = y + Math.sin((x + t * 2) / 60 + k) * 1.5; x ? g.lineTo(x, yy) : g.moveTo(x, yy); } g.stroke();
    });
    // whistles scroll left
    whistles.forEach(w => {
      let x = ((w.x0 - t * 0.9) % (W + 400) + W + 400) % (W + 400) - 200;
      g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = 2.4; g.lineCap = 'round'; g.beginPath();
      for (let i = 0; i <= w.len; i += 3) { const p = i / w.len; const f = w.f0 + w.dir * w.df * Math.sin(p * Math.PI * .9) + 600 * Math.sin(p * 9); const y = fy(f); i ? g.lineTo(x + i, y) : g.moveTo(x + i, y); }
      g.stroke();
    });
    // fade top into page
    const fade = g.createLinearGradient(0, 0, 0, H * .3); fade.addColorStop(0, 'rgba(11,125,176,0)'); fade.addColorStop(1, 'rgba(11,125,176,0)'); g.fillStyle = fade; g.fillRect(0, 0, W, H * .3);
    t += 1; if (!still) requestAnimationFrame(frame);
  }
  size(); addEventListener('resize', size); frame();
})();

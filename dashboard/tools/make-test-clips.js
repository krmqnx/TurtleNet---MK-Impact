// Generates SYNTHETIC test clips (not real recordings) for the Sound Lab.
const fs = require('fs'), path = require('path');
const sr = 48000, T = 5, n = sr * T, rnd = () => Math.random() * 2 - 1;
const out = path.join(__dirname, '..', 'samples');
function wav(name, x) { const b = Buffer.alloc(44 + n * 2); b.write('RIFF', 0); b.writeUInt32LE(36 + n * 2, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22); b.writeUInt32LE(sr, 24); b.writeUInt32LE(sr * 2, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(n * 2, 40);
  let mx = 0; for (const v of x) mx = Math.max(mx, Math.abs(v)); for (let i = 0; i < n; i++) b.writeInt16LE(Math.round(x[i] / mx * 0.8 * 32767), 44 + i * 2); fs.writeFileSync(path.join(out, name), b); }
const sea = (a) => { const o = new Float32Array(n); let lp = 0; for (let i = 0; i < n; i++) { lp = lp * 0.995 + 0.005 * rnd(); o[i] = a * (lp * 8 + 0.15 * rnd()); } for (let k = 0; k < 300; k++) { const i = Math.floor(Math.random() * (n - 60)); for (let j = 0; j < 40; j++) o[i + j] += a * 2 * rnd() * Math.exp(-j / 6); } return o; };
const engine = (f0, a) => { const o = new Float32Array(n); let lp = 0; for (let i = 0; i < n; i++) { const t = i / sr; let v = 0; for (let h = 1; h <= 8; h++) v += Math.sin(2 * Math.PI * f0 * h * t + h) / h; lp = lp * 0.97 + 0.03 * rnd(); o[i] = a * (0.6 * v + 3 * lp) * (1 + 0.25 * Math.sin(2 * Math.PI * (f0 / 12) * t)); } return o; };
const whistles = (a) => { const o = new Float32Array(n); let ph = 0; const ws = [[0.2, 0.9, 6500, 14000], [1.6, 2.3, 12000, 7000], [2.9, 3.8, 8000, 16000], [4.1, 4.7, 9000, 9500]]; for (let i = 0; i < n; i++) { const t = i / sr; let v = 0; for (const [s, e, f0, f1] of ws) if (t >= s && t < e) { const u = (t - s) / (e - s); const f = f0 + (f1 - f0) * u + 800 * Math.sin(2 * Math.PI * 3 * u); ph += 2 * Math.PI * f / sr; v = Math.sin(ph) * Math.sin(Math.PI * u) + 0.3 * Math.sin(2 * ph) * Math.sin(Math.PI * u); } o[i] = a * v; } return o; };
const mix = (...xs) => { const o = new Float32Array(n); for (const x of xs) for (let i = 0; i < n; i++) o[i] += x[i]; return o; };
fs.mkdirSync(out, { recursive: true });
wav('synthetic-boat-engine.wav', mix(engine(110, 0.35), sea(0.05)));
wav('synthetic-dolphin-whistles.wav', mix(whistles(0.25), sea(0.04)));
wav('synthetic-boat-near-dolphins.wav', mix(engine(150, 0.3), whistles(0.3), sea(0.04)));
wav('synthetic-ambient-sea.wav', sea(0.08));
console.log('done');

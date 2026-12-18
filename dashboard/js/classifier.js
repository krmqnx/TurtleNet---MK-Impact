// TurtleNet Sound Lab classifier: boat engine vs dolphin whistle vs ambient.
// Pure JS, no libraries. Works in the browser and in Node (for tests).
(function (root) {
  function fft(re, im) { // in-place radix-2
    const n = re.length;
    for (let i = 1, j = 0; i < n; i++) { let bit = n >> 1; for (; j & bit; bit >>= 1) j ^= bit; j ^= bit; if (i < j) { [re[i], re[j]] = [re[j], re[i]]; [im[i], im[j]] = [im[j], im[i]]; } }
    for (let len = 2; len <= n; len <<= 1) {
      const ang = -2 * Math.PI / len, wr = Math.cos(ang), wi = Math.sin(ang);
      for (let i = 0; i < n; i += len) { let cr = 1, ci = 0;
        for (let k = 0; k < len / 2; k++) { const a = i + k, b = a + len / 2;
          const tr = re[b] * cr - im[b] * ci, ti = re[b] * ci + im[b] * cr;
          re[b] = re[a] - tr; im[b] = im[a] - ti; re[a] += tr; im[a] += ti;
          const ncr = cr * wr - ci * wi; ci = cr * wi + ci * wr; cr = ncr; } } }
  }
  function stft(x, sr, N = 2048, hop = 1024, maxFrames = 400) {
    const win = new Float32Array(N); for (let i = 0; i < N; i++) win[i] = 0.5 - 0.5 * Math.cos(2 * Math.PI * i / (N - 1));
    let step = hop; const total = Math.floor((x.length - N) / hop) + 1; if (total > maxFrames) step = Math.floor((x.length - N) / maxFrames);
    const frames = []; const re = new Float64Array(N), im = new Float64Array(N);
    for (let s = 0; s + N <= x.length; s += step) {
      for (let i = 0; i < N; i++) { re[i] = x[s + i] * win[i]; im[i] = 0; }
      fft(re, im); const mag = new Float32Array(N / 2);
      for (let k = 0; k < N / 2; k++) mag[k] = Math.hypot(re[k], im[k]);
      frames.push(mag);
    }
    return { frames, binHz: sr / N, N };
  }
  const median = a => { const b = Array.from(a).sort((p, q) => p - q); return b.length ? b[b.length >> 1] : 0; };
  function band(mag, binHz, f0, f1) { const k0 = Math.max(1, Math.floor(f0 / binHz)), k1 = Math.min(mag.length - 1, Math.ceil(f1 / binHz)); return [k0, k1]; }
  function analyse(x, sr) {
    const { frames, binHz } = stft(x, sr);
    const nyq = sr / 2, hiTop = Math.min(20000, nyq - 200);
    const canHearWhistle = hiTop > 7000;
    let eLow = 0, eMid = 0, eHigh = 0, eTot = 0, whistleFrames = 0, engineFrames = 0, quietFrames = 0;
    const peaksHi = [], lowPeakFreqs = [];
    const rmsAll = Math.sqrt(x.reduce((s, v) => s + v * v, 0) / x.length);
    for (const m of frames) {
      const [l0, l1] = band(m, binHz, 50, 1000), [m0, m1] = band(m, binHz, 1000, 4500), [h0, h1] = band(m, binHz, 5000, hiTop);
      let a = 0, b = 0, c = 0, t = 0;
      for (let k = 1; k < m.length; k++) { const p = m[k] * m[k]; t += p; if (k >= l0 && k <= l1) a += p; else if (k >= m0 && k <= m1) b += p; else if (k >= h0 && k <= h1) c += p; }
      eLow += a; eMid += b; eHigh += c; eTot += t;
      if (t < 1e-9) { quietFrames++; continue; }
      // whistle: strong narrow peak in 5-20 kHz well above the band median
      if (canHearWhistle) { let pk = 0, pkK = h0; const hb = m.subarray(h0, h1 + 1); for (let k = h0; k <= h1; k++) if (m[k] > pk) { pk = m[k]; pkK = k; }
        const med = median(hb) + 1e-12; const prom = pk / med; const hiShare = c / t;
        if (prom > 12 && hiShare > 0.08) { whistleFrames++; peaksHi.push(pkK * binHz); } }
      // engine: most energy below 1 kHz, with tonal lines (prop blade rate / harmonics)
      const lb = m.subarray(l0, l1 + 1); let lp = 0, lk = l0; for (let k = l0; k <= l1; k++) if (m[k] > lp) { lp = m[k]; lk = k; }
      const lprom = lp / (median(lb) + 1e-12);
      if (a / t > 0.55 && lprom > 4) { engineFrames++; lowPeakFreqs.push(lk * binHz); }
    }
    // Small-boat features (added 16 Dec 2026): a fast outboard close to the sensor is a steady broadband
    // hiss in 1-4.5 kHz, not engine tones. Snapping shrimp and clicks are impulsive; a boat is continuous.
    let mu = 0; for (let i = 0; i < x.length; i++) mu += x[i]; mu /= (x.length || 1);
    let m2 = 0, m4 = 0; for (let i = 0; i < x.length; i++) { const d = x[i] - mu, d2 = d * d; m2 += d2; m4 += d2 * d2; }
    m2 /= (x.length || 1); m4 /= (x.length || 1); const kurtosis = m2 > 0 ? m4 / (m2 * m2) : 0;
    let flatSum = 0, cenSum = 0, nf = 0; const env = [];
    for (const m of frames) { const [k0, k1] = band(m, binHz, 100, 4000); let lg = 0, ar = 0, cw = 0;
      for (let k = k0; k <= k1; k++) { const p = m[k] * m[k] + 1e-20; lg += Math.log(p); ar += p; cw += p * k * binHz; }
      const N = k1 - k0 + 1; if (N < 4) continue; flatSum += Math.exp(lg / N) / (ar / N); cenSum += cw / ar; env.push(ar); nf++; }
    const em = env.reduce((a, b) => a + b, 0) / (env.length || 1);
    const envCV = env.length ? Math.sqrt(env.reduce((a, b) => a + (b - em) ** 2, 0) / env.length) / (em || 1) : 0;
    const flatness = nf ? flatSum / nf : 0, centroid = nf ? cenSum / nf : 0;
    // Click trains (added 18 Dec 2026, third real test): dolphins often echolocate with fast, regular clicks
    // instead of whistling. High-pass the signal, find 0.5 ms bursts far above the median, and measure how
    // regular the gaps are. Snapping shrimp and rain are also impulsive but their gaps are random.
    let clickPeak = 0, clickReg = 0, clickRate = 0;
    if (sr >= 20000) { const w = Math.round(sr * 0.0005), e = [];
      for (let i = 2; i + w <= x.length; i += w) { let s = 0; for (let j = i; j < i + w; j++) { const d = x[j] - 2 * x[j - 1] + x[j - 2]; s += d * d; } e.push(s); }
      if (e.length > 20) { const srt = Float64Array.from(e).sort(), med = srt[srt.length >> 1] + 1e-20; clickPeak = srt[Math.floor(srt.length * 0.99)] / med;
        const ev = []; let last = -1e9; for (let i = 0; i < e.length; i++) if (e[i] > 20 * med && i - last > 2) { ev.push(i); last = i; }
        clickRate = ev.length / (x.length / sr); let reg = 0;
        for (let i = 2; i < ev.length; i++) { const a = ev[i] - ev[i - 1], b = ev[i - 1] - ev[i - 2]; if (Math.abs(a - b) < 0.2 * b) reg++; }
        clickReg = ev.length > 3 ? reg / (ev.length - 2) : 0; } }
    const n = Math.max(1, frames.length - quietFrames);
    const f = { frames: frames.length, lowShare: eLow / (eTot || 1), midShare: eMid / (eTot || 1), highShare: eHigh / (eTot || 1),
      whistleRate: whistleFrames / n, engineRate: engineFrames / n, rms: rmsAll, sr, canHearWhistle,
      whistleFreq: peaksHi.length ? median(peaksHi) : null, engineFreq: lowPeakFreqs.length ? median(lowPeakFreqs) : null,
      kurtosis, envCV, flatness, centroid, clickPeak, clickReg, clickRate };
    return { features: f, spec: { frames, binHz } };
  }
  const T = (en, ar) => (typeof window !== 'undefined' && window.t ? window.t(en, ar) : en);
  function decide(f) {
    const sig = (z) => 1 / (1 + Math.exp(-z));
    const pDolphin = f.canHearWhistle ? sig((f.whistleRate - 0.12) * 18) : 0;
    const pBoat = sig((f.engineRate - 0.35) * 10) * sig((f.lowShare - 0.45) * 12);
    // Regular click train: strong bursts (99th percentile > 40x median) with > 30% evenly spaced gaps.
    const clickTrain = (f.clickPeak || 0) > 40 && (f.clickReg || 0) > 0.3;
    // Small-boat rule: continuous (kurtosis < 4.5), steady (envelope CV < 0.45), broadband (flatness > 0.3)
    // with its energy centred in 1.4-2.6 kHz. Sound alone cannot confirm a vessel (EAD, 15 Dec 2026),
    // so this path never claims more than 70% confidence and always asks for a human check.
    const smallBoat = f.kurtosis > 0 && f.kurtosis < 4.5 && f.envCV < 0.45 && f.flatness > 0.3 && f.centroid > 1400 && f.centroid < 2600;
    let label, conf, why, kind = null;
    if (f.rms < 0.002) { label = 'ambient'; conf = 0.9; why = T('Very low sound level: nothing above background.', 'مستوى صوت منخفض جداً: لا شيء فوق ضجيج الخلفية.'); }
    else if (pBoat > 0.5 && pDolphin > 0.5) { label = 'boat+dolphin'; conf = Math.min(pBoat, pDolphin); why = T(`Engine tones near ${Math.round(f.engineFreq)} Hz AND whistles near ${(f.whistleFreq / 1000).toFixed(1)} kHz in the same clip: a vessel close to dolphins.`, `نغمات محرك قرب ${Math.round(f.engineFreq)} هرتز وصفير قرب ${(f.whistleFreq / 1000).toFixed(1)} كيلوهرتز في المقطع نفسه: سفينة قريبة من الدلافين.`); }
    else if (clickTrain && pDolphin <= 0.5 && pBoat <= 0.5) { label = 'dolphin'; kind = 'clicks'; conf = 0.7; why = T(`Regular train of sharp clicks (${Math.round(f.clickRate)} per second, ${Math.round(f.clickReg * 100)}% evenly spaced): likely dolphin echolocation. Clicks alone are less certain than whistles; a ranger should listen.`, `سلسلة منتظمة من النقرات الحادة (${Math.round(f.clickRate)} في الثانية، ${Math.round(f.clickReg * 100)}% منها بفواصل متساوية): غالباً تحديد موقع بالصدى عند الدلافين. النقرات وحدها أقل يقيناً من الصفير؛ يجب أن يستمع حارس.`); }
    else if (pDolphin > 0.5 && pDolphin >= pBoat) { label = 'dolphin'; conf = pDolphin; why = T(`Narrow tonal whistles around ${(f.whistleFreq / 1000).toFixed(1)} kHz in ${Math.round(f.whistleRate * 100)}% of the clip (dolphin band 5–20 kHz).`, `صفير نغمي ضيق حول ${(f.whistleFreq / 1000).toFixed(1)} كيلوهرتز في ${Math.round(f.whistleRate * 100)}% من المقطع (نطاق الدلافين 5–20 كيلوهرتز).`); }
    else if (pBoat > 0.5) { label = 'boat'; conf = pBoat; why = T(`${Math.round(f.lowShare * 100)}% of the energy is below 1 kHz with steady tonal lines near ${Math.round(f.engineFreq)} Hz (engine / propeller band).`, `${Math.round(f.lowShare * 100)}% من الطاقة تحت 1 كيلوهرتز مع خطوط نغمية ثابتة قرب ${Math.round(f.engineFreq)} هرتز (نطاق المحرك / المروحة).`); }
    else if (smallBoat && pDolphin <= 0.5) { label = 'boat'; kind = 'smallboat'; conf = 0.7; why = T(`Steady broadband hiss centred near ${(f.centroid / 1000).toFixed(1)} kHz with no clicks or whistles: possibly a small fast boat close to the sensor. Sound alone cannot confirm it; check AIS and a second pod.`, `هسيس ثابت واسع النطاق حول ${(f.centroid / 1000).toFixed(1)} كيلوهرتز بلا نقرات ولا صفير: ربما قارب صغير سريع قريب من الحسّاس. الصوت وحده لا يؤكد ذلك؛ يجب التحقق من AIS ومن سلحفاة ثانية.`); }
    else { label = 'ambient'; conf = 1 - Math.max(pBoat, pDolphin); why = T('Broadband noise with no steady engine tones and no whistles (waves, snapping shrimp, rain).', 'ضجيج واسع النطاق بلا نغمات محرك ثابتة ولا صفير (أمواج، روبيان طقّاق، مطر).'); }
    if (!f.canHearWhistle) why += T(" Note: this recording's sample rate is too low to hear dolphin whistles.", ' ملاحظة: معدل العيّنات في هذا التسجيل منخفض جداً لسماع صفير الدلافين.');
    return { label, kind, confidence: Math.max(0.5, Math.min(kind ? 0.7 : 0.99, conf)), why, pBoat, pDolphin };
  }
  function classify(x, sr) { const a = analyse(x, sr); return { ...decide(a.features), features: a.features, spec: a.spec }; }
  const api = { classify, analyse, decide, stft };
  if (typeof module !== 'undefined') module.exports = api; else root.TNClassifier = api;
})(this);

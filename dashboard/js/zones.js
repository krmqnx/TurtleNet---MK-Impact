// Water & zones: environmental monitoring for each turtle's sector (not only alerts).
// History before page load is simulated; the latest point is always the live simulated reading.
(function () {
  const S = window.TNSim, $ = s => document.querySelector(s), H = 3600e3;
  const esc = v => String(v).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  // normal band [lo, hi] and alert band [blo, bhi]; Arabian Gulf, December
  const P = [
    { k: 'temp', s: t('Temp.', 'الحرارة'), n: t('Water temperature', 'حرارة الماء'), u: '°C', d: 1, lo: 22, hi: 26, blo: 19, bhi: 30, amp: .5 },
    { k: 'sal', n: t('Salinity', 'الملوحة'), u: 'PSU', d: 1, lo: 40, hi: 43, blo: 37, bhi: 46, amp: .05 },
    { k: 'do', s: t('Oxygen', 'الأكسجين'), n: t('Dissolved oxygen', 'الأكسجين المذاب'), u: t('mg/L', 'ملغ/لتر'), d: 1, lo: 5, hi: 7.5, blo: 3.5, bhi: 9, amp: .5 },
    { k: 'ph', n: 'pH', u: '', d: 2, lo: 8, hi: 8.25, blo: 7.8, bhi: 8.4, amp: .03 },
    { k: 'chl', s: t('Chlorophyll', 'الكلوروفيل'), n: t('Chlorophyll (red-tide risk)', 'الكلوروفيل (خطر المد الأحمر)'), u: t('µg/L', 'ميكروغرام/لتر'), d: 1, lo: .5, hi: 2, blo: 0, bhi: 5, amp: .1 },
    { k: 'turb', n: t('Turbidity', 'العكارة'), u: 'NTU', d: 1, lo: 0, hi: 5, blo: 0, bhi: 10, amp: .3 },
    { k: 'uv', s: t('Oil (UV)', 'الزيت (UV)'), n: t('Oil check (UV + refraction)', 'فحص الزيت (UV + الانكسار)'), u: t('UV', 'UV'), d: 0, lo: 0, hi: 8, blo: 0, bhi: 20, amp: .5 },
    { k: 'db', s: t('Noise', 'الضجيج'), n: t('Underwater noise', 'الضجيج تحت الماء'), u: 'dB', d: 0, lo: 90, hi: 112, blo: 80, bhi: 120, amp: 4 },
  ];
  const DIR = { 1: t('East', 'الشرق'), 2: t('North', 'الشمال'), 3: t('West', 'الغرب'), 4: t('South', 'الجنوب') };
  const HAB = { A1: t('Seagrass meadow', 'مرج أعشاب بحرية'), A2: t('Seagrass + sand', 'أعشاب بحرية + رمل'), A3: t('Seagrass meadow (dugong feeding)', 'مرج أعشاب بحرية (مرعى أبقار البحر)'), A4: t('Sand flats', 'مسطحات رملية'), B1: t('Hard coral patch', 'رقعة مرجان صلب'), B2: t('Coral + seagrass', 'مرجان + أعشاب بحرية'), B3: t('Sand + rubble', 'رمل + حصى'), B4: t('Seagrass meadow', 'مرج أعشاب بحرية') };
  const val = (p, k) => k === 'db' ? (p.db || 100) : p[k];
  const fmt = (v, d) => (+v).toFixed(d);

  // ---------- simulated history: 7 days hourly, last point = live ----------
  const hist = {};
  S.pods.forEach((p, pi) => {
    let s = 11 + pi * 97; const r = () => (s = (s * 16807) % 2147483647) / 2147483647 - .5;
    hist[p.id] = {}; P.forEach(q => {
      const base = val(p, q.k), out = []; let w = 0;
      for (let i = 0; i < 168; i++) {
        const hr = new Date(Date.now() - (167 - i) * H).getHours();
        const day = q.k === 'temp' ? Math.sin((hr - 9) / 24 * 2 * Math.PI) : q.k === 'do' || q.k === 'ph' ? Math.sin((hr - 10) / 24 * 2 * Math.PI) : q.k === 'db' ? (hr >= 7 && hr <= 18 ? .8 : -.4) : 0;
        w = w * .9 + r() * q.amp * .6; out.push(base + day * q.amp + w + r() * q.amp * .3);
      }
      hist[p.id][q.k] = out;
    });
  });
  const series = (p, k, range) => { const a = hist[p.id][k].slice(range === 'week' ? 0 : -25); a[a.length - 1] = val(p, k); return a; };
  const stat = (q, v) => v < q.blo || v > q.bhi ? 'bad' : v < q.lo || v > q.hi ? 'warn' : '';
  function health(p) {
    let score = 100, worst = null, ws = 0;
    P.forEach(q => { const s = stat(q, val(p, q.k)), pen = s === 'bad' ? 35 : s === 'warn' ? 15 : 0; score -= pen; if (pen > ws) { ws = pen; worst = q; } });
    score = Math.max(0, score);
    const verdict = !worst ? t('Healthy', 'سليمة') : ws > 20 ? t(`Act now: ${worst.n}`, `تحرّك الآن: ${worst.n}`) : t(`Watch: ${worst.n}`, `راقب: ${worst.n}`);
    return { score, worst, verdict, cls: !worst ? 'ok' : ws > 20 ? 'bad' : 'warn' };
  }

  // ---------- marine life (simulated counts + live alerts in this sector) ----------
  function life(p) {
    let s = p.id.charCodeAt(0) * 31 + +p.id[1] * 7; const r = n => (s = (s * 16807) % 2147483647) % n;
    const hh = () => `${String(r(new Date().getHours() + 1)).padStart(2, '0')}:${String(r(60)).padStart(2, '0')}`;
    const live = S.alerts.filter(a => !a.copy && a.pod.split('·').includes(p.id));
    const lastOf = kinds => { const a = live.find(x => kinds.includes(x.kind)); return a ? a.time : null; };
    const boatsLive = live.filter(a => a.kind === 'boat').length, newLive = live.filter(a => a.kind === 'species' || a.kind === 'newspecies').length;
    return [
      [t('Dolphin whistles', 'صفير الدلافين'), 4 + r(14), hh()],
      [p.buoy === 'A' ? t('Dugong / sea turtle sightings', 'رصد أبقار البحر / السلاحف البحرية') : t('Sea turtle sightings', 'رصد السلاحف البحرية'), r(4), hh()],
      [t('Boats heard', 'قوارب مسموعة'), 1 + r(5) + boatsLive, lastOf(['boat']) || hh()],
      [t('New / unknown sounds', 'أصوات جديدة / مجهولة'), newLive, lastOf(['species', 'newspecies']) || '–'],
    ];
  }

  // ---------- reserve outline + 4 sectors (click a sector to open it) ----------
  function sectors() {
    const b = S.buoys.find(x => x.id === selB), R = window.TN_REAL, poly = R && R.mpa[selB === 'A' ? 'marawah' : 'yasat'];
    let outline = '';
    if (poly) { const la = poly.map(c => c[0]), lo = poly.map(c => c[1]), k = Math.cos(b.lat * Math.PI / 180), W = 220, Hh = 150;
      const x0 = Math.min(...lo), y1 = Math.max(...la), sc = Math.min(W / ((Math.max(...lo) - x0) * k), Hh / (y1 - Math.min(...la)));
      const X = v => ((v - x0) * k * sc).toFixed(1), Y = v => ((y1 - v) * sc).toFixed(1);
      outline = `<svg class="zres" viewBox="-6 -6 ${W + 12} ${Hh + 12}" aria-hidden="true"><path d="M${poly.map(c => X(c[1]) + ',' + Y(c[0])).join('L')}Z" fill="rgba(22,194,176,.18)" stroke="#16c2b0" stroke-width="1.6" stroke-dasharray="5 4"/><circle cx="${X(b.lon)}" cy="${Y(b.lat)}" r="6" fill="#ffc83d" stroke="#0b2545" stroke-width="2"/></svg>`; }
    const col = { ok: '#1f9d63', warn: '#e0a100', bad: '#e0344f' }, ang = { 1: 0, 2: -90, 3: 180, 4: 90 };
    const wedge = n => { const a0 = (ang[n] - 45) * Math.PI / 180, a1 = (ang[n] + 45) * Math.PI / 180, r = 62, c = 70, hc = health(S.podById(selB + n)).cls;
      const lx = c + 38 * Math.cos(ang[n] * Math.PI / 180), ly = c + 38 * Math.sin(ang[n] * Math.PI / 180);
      return `<g class="zw ${n === selN ? 'on' : ''}" data-zn="${n}" role="button" tabindex="0" aria-label="${t('Turtle', 'السلحفاة')} ${n}"><path d="M${c},${c}L${c + r * Math.cos(a0)},${c + r * Math.sin(a0)}A${r},${r} 0 0 1 ${c + r * Math.cos(a1)},${c + r * Math.sin(a1)}Z" fill="${col[hc]}" fill-opacity="${n === selN ? .95 : .55}" stroke="#fff" stroke-width="2"/><text x="${lx}" y="${ly + 5}" text-anchor="middle">${n}</text></g>`; };
    return `<div class="card zmapc"><div class="ch"><b>${b.name.split(' · ')[1] || b.name}</b><span class="dtag real">${t('Real outline', 'حدود حقيقية')}</span></div>${outline}
      <div class="zrose"><svg viewBox="0 0 140 140" width="150" height="150">${[1, 2, 3, 4].map(wedge).join('')}<circle cx="70" cy="70" r="9" fill="#ffc83d" stroke="#0b2545" stroke-width="2"/></svg>
      <ul class="zleg"><li><i style="background:#1f9d63"></i>${t('Normal', 'طبيعي')}</li><li><i style="background:#e0a100"></i>${t('Watch', 'مراقبة')}</li><li><i style="background:#e0344f"></i>${t('Out of range', 'خارج النطاق')}</li><li class="muted small">${t('4 turtle sectors around the buoy (N, E, S, W). Click one to open it.', '4 قطاعات للسلاحف حول العوامة (ش، ق، ج، غ). اضغط على قطاع لفتحه.')}</li></ul></div></div>`;
  }

  // ---------- charts ----------
  const size = el => [Math.max(10, el.clientWidth), Math.max(10, el.clientHeight)];
  function chart(el, q, a, range) {
    const [w, h] = size(el), L = 34, R = 8, T = 8, B = 18, n = a.length;
    let mn = Math.min(q.lo, ...a), mx = Math.max(q.hi, ...a); const pad = (mx - mn) * .12 || 1; mn -= pad; mx += pad;
    const x = i => L + i * (w - L - R) / (n - 1), y = v => T + (h - T - B) * (1 - (v - mn) / (mx - mn));
    const step = range === 'week' ? 24 : 6, lab = i => { const d = new Date(Date.now() - (n - 1 - i) * H); return range === 'week' ? d.toLocaleDateString(t('en-GB', 'ar-AE-u-nu-latn'), { weekday: 'short' }) : String(d.getHours()).padStart(2, '0') + ':00'; };
    const xl = [...Array(n).keys()].filter(i => (n - 1 - i) % step === 0).map(i => `<text x="${x(i)}" y="${h - 4}" text-anchor="middle">${lab(i)}</text>`).join('');
    const st = stat(q, a[n - 1]), col = st === 'bad' ? '#c0263f' : st === 'warn' ? '#c2410c' : '#08756b';
    el.innerHTML = `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><rect x="${L}" y="${y(q.hi)}" width="${w - L - R}" height="${Math.max(0, y(q.lo) - y(q.hi))}" fill="rgba(22,194,176,.13)"/>
      <g class="ax"><text x="${L - 5}" y="${y(q.hi) + 4}" text-anchor="end">${fmt(q.hi, q.d)}</text><text x="${L - 5}" y="${y(q.lo) + 4}" text-anchor="end">${fmt(q.lo, q.d)}</text>${xl}</g>
      <polyline points="${a.map((v, i) => x(i) + ',' + y(v)).join(' ')}" fill="none" stroke="${col}" stroke-width="2" stroke-linejoin="round"/><circle cx="${x(n - 1)}" cy="${y(a[n - 1])}" r="4" fill="${col}" stroke="#fff" stroke-width="2"/>
      <line class="xh" y1="${T}" y2="${h - B}" stroke="#4f6680" stroke-dasharray="3 3" visibility="hidden"/></svg><div class="gtip zt" hidden></div>`;
    const svg = el.querySelector('svg'), xh = el.querySelector('.xh'), tip = el.querySelector('.zt');
    svg.onpointermove = e => { const rc = svg.getBoundingClientRect(), i = Math.max(0, Math.min(n - 1, Math.round((e.clientX - rc.left - L) / ((w - L - R) / (n - 1)))));
      xh.setAttribute('x1', x(i)); xh.setAttribute('x2', x(i)); xh.setAttribute('visibility', 'visible'); tip.hidden = false; tip.style.left = Math.min(w - 130, Math.max(0, x(i) + 8)) + 'px';
      const d = new Date(Date.now() - (n - 1 - i) * H); tip.innerHTML = `<b>${fmt(a[i], q.d)} ${q.u}</b><span>${d.toLocaleString(t('en-GB', 'ar-AE-u-nu-latn'), { weekday: 'short', hour: '2-digit', minute: '2-digit' })}</span>`; };
    svg.onpointerleave = () => { xh.setAttribute('visibility', 'hidden'); tip.hidden = true; };
  }

  // ---------- state + render ----------
  let selB = 'A', selN = 1, mode = 'zone', range = 'day', csvOpen = false;
  const pod = () => S.podById(selB + selN);
  function csv(p) {
    const a = P.map(q => series(p, q.k, range)), n = a[0].length;
    const rows = [[t('time', 'الوقت'), ...P.map(q => `${q.n.replace(/,/g, '')}${q.u ? ' (' + q.u + ')' : ''}`)].join(',')];
    for (let i = 0; i < n; i++) rows.push([new Date(Date.now() - (n - 1 - i) * H).toISOString().slice(0, 16).replace('T', ' '), ...a.map(s => fmt(s[i], P.find((_, j) => a[j] === s).d))].join(','));
    return rows.join('\n');
  }
  function render() {
    if (!window.TNView || TNView() !== 'zones') return;
    const rg = window.TNSet && TNSet.get('ranges'); if (rg) P.forEach(q => { if (rg[q.k]) { q.lo = rg[q.k][0]; q.hi = rg[q.k][1]; } });
    const b = S.buoys.find(x => x.id === selB), rname = b.name.split(' · ')[1] || b.name;
    $('#zBuoy').innerHTML = S.buoys.map(x => `<button class="btn ${mode === 'zone' && x.id === selB ? 'p' : ''}" data-zb="${x.id}">${esc(x.name)}</button>`).join('') + `<button class="btn ${mode === 'all' ? 'p' : ''}" data-zall="1">${t('All zones', 'كل المناطق')}</button>`;
    $('#zNums').innerHTML = mode === 'all' ? '' : [1, 2, 3, 4].map(n => { const h = health(S.podById(selB + n)); return `<button class="numb ${n === selN ? 'on' : ''}" data-zn="${n}" aria-label="${t('Turtle', 'السلحفاة')} ${n}">${n}<i class="${h.cls === 'ok' ? '' : h.cls === 'bad' ? 'r' : 'o'}"></i></button>`; }).join('');
    const el = $('#zBody');
    const table = () => `<div class="card"><div class="ch"><b>${t('All 8 zones compared', 'مقارنة المناطق الثماني')}</b><span class="muted small">${t('Cells are coloured only when outside the normal range. Click a row to open that zone.', 'تُلوَّن الخلايا فقط عند الخروج عن النطاق الطبيعي. اضغط على صف لفتح المنطقة.')}</span></div>
        <div class="tblwrap"><table class="tbl ztbl"><tr><th>${t('Zone', 'المنطقة')}</th><th>${t('Health', 'الصحة')}</th>${P.map(q => `<th>${q.s || q.n}${q.u ? ` <small>${q.u}</small>` : ''}</th>`).join('')}</tr>
        ${S.pods.map(p => { const h = health(p); return `<tr data-zopen="${p.id}" tabindex="0" class="${mode === 'zone' && p.id === selB + selN ? 'on' : ''}"><td><b>${p.id}</b> <span class="muted small">${DIR[+p.id[1]]}</span></td><td class="${h.cls === 'ok' ? '' : 'c-' + h.cls}">${h.score}</td>${P.map(q => { const v = val(p, q.k), s = stat(q, v); return `<td class="${s ? 'c-' + s : ''}">${fmt(v, q.d)}</td>`; }).join('')}</tr>`; }).join('')}</table></div>
        <p class="muted small">${t('Normal ranges for the Arabian Gulf in December. History before you opened the page is simulated.', 'النطاقات الطبيعية للخليج العربي في ديسمبر. السجل قبل فتح الصفحة محاكاة.')}</p></div>`;
    if (mode === 'all') { el.innerHTML = table(); return; }
    const p = pod(), h = health(p), lf = life(p), a24 = Object.fromEntries(P.map(q => [q.k, series(p, q.k, 'day')]));
    const depth = `${Math.max(2, Math.round(p.depth - 3))}–${Math.round(p.depth + 3)} ${t('m', 'م')}`;
    el.innerHTML = `<div class="zrow1">${sectors()}<div class="zcol">
      <div class="card zhead"><div class="zh1"><h2>${t(`Turtle ${selN} · ${DIR[selN]} sector · ${rname}`, `السلحفاة ${selN} · قطاع ${DIR[selN]} · ${rname}`)}</h2>
        <div class="zmeta"><span><b>${t('Area covered', 'المساحة المغطاة')}</b>${t('~1.8 km² (90° sector, 1.5 km listening range)', '~1.8 كم² (قطاع 90°، مدى استماع 1.5 كم)')}</span><span><b>${t('Depth range', 'نطاق العمق')}</b>${depth}</span><span><b>${t('Habitat', 'الموطن')}</b>${HAB[p.id]}</span><span><b>${t('Sensors', 'الحساسات')}</b>${p.lost ? t('offline: turtle out of service', 'غير متصلة: السلحفاة خارج الخدمة') : t('6 water sensors + 2 hydrophones', '6 حساسات ماء + 2 هيدروفون')}</span></div>
        <p class="muted small">${t('Simulated data for the demo: history before you opened the page is generated, the latest reading follows the live simulation.', 'بيانات محاكاة للعرض: السجل قبل فتح الصفحة مولَّد، وآخر قراءة تتبع المحاكاة المباشرة.')}</p></div>
        <div class="zscore ${h.cls}"><svg width="92" height="92" viewBox="0 0 92 92" aria-hidden="true"><circle cx="46" cy="46" r="38" fill="none" stroke="#d6e8e4" stroke-width="9"/><circle cx="46" cy="46" r="38" fill="none" stroke="currentColor" stroke-width="9" stroke-linecap="round" stroke-dasharray="${2 * Math.PI * 38 * h.score / 100} 999" transform="rotate(-90 46 46)"/><text x="46" y="53" text-anchor="middle">${h.score}</text></svg>
          <div><span>${t('Zone health', 'صحة المنطقة')}</span><b>${h.verdict}</b><small>${h.worst ? t(`Driven by ${h.worst.n}`, `السبب: ${h.worst.n}`) : t('All 8 readings inside the normal range', 'القراءات الثماني كلها ضمن النطاق الطبيعي')}</small></div></div></div>
      <div class="zparams">${P.map(q => { const a = a24[q.k], v = a[a.length - 1], d = v - a[0], s = stat(q, v), flat = Math.abs(d) < q.amp * .15;
        return `<div class="zp ${s}">${window.TNI ? `<i class="zi">${TNI[q.k]}</i>` : ''}<span>${q.n}</span><b>${q.k === 'uv' ? fmt(v, 0) : fmt(v, q.d)} <em>${q.u}</em></b>${q.k === 'uv' ? `<small>${t('refractive index', 'معامل الانكسار')} ${p.ri.toFixed(3)}</small>` : ''}
          <small>${t('normal', 'الطبيعي')} <bdi dir="ltr">${fmt(q.lo, q.d)}–${fmt(q.hi, q.d)}</bdi></small><small class="tr">${flat ? '→' : d > 0 ? '↑' : '↓'} ${d >= 0 ? '+' : ''}${fmt(d, q.d)} ${t('vs 24 h ago', 'مقارنة بقبل 24 ساعة')}</small>${s ? `<i class="zbadge">${s === 'bad' ? t('Out of range', 'خارج النطاق') : t('Watch', 'مراقبة')}</i>` : ''}</div>`; }).join('')}</div></div></div>
      <div class="card"><div class="ch"><b>${t('Readings over time', 'القراءات عبر الوقت')}</b><span class="seg" role="group"><button class="btn ${range === 'day' ? 'p' : ''}" data-zr="day">${t('24 h', '24 ساعة')}</button><button class="btn ${range === 'week' ? 'p' : ''}" data-zr="week">${t('7 days', '7 أيام')}</button></span></div>
        <p class="muted small" style="margin-top:-4px">${t('Shaded band = normal range. Hover a chart for exact values.', 'المنطقة المظللة = النطاق الطبيعي. مرّر المؤشر على الرسم لرؤية القيم.')}</p>
        <div class="zmulti">${P.map(q => `<div class="zm"><span>${q.n}${q.u ? ` <small>${q.u}</small>` : ''}</span><div class="zc" data-zc="${q.k}"></div></div>`).join('')}</div></div>
      ${table()}
      <div class="zgrid2">
        <div class="card"><div class="ch"><b>${t('Marine life in this zone today', 'الحياة البحرية في هذه المنطقة اليوم')}</b><span class="muted small">${t('from the hydrophones and buoy camera', 'من الهيدروفونات وكاميرا العوامة')}</span></div>
          <ul class="zlife">${lf.map(([n, c, at]) => `<li><span>${n}</span><b>${c}</b><small>${t('last', 'آخر مرة')} ${at}</small></li>`).join('')}</ul></div>
        <div class="card"><div class="ch"><b>${t('Export readings', 'تصدير القراءات')}</b><span class="muted small">CSV · ${range === 'week' ? t('7 days hourly', '7 أيام كل ساعة') : t('24 h hourly', '24 ساعة كل ساعة')}</span></div>
          <p class="muted small">${t('Downloads are blocked inside the artifact, so copy the CSV and paste it into Excel or Sheets.', 'التنزيل غير متاح داخل الـ Artifact، لذا انسخ ملف CSV والصقه في Excel أو Sheets.')}</p>
          <div class="btns"><button class="btn p" data-zcopy="1">${t('Copy CSV', 'نسخ CSV')}</button><button class="btn" data-zshow="1">${csvOpen ? t('Hide', 'إخفاء') : t('Show CSV', 'عرض CSV')}</button></div>
          ${csvOpen ? `<pre class="report zcsv" dir="ltr">${esc(csv(p))}</pre>` : ''}</div></div>`;
    P.forEach(q => chart(el.querySelector(`[data-zc="${q.k}"]`), q, series(p, q.k, range), range));
  }
  document.addEventListener('click', e => {
    const el = e.target.closest('[data-zb],[data-zall],[data-zn],[data-zr],[data-zopen],[data-zone],[data-zcopy],[data-zshow]'); if (!el) return;
    const d = el.dataset;
    if (d.zb) { selB = d.zb; mode = 'zone'; } else if (d.zall) mode = 'all'; else if (d.zn) selN = +d.zn; else if (d.zr) range = d.zr; else if (d.zshow) csvOpen = !csvOpen;
    else if (d.zopen || d.zone) { const id = d.zopen || d.zone; selB = id[0]; selN = +(id[1] || 1); mode = 'zone'; if (TNView() !== 'zones') return TNShow('zones'); }
    else if (d.zcopy) { navigator.clipboard.writeText(csv(pod())).then(() => { el.textContent = t('Copied', 'نُسخ'); }, () => { csvOpen = true; render(); }); return; }
    render();
  });
  document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.dataset && (e.target.dataset.zopen || e.target.dataset.zn)) e.target.dispatchEvent(new MouseEvent('click', { bubbles: true })); });
  let lastW = 0; new ResizeObserver(en => { const w = Math.round(en[0].contentRect.width); if (w !== lastW) { lastW = w; requestAnimationFrame(render); } }).observe($('#v-zones'));
  S.on(render);
  window.TNZones = { render, life, open: id => { selB = id[0]; selN = +(id[1] || 1); mode = 'zone'; TNShow('zones'); } };
  window.TNZonesHealth = health;
})();

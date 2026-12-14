// Reserve analytics: the whole reserve over 7 / 30 days. History is simulated; today follows the live simulation.
(function () {
  const S = window.TNSim, $ = s => document.querySelector(s), D = 864e5;
  const esc = v => String(v).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const RES = { A: { name: t('Marawah', 'مروّح'), km2: 4255 }, B: { name: t('Al Yasat', 'الياسات'), km2: 2256 } };
  const WQ = [
    { k: 'temp', n: t('Temperature', 'الحرارة'), u: '°C', d: 1, lo: 22, hi: 26 }, { k: 'sal', n: t('Salinity', 'الملوحة'), u: 'PSU', d: 1, lo: 40, hi: 43 },
    { k: 'do', n: t('Oxygen', 'الأكسجين'), u: t('mg/L', 'ملغ/لتر'), d: 1, lo: 5, hi: 7.5 }, { k: 'ph', n: 'pH', u: '', d: 2, lo: 8, hi: 8.25 },
    { k: 'chl', n: t('Chlorophyll', 'الكلوروفيل'), u: t('µg/L', 'ميكروغرام/لتر'), d: 1, lo: .5, hi: 2 }, { k: 'turb', n: t('Turbidity', 'العكارة'), u: 'NTU', d: 1, lo: 0, hi: 5 }];
  const DIR = { 1: t('East', 'الشرق'), 2: t('North', 'الشمال'), 3: t('West', 'الغرب'), 4: t('South', 'الجنوب') };
  const fmt = (v, d) => (+v).toFixed(d), sum = a => a.reduce((s, v) => s + v, 0), mean = a => a.length ? sum(a) / a.length : 0;

  // ---------- simulated 30-day history per reserve ----------
  const H = {};
  ['A', 'B'].forEach((r, ri) => {
    let s = 3 + ri * 1013; const R = () => (s = (s * 16807) % 2147483647) / 2147483647;
    const pods = S.pods.filter(p => p.buoy === r), now = k => mean(pods.map(p => p[k]));
    const o = { wq: {}, boats: [], friendly: [], night: [], speed: [], dolphins: [], sightings: [], newsp: [], falseRate: [], health: [], heat: [...Array(7)].map(() => Array(24).fill(0)) };
    WQ.forEach(q => { const end = now(q.k), arr = []; for (let i = 0; i < 30; i++) { const back = 29 - i; arr.push(end + (q.k === 'temp' ? back * .055 : q.k === 'do' ? -back * .012 : 0) + (R() - .5) * (q.k === 'ph' ? .03 : q.k === 'temp' ? .25 : .2)); } o.wq[q.k] = arr; });
    for (let i = 0; i < 30; i++) {
      const wk = new Date(Date.now() - (29 - i) * D).getDay(), weekend = wk === 5 || wk === 6, recent = i >= 23;
      const b = Math.round((r === 'B' ? 7 : 9) + (weekend ? 5 : 0) + R() * 4 + (r === 'B' && recent ? 2 : 0));
      const n = Math.round(b * ((r === 'B' && recent ? .31 : .24) + R() * .08)), f = Math.round(b * ((r === 'A' ? .63 : .22) + R() * .1)); // AIS share as in real radar data (Global Fishing Watch): Marawah 68%, Al Yasat 27%
      o.boats.push(b); o.night.push(n); o.friendly.push(f); o.speed.push(Math.round(R() * 2.2 + (r === 'B' && recent ? .8 : 0)));
      o.dolphins.push(Math.round((r === 'A' ? 22 : 30) + R() * 12 - (recent && r === 'B' ? 5 : 0))); o.sightings.push(Math.round(R() * (r === 'A' ? 5 : 3)));
      o.newsp.push(R() < .06 ? 1 : 0); o.falseRate.push(Math.max(6, 34 - i * .7 + (R() - .5) * 6));
      o.health.push(Math.min(100, Math.round(94 + (R() - .5) * 10)));
      for (let k = 0; k < b; k++) { const hr = R() < n / b ? [20, 21, 22, 23, 0, 1, 2, 3, 4][Math.floor(R() * 9)] : 6 + Math.floor(R() * 13); o.heat[wk][hr]++; }
    }
    H[r] = o;
  });

  // ---------- combine reserves + today's live values ----------
  function data(sel) {
    const rs = sel === 'both' ? ['A', 'B'] : [sel], pods = S.pods.filter(p => rs.includes(p.buoy));
    const add = k => H[rs[0]][k].map((v, i) => rs.reduce((s, r) => s + H[r][k][i], 0));
    const avgS = k => H[rs[0]][k].map((v, i) => mean(rs.map(r => H[r][k][i])));
    const wq = {}; WQ.forEach(q => { wq[q.k] = H[rs[0]].wq[q.k].map((v, i) => mean(rs.map(r => H[r].wq[q.k][i]))); wq[q.k][29] = mean(pods.map(p => p[q.k])); });
    const live = S.alerts.filter(a => !a.copy && rs.includes(a.pod[0]));
    const boats = add('boats'); boats[29] += live.filter(a => a.kind === 'boat').length;
    const heat = [...Array(7)].map((_, d) => [...Array(24)].map((_, h) => rs.reduce((s, r) => s + H[r].heat[d][h], 0)));
    const z = window.TNZonesHealth;
    const health = avgS('health'); if (z) health[29] = Math.round(mean(pods.map(p => z(p).score)));
    const sect = pods.map(p => ({ id: p.id, n: +p.id[1], act: (p.db || 100) - 90 + live.filter(a => a.pod.includes(p.id)).length * 6 + (p.id.charCodeAt(1) * 7 + p.id.charCodeAt(0)) % 9 }));
    return { rs, pods, wq, boats, friendly: add('friendly'), night: add('night'), speed: add('speed'), dolphins: add('dolphins'), sightings: add('sightings'), newsp: add('newsp').map((v, i) => i === 29 ? v + live.filter(a => a.kind === 'newspecies' || a.kind === 'species').length : v), falseRate: avgS('falseRate'), health, heat, sect, km2: sum(rs.map(r => RES[r].km2)) };
  }

  // ---------- charts (real pixel size) ----------
  const size = el => [Math.max(10, el.clientWidth), Math.max(10, el.clientHeight)];
  const dayLab = i => new Date(Date.now() - (29 - i) * D).toLocaleDateString(t('en-GB', 'ar-AE-u-nu-latn'), { day: 'numeric', month: 'short' });
  function line(el, sers, o = {}) {
    const [w, h] = size(el), L = 32, R = 8, T = 8, B = 18, n = sers[0].v.length, all = sers.flatMap(s => s.v).concat(o.band || []);
    let mn = o.min != null ? o.min : Math.min(...all), mx = Math.max(...all); const pd = (mx - mn) * .1 || 1; if (o.min == null) mn -= pd; mx += pd;
    const x = i => L + i * (w - L - R) / (n - 1), y = v => T + (h - T - B) * (1 - (v - mn) / (mx - mn)), off = 30 - n;
    const band = o.band ? `<rect x="${L}" y="${y(o.band[1])}" width="${w - L - R}" height="${y(o.band[0]) - y(o.band[1])}" fill="rgba(22,194,176,.13)"/>` : '';
    const ticks = [mn + pd, (mn + mx) / 2, mx - pd].map(v => `<text x="${L - 5}" y="${y(v) + 4}" text-anchor="end">${fmt(v, o.d || 0)}</text>`).join('');
    const xl = [0, Math.floor((n - 1) / 2), n - 1].map(i => `<text x="${x(i)}" y="${h - 4}" text-anchor="${i === 0 ? 'start' : i === n - 1 ? 'end' : 'middle'}">${dayLab(i + off)}</text>`).join('');
    el.innerHTML = `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${band}<g class="ax">${ticks}${xl}</g>${sers.map(s => `<polyline points="${s.v.map((v, i) => x(i) + ',' + y(v)).join(' ')}" fill="none" stroke="${s.c}" stroke-width="2" stroke-linejoin="round"><title>${esc(s.n || '')}</title></polyline><circle cx="${x(n - 1)}" cy="${y(s.v[n - 1])}" r="4" fill="${s.c}" stroke="#fff" stroke-width="2"/>`).join('')}</svg>`;
  }
  function bars(el, stacks, n0) { // stacks: [{v:[], c, n}] stacked bottom-up
    const [w, h] = size(el), L = 26, B = 18, T = 6, n = stacks[0].v.length, tot = stacks[0].v.map((_, i) => sum(stacks.map(s => s.v[i]))), mx = Math.max(1, ...tot), bw = (w - L) / n, off = 30 - n;
    const y = v => (h - T - B) * v / mx;
    let g = ''; for (let i = 0; i < n; i++) { let acc = 0; stacks.forEach(s => { const bh = y(s.v[i]); if (bh > 0) g += `<rect x="${L + i * bw + 1}" y="${h - B - y(acc) - bh}" width="${Math.max(1, bw - 2)}" height="${Math.max(0, bh - 1)}" rx="1.5" fill="${s.c}"><title>${dayLab(i + off)} · ${esc(s.n)}: ${s.v[i]}</title></rect>`; acc += s.v[i]; }); }
    el.innerHTML = `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><g class="ax"><text x="${L - 5}" y="${T + 8}" text-anchor="end">${mx}</text><text x="${L - 5}" y="${h - B}" text-anchor="end">0</text><text x="${L}" y="${h - 4}">${dayLab(off)}</text><text x="${w}" y="${h - 4}" text-anchor="end">${dayLab(29)}</text></g>${g}</svg>`;
  }
  function heatmap(el, m) {
    const mx = Math.max(1, ...m.flat()), days = [...Array(7)].map((_, d) => new Date(2026, 0, 4 + d).toLocaleDateString(t('en-GB', 'ar-AE-u-nu-latn'), { weekday: 'short' }));
    el.innerHTML = `<div class="hm" dir="ltr"><span></span>${[...Array(24)].map((_, h) => `<span class="hx">${h % 3 ? '' : h}</span>`).join('')}${m.map((row, d) => `<span class="hy">${days[d]}</span>${row.map((v, h) => `<i style="background:rgba(8,117,107,${(.06 + .94 * v / mx).toFixed(2)})" title="${days[d]} ${String(h).padStart(2, '0')}:00 · ${v}"></i>`).join('')}`).join('')}</div>`;
  }
  function gauge(v) { // 0-100 risk
    const a = Math.PI * (1 - v / 100), cx = 70, cy = 66, r = 52, col = v > 60 ? '#c0263f' : v > 30 ? '#c2410c' : '#08756b';
    return `<svg width="140" height="82" viewBox="0 0 140 82" aria-hidden="true"><path d="M18 66A52 52 0 0 1 122 66" fill="none" stroke="#e6f3f0" stroke-width="12" stroke-linecap="round"/><path d="M18 66A52 52 0 0 1 ${cx + r * Math.cos(a)} ${cy - r * Math.sin(a)}" fill="none" stroke="${col}" stroke-width="12" stroke-linecap="round"/><text x="70" y="62" text-anchor="middle" class="gv">${Math.round(v)}</text></svg>`;
  }
  function activity(sect) {
    const mx = Math.max(1, ...sect.map(s => s.act)), byB = {};
    sect.forEach(s => (byB[s.id[0]] = byB[s.id[0]] || []).push(s));
    // turtle 1 east, 2 north, 3 west, 4 south
    const ang = { 1: 0, 2: -90, 3: 180, 4: 90 }, arc = (a, r) => { const s = (a - 45) * Math.PI / 180, e = (a + 45) * Math.PI / 180; return `M0 0L${r * Math.cos(s)} ${r * Math.sin(s)}A${r} ${r} 0 0 1 ${r * Math.cos(e)} ${r * Math.sin(e)}Z`; };
    return Object.keys(byB).map(b => `<figure class="actmap"><svg viewBox="-60 -60 120 120" width="130" height="130" role="img" aria-label="${t('Activity by sector', 'النشاط حسب القطاع')}">${byB[b].map(s => `<path d="${arc(ang[s.n], 56)}" fill="rgba(8,117,107,${(.12 + .88 * s.act / mx).toFixed(2)})" stroke="#fff" stroke-width="2"><title>${s.id} · ${DIR[s.n]}</title></path><text x="${38 * Math.cos(ang[s.n] * Math.PI / 180)}" y="${38 * Math.sin(ang[s.n] * Math.PI / 180) + 4}" text-anchor="middle" class="al">${s.id}</text>`).join('')}<circle r="7" fill="#ffc83d" stroke="#072a4c" stroke-width="2"/></svg><figcaption>${RES[b].name}</figcaption></figure>`).join('');
  }

  // ---------- insights (rule-based) ----------
  const pct = (a, b) => b ? Math.round((a - b) / b * 100) : 0;
  function insights(x) {
    const w = a => sum(a.slice(-7)), pw = a => sum(a.slice(-14, -7)), out = [], where = x.rs.length > 1 ? t('both reserves', 'المحميتين') : RES[x.rs[0]].name;
    const nN = pct(w(x.night), pw(x.night)); out.push({ s: Math.abs(nN), c: nN > 15 ? 'warn' : '', txt: t(`Boat activity at night ${nN >= 0 ? 'up' : 'down'} ${Math.abs(nN)}% this week in ${where} (${w(x.night)} vs ${pw(x.night)} boats).`, `نشاط القوارب ليلاً ${nN >= 0 ? 'زاد' : 'قلّ'} ${Math.abs(nN)}% هذا الأسبوع في ${where} (${w(x.night)} مقابل ${pw(x.night)} قارباً).`) });
    const dD = pct(w(x.dolphins), pw(x.dolphins)); out.push({ s: Math.abs(dD), c: dD < -10 ? 'warn' : '', txt: t(`Dolphin whistle detections ${dD >= 0 ? 'up' : 'down'} ${Math.abs(dD)}% vs last week${dD < -10 ? ': check if boat noise is pushing them away' : ''}.`, `رصد صفير الدلافين ${dD >= 0 ? 'زاد' : 'قلّ'} ${Math.abs(dD)}% عن الأسبوع الماضي${dD < -10 ? ': تحقّقوا إن كان ضجيج القوارب يبعدها' : ''}.`) });
    const chl = x.wq.chl, cT = chl[29] - mean(chl.slice(-8, -1)); out.push({ s: Math.abs(cT) * 40, c: chl[29] > 2 ? 'warn' : '', txt: chl[29] > 2 ? t(`Chlorophyll is ${fmt(chl[29], 1)} µg/L, above the 2 µg/L normal: red-tide risk, sample the water today.`, `الكلوروفيل ${fmt(chl[29], 1)} ميكروغرام/لتر، فوق الحد الطبيعي 2: خطر مد أحمر، خذوا عينة ماء اليوم.`) : t(`Water quality is stable: all averages inside normal ranges; water is cooling about 0.4 °C a week, as expected in December.`, `جودة المياه مستقرة: كل المتوسطات ضمن النطاق الطبيعي؛ والماء يبرد نحو 0.4 °م أسبوعياً كما هو متوقع في ديسمبر.`) });
    const fr = x.falseRate; out.push({ s: 20, c: '', txt: t(`False alarms fell from ${Math.round(mean(fr.slice(0, 7)))}% to ${Math.round(mean(fr.slice(-7)))}% in 30 days as the agent learned from ranger feedback.`, `انخفضت الإنذارات الكاذبة من ${Math.round(mean(fr.slice(0, 7)))}% إلى ${Math.round(mean(fr.slice(-7)))}% خلال 30 يوماً بعدما تعلّم الوكيل من ملاحظات الحراس.`) });
    const sp = w(x.speed); if (sp) out.push({ s: sp * 6, c: sp > 6 ? 'warn' : '', txt: t(`${sp} boats broke the 10 kn MPA core-zone speed limit this week.`, `${sp} قوارب تجاوزت حد السرعة 10 عقد في المنطقة الأساسية هذا الأسبوع.`) });
    return out.sort((a, b) => b.s - a.s).slice(0, 3);
  }

  // ---------- render ----------
  let sel = 'A', rng = 30, wrep = false;
  function render() {
    if (!window.TNView || TNView() !== 'analytics') return;
    const rg = window.TNSet && TNSet.get('ranges'); if (rg) WQ.forEach(q => { if (rg[q.k]) { q.lo = rg[q.k][0]; q.hi = rg[q.k][1]; } });
    const x = data(sel), sl = a => a.slice(30 - rng), w = a => sum(a.slice(-7)), pw = a => sum(a.slice(-14, -7));
    const hNow = x.health[29], h7 = mean(x.health.slice(-8, -1)), z = window.TNZonesHealth, worst = z ? x.pods.map(p => z(p)).filter(r => r.worst).sort((a, b) => a.score - b.score)[0] : null;
    const chl = x.wq.chl[29], doT = x.wq.do[29] - x.wq.do[22], risk = Math.min(100, Math.max(0, (chl - 1) * 18 + (doT < 0 ? -doT * 30 : 0) + (x.wq.do[29] < 5 ? 25 : 0)));
    const uv = Math.max(...x.pods.map(p => p.uv)), ri = Math.max(...x.pods.map(p => p.ri)), oil = ri > 1.4 && uv > 8 ? ['bad', t('Oil confirmed by 2 sensors', 'زيت مؤكَّد بحساسين')] : uv > 8 ? ['warn', t('UV signal: turtle checking', 'إشارة UV: السلحفاة تتحقق')] : ['', t('No oil signal', 'لا توجد إشارة زيت')];
    const fr = w(x.friendly), tb = w(x.boats), nt = w(x.night), online = x.pods.filter(p => !p.lost).length, cov = online * 1.77, bal = Math.round((S.solarToday || 0) - (S.usedToday || 0));
    const ins = insights(x);
    $('#anSel').innerHTML = ['A', 'B', 'both'].map(r => `<button class="btn ${sel === r ? 'p' : ''}" data-an="${r}">${r === 'both' ? t('Both reserves', 'المحميتان') : RES[r].name}</button>`).join('') + `<span class="seg">${[7, 30].map(d => `<button class="btn ${rng === d ? 'p' : ''}" data-ar="${d}">${t(d + ' days', d + ' يوماً')}</button>`).join('')}</span>`;
    const facts = x.rs.map(r => r === 'A' ? t('Marawah Marine Biosphere Reserve · 4,255 km² · seagrass meadows with one of the largest dugong groups in the Gulf, sea turtles, dolphins', 'محمية مروّح للمحيط الحيوي البحري · 4,255 كم² · مروج أعشاب بحرية فيها من أكبر تجمعات أبقار البحر في الخليج، وسلاحف بحرية ودلافين') : t('Al Yasat Marine Protected Area · 2,256 km² · 4 islands, 18+ hard coral species, sea turtles, dolphins, dugongs', 'محمية الياسات البحرية · 2,256 كم² · 4 جزر، أكثر من 18 نوعاً من المرجان الصلب، سلاحف بحرية، دلافين، أبقار البحر')).join(' · ');
    $('#anBody').innerHTML = `
      <p class="muted small anfacts">${facts}. ${t('History before today is simulated for the demo; today follows the live simulation.', 'السجل قبل اليوم محاكاة لأغراض العرض؛ واليوم يتبع المحاكاة المباشرة.')}</p>
      <div class="card findings"><div class="ch"><b>${t('Key findings', 'أهم النتائج')}</b><button class="btn p" data-wrep="1">${t('Weekly report for EAD', 'التقرير الأسبوعي لهيئة البيئة')}</button></div>
        <ol>${ins.map(i => `<li class="${i.c}">${esc(i.txt)}</li>`).join('')}</ol><div id="wrepBox" ${wrep ? '' : 'hidden'}><pre class="report" id="wrepOut">${wrep ? esc(weekly(x)) : ''}</pre><button class="btn" data-wcopy="1">${t('Copy', 'نسخ')}</button></div></div>
      <div class="angrid3">
        <div class="card"><div class="ch"><b>${t('Reserve health index', 'مؤشر صحة المحمية')}</b></div><div class="anhealth"><b>${hNow}</b><span>/100</span><small class="${hNow >= h7 ? 'dn' : 'up'}">${hNow >= h7 ? '↑' : '↓'} ${fmt(Math.abs(hNow - h7), 0)} ${t('vs last 7-day average', 'مقارنة بمتوسط آخر 7 أيام')}</small></div>
          <p class="small">${worst ? t(`Main driver: ${worst.worst.n} (${worst.verdict})`, `العامل الرئيسي: ${worst.worst.n} (${worst.verdict})`) : t('Main driver: none, every zone is healthy', 'العامل الرئيسي: لا شيء، كل المناطق سليمة')}</p><div class="anplot sm" id="anHealth"></div></div>
        <div class="card"><div class="ch"><b>${t('Red-tide risk', 'خطر المد الأحمر')}</b></div><div class="angauge">${gauge(risk)}<p class="small">${t(`Chlorophyll ${fmt(chl, 1)} µg/L (normal 0.5–2) · oxygen ${doT >= 0 ? 'stable' : 'falling'} (${doT >= 0 ? '+' : ''}${fmt(doT, 1)} mg/L in 7 days)`, `الكلوروفيل ${fmt(chl, 1)} ميكروغرام/لتر (الطبيعي 0.5–2) · الأكسجين ${doT >= 0 ? 'مستقر' : 'ينخفض'} (${doT >= 0 ? '+' : ''}${fmt(doT, 1)} ملغ/لتر خلال 7 أيام)`)}</p></div>
          <div class="oil ${oil[0]}"><b>${t('Oil risk', 'خطر الزيت')}</b><span>${oil[1]}</span><small>UV ${uv.toFixed(0)} · ${t('refraction', 'الانكسار')} ${ri.toFixed(3)}</small></div></div>
        <div class="card"><div class="ch"><b>${t('Coverage and system', 'التغطية والنظام')}</b></div><ul class="ansys">
          <li><span>${t('Area covered by turtles', 'المساحة التي تغطيها السلاحف')}</span><b>${fmt(cov, 1)} ${t('km²', 'كم²')}</b><small>${t(`${fmt(cov / x.km2 * 100, 2)}% of ${x.km2.toLocaleString('en')} km² · the pilot watches the core zone; full cover needs a buoy network`, `${fmt(cov / x.km2 * 100, 2)}% من ${x.km2.toLocaleString('en')} كم² · التجربة تراقب المنطقة الأساسية؛ التغطية الكاملة تحتاج شبكة عوامات`)}</small></li>
          <li><span>${t('Turtles online', 'السلاحف المتصلة')}</span><b>${online}/${x.pods.length}</b></li>
          ${x.rs.map(r => `<li><span>${t(`Buoy ${r} uptime (30 days)`, `تشغيل العوامة ${r} (30 يوماً)`)}</span><b>${r === 'A' ? '99.6' : '98.9'}%</b></li>`).join('')}
          <li><span>${t('Energy balance today', 'رصيد الطاقة اليوم')}</span><b class="${bal < 0 ? 'bad-t' : ''}">${bal >= 0 ? '+' : ''}${bal} ${t('Wh', 'واط·ساعة')}</b></li>
          <li><span>${t('False-alarm rate', 'نسبة الإنذارات الكاذبة')}</span><b>${Math.round(x.falseRate[29])}%</b><small>${t('falling as the agent learns', 'تنخفض مع تعلّم الوكيل')}</small></li></ul><div class="anplot xs" id="anFalse"></div></div>
      </div>
      <div class="card"><div class="ch"><b>${t('Water quality: reserve averages', 'جودة المياه: متوسطات المحمية')}</b><span class="muted small">${t('December: water cooling from ~27 °C in October towards ~20 °C in February; oxygen rises as it cools.', 'ديسمبر: الماء يبرد من ~27 °م في أكتوبر نحو ~20 °م في فبراير؛ ويرتفع الأكسجين مع البرودة.')}</span></div>
        <div class="anwq">${WQ.map(q => { const a = x.wq[q.k], v = a[29], lw = mean(a.slice(-14, -7)), out = v < q.lo || v > q.hi; return `<div class="awq ${out ? 'warn' : ''}"><span>${q.n}</span><b>${fmt(v, q.d)} <em>${q.u}</em></b><small>${t('normal', 'الطبيعي')} ${fmt(q.lo, q.d)}–${fmt(q.hi, q.d)} · ${v - lw >= 0 ? '+' : ''}${fmt(v - lw, q.d)} ${t('vs last week', 'عن الأسبوع الماضي')}</small><div class="anplot xs" data-wq="${q.k}"></div></div>`; }).join('')}</div></div>
      <div class="angrid2">
        <div class="card"><div class="ch"><b>${t('Human pressure: boats heard per day', 'الضغط البشري: القوارب المسموعة يومياً')}</b><span class="legend"><i class="l" style="background:#257de0"></i>${t('Friendly (AIS)', 'صديقة (AIS)')} <i class="l" style="background:#ec4647"></i>${t('No AIS', 'بلا AIS')}</span></div>
          <div class="anplot" id="anBoats"></div>
          <div class="anstats"><span><b>${Math.round(fr / tb * 100)}%</b>${t('friendly (AIS) this week', 'صديقة (AIS) هذا الأسبوع')}</span><span><b>${Math.round(nt / tb * 100)}%</b>${t('at night', 'ليلاً')} (${pct(nt, pw(x.night)) >= 0 ? '+' : ''}${pct(nt, pw(x.night))}% ${t('vs last week', 'عن الأسبوع الماضي')})</span><span><b>${w(x.speed)}</b>${t('broke the 10 kn core-zone limit this week', 'تجاوزت حد 10 عقد في المنطقة الأساسية هذا الأسبوع')}</span></div></div>
        <div class="card"><div class="ch"><b>${t('Busiest hours (boats, 30 days)', 'أكثر الساعات ازدحاماً (القوارب، 30 يوماً)')}</b><span class="muted small">${t('hour of day × weekday', 'ساعة اليوم × يوم الأسبوع')}</span></div><div id="anHeat"></div></div>
      </div>
      <div class="angrid2">
        <div class="card"><div class="ch"><b>${t('Marine life activity', 'نشاط الحياة البحرية')}</b><span class="legend"><i class="l" style="background:#08756b"></i>${t('Dolphin whistle detections / day', 'رصد صفير الدلافين يومياً')}</span></div><div class="anplot" id="anLife"></div>
          <div class="anstats"><span><b>${w(x.dolphins)}</b>${t('dolphin detections this week', 'رصد دلافين هذا الأسبوع')}</span><span><b>${w(x.sightings)}</b>${x.rs.includes('A') ? t('turtle / dugong sightings', 'رصد سلاحف / أبقار بحر') : t('sea turtle sightings', 'رصد سلاحف بحرية')}</span><span><b>${sum(sl(x.newsp))}</b>${t(`new / unknown species (${rng} days)`, `كائنات جديدة / مجهولة (${rng} يوماً)`)}</span></div><p class="dnote"><span class="dtag sim">${t('Simulated', 'محاكاة')}</span> ${t('What TurtleNet hydrophones would log. Public records (GBIF) hold 0 dolphin sightings inside Marawah and Al Yasat: this is the gap TurtleNet fills.', 'ما ستسجّله هيدروفونات TurtleNet. السجلات العامة (GBIF) فيها 0 مشاهدة دلافين داخل مروّح والياسات: هذه هي الفجوة التي يسدّها TurtleNet.')}</p></div>
        <div class="card"><div class="ch"><b>${t('Activity map: most active sectors', 'خريطة النشاط: أكثر القطاعات نشاطاً')}</b><span class="muted small">${t('darker = more sounds heard (life + boats) today', 'أغمق = أصوات أكثر اليوم (حياة + قوارب)')}</span></div><div class="actmaps">${activity(x.sect)}</div>
          <p class="small">${(() => { const top = [...x.sect].sort((a, b) => b.act - a.act)[0]; return t(`Most active: ${top.id} (${DIR[top.n]} sector of ${RES[top.id[0]].name}).`, `الأكثر نشاطاً: ${top.id} (قطاع ${DIR[top.n]} في ${RES[top.id[0]].name}).`); })()} <button class="linkb" data-zone="${[...x.sect].sort((a, b) => b.act - a.act)[0].id}">${t('Open zone', 'افتح المنطقة')}</button></p></div>
      </div>`;
    line($('#anHealth'), [{ v: sl(x.health), c: '#08756b', n: t('Health', 'الصحة') }], { d: 0 });
    line($('#anFalse'), [{ v: sl(x.falseRate), c: '#c2410c', n: t('False alarms %', 'إنذارات كاذبة %') }], { d: 0, min: 0 });
    WQ.forEach(q => line(document.querySelector(`[data-wq="${q.k}"]`), [{ v: sl(x.wq[q.k]), c: '#0a3a66', n: q.n }], { band: [q.lo, q.hi], d: q.d }));
    bars($('#anBoats'), [{ v: sl(x.friendly), c: '#257de0', n: t('Friendly (AIS)', 'صديقة (AIS)') }, { v: sl(x.boats.map((b, i) => Math.max(0, b - x.friendly[i]))), c: '#ec4647', n: t('No AIS', 'بلا AIS') }]);
    heatmap($('#anHeat'), x.heat);
    bars($('#anLife'), [{ v: sl(x.dolphins), c: '#08756b', n: t('Dolphin detections', 'رصد دلافين') }]);
    window.__anLast = x;
  }
  function weekly(x) {
    const w = a => sum(a.slice(-7)), where = x.rs.map(r => RES[r].name).join(' + ');
    return t(`TurtleNet weekly report · ${where}\nFor: EAD Marine Team · week ending ${dayLab(29)}\n\nKey findings\n${insights(x).map((i, k) => `${k + 1}. ${i.txt}`).join('\n')}\n\nNumbers this week\n- Reserve health index: ${x.health[29]}/100\n- Boats heard: ${w(x.boats)} (${Math.round(w(x.friendly) / w(x.boats) * 100)}% with AIS, ${w(x.night)} at night, ${w(x.speed)} over the 10 kn limit)\n- Dolphin detections: ${w(x.dolphins)} · turtle/dugong sightings: ${w(x.sightings)} · new species: ${w(x.newsp)}\n- Water (today): ${WQ.map(q => `${q.n} ${fmt(x.wq[q.k][29], q.d)} ${q.u}`).join(', ')}\n- False-alarm rate: ${Math.round(x.falseRate[29])}%\n\nWritten by the TurtleNet agent from simulated demo data.`,
      `تقرير TurtleNet الأسبوعي · ${where}\nإلى: الفريق البحري في هيئة البيئة · الأسبوع المنتهي ${dayLab(29)}\n\nأهم النتائج\n${insights(x).map((i, k) => `${k + 1}. ${i.txt}`).join('\n')}\n\nأرقام هذا الأسبوع\n- مؤشر صحة المحمية: ${x.health[29]}/100\n- القوارب المسموعة: ${w(x.boats)} (${Math.round(w(x.friendly) / w(x.boats) * 100)}% تبث AIS، ${w(x.night)} ليلاً، ${w(x.speed)} تجاوزت حد 10 عقد)\n- رصد الدلافين: ${w(x.dolphins)} · رصد السلاحف/أبقار البحر: ${w(x.sightings)} · كائنات جديدة: ${w(x.newsp)}\n- المياه (اليوم): ${WQ.map(q => `${q.n} ${fmt(x.wq[q.k][29], q.d)} ${q.u}`).join('، ')}\n- نسبة الإنذارات الكاذبة: ${Math.round(x.falseRate[29])}%\n\nكتبه وكيل TurtleNet من بيانات عرض محاكاة.`);
  }
  document.addEventListener('click', e => {
    const el = e.target.closest('[data-an],[data-ar],[data-wrep],[data-wcopy]'); if (!el) return;
    if (el.dataset.an) sel = el.dataset.an; else if (el.dataset.ar) rng = +el.dataset.ar;
    else if (el.dataset.wrep) wrep = !wrep;
    else if (el.dataset.wcopy) { navigator.clipboard.writeText($('#wrepOut').textContent).then(() => { el.textContent = t('Copied', 'نُسخ'); }, () => { el.textContent = t('Select the text to copy', 'حدّد النص لنسخه'); }); return; }
    render();
  });
  let lastW = 0; new ResizeObserver(en => { const w = Math.round(en[0].contentRect.width); if (w !== lastW) { lastW = w; requestAnimationFrame(render); } }).observe($('#v-analytics'));
  let n = 0; S.on(() => { if (++n % 3 === 0) render(); }); // every ~15 s, so the weekly report box is not wiped too often
  window.TNAnalytics = { render };
})();

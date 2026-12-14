// Real-data layer: sea-state card (Open-Meteo, live with snapshot fallback), map layers (official outlines,
// GEBCO depth, GBIF sightings, listening range), coverage planner, real ocean + species card, data sources,
// and printable incident reports. Device readings stay simulated; everything here says where it comes from.
(function () {
  const R = window.TN_REAL, S = window.TNSim, map = window.TNMap; if (!R || !map) return;
  const $ = s => document.querySelector(s), ar = TN_LANG === 'ar';
  const esc = v => String(v).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const KEYS = ['marawah', 'yasat'], RN = { marawah: t('Marawah', 'مروّح'), yasat: t('Al Yasat', 'الياسات') }, BID = { marawah: 'A', yasat: 'B' };
  const TAG = { real: t('Real data', 'بيانات حقيقية'), model: t('Ocean model', 'نموذج محيطات'), sim: t('Simulated', 'محاكاة') };
  const tag = k => `<span class="dtag ${k}">${TAG[k]}</span>`;
  const DIR = d => [t('N', 'ش'), t('NE', 'ش ق'), t('E', 'ق'), t('SE', 'ج ق'), t('S', 'ج'), t('SW', 'ج غ'), t('W', 'غ'), t('NW', 'ش غ')][Math.round(((d % 360) + 360) % 360 / 45) % 8];
  const SPN = { 'Chelonia mydas': t('Green turtle', 'السلحفاة الخضراء'), 'Dugong dugon': t('Dugong', 'بقرة البحر (الأطوم)'), 'Eretmochelys imbricata': t('Hawksbill turtle', 'السلحفاة صقرية المنقار'), 'Tursiops aduncus': t('Indo-Pacific bottlenose dolphin', 'الدلفين قاروري الأنف'), 'Sousa plumbea': t('Indian Ocean humpback dolphin', 'الدلفين أحدب الظهر'), 'Neophocaena phocaenoides': t('Finless porpoise', 'خنزير البحر عديم الزعانف'), 'Phalacrocorax nigrogularis': t('Socotra cormorant', 'غاق سقطرى') };
  const SPC = { 'Chelonia mydas': '#00a888', 'Dugong dugon': '#e76624', 'Phalacrocorax nigrogularis': '#d28e05' };
  let live = '';

  // ---------- sea state (Open-Meteo marine + weather; refreshed live when the network allows) ----------
  async function refresh() {
    try {
      for (const k of KEYS) {
        const b = R.buoys[k];
        const [m, w] = await Promise.all([
          fetch(`https://marine-api.open-meteo.com/v1/marine?latitude=${b.lat}&longitude=${b.lon}&current=sea_surface_temperature,wave_height,wave_direction,wave_period,ocean_current_velocity,ocean_current_direction&timezone=Asia%2FDubai`).then(r => r.json()),
          fetch(`https://api.open-meteo.com/v1/forecast?latitude=${b.lat}&longitude=${b.lon}&current=temperature_2m,wind_speed_10m,wind_direction_10m,wind_gusts_10m&timezone=Asia%2FDubai&wind_speed_unit=kn`).then(r => r.json())]);
        if (!m.current || !w.current) throw 0;
        R.sea[k].cur = m.current; R.sea[k].wx = w.current;
        const bb = S.buoys.find(x => x.id === BID[k]); if (bb) bb.wave = m.current.wave_height;
      }
      live = new Date().toTimeString().slice(0, 5); sea();
    } catch (e) { /* offline or blocked: keep the saved snapshot */ }
  }
  function sea() {
    const el = $('#seaCard'); if (!el) return;
    el.className = 'card seacard';
    el.innerHTML = `<div class="ch"><b>${t('Sea state now', 'حالة البحر الآن')}${tag('model')}</b><span class="muted small">${live ? t(`live from Open-Meteo · updated ${live}`, `مباشر من Open-Meteo · آخر تحديث ${live}`) : t(`Open-Meteo snapshot · ${R.fetched}`, `لقطة من Open-Meteo · ${R.fetched}`)}</span></div>
      <div class="seagrid">${KEYS.map(k => { const c = R.sea[k].cur, w = R.sea[k].wx, b = R.buoys[k]; return `<div class="seares"><h4>${RN[k]} <small>${t('at Buoy', 'عند العوامة')} ${BID[k]} · ${b.lat.toFixed(2)}° ${t('N', 'ش')}, ${b.lon.toFixed(2)}° ${t('E', 'ق')} · ${t('depth', 'العمق')} ${b.depth} ${t('m', 'م')} (GEBCO)</small></h4>
        <div class="seav"><span><b>${c.sea_surface_temperature} °C</b>${t('sea surface', 'حرارة سطح البحر')}</span><span><b>${c.wave_height} ${t('m', 'م')}</b>${t('waves from', 'أمواج من')} ${DIR(c.wave_direction)} · ${c.wave_period} ${t('s', 'ث')}</span><span><b>${(c.ocean_current_velocity * 1.944).toFixed(1)} ${t('kn', 'عقدة')}</b>${t('current to', 'تيار نحو')} ${DIR(c.ocean_current_direction)}</span><span><b>${Math.round(w.wind_speed_10m)} ${t('kn', 'عقدة')}</b>${t('wind from', 'رياح من')} ${DIR(w.wind_direction_10m)} · ${t('gusts', 'هبات')} ${Math.round(w.wind_gusts_10m)}</span><span><b>${w.temperature_2m} °C</b>${t('air', 'الهواء')}</span><span><b>${R.sea[k].sunrise} / ${R.sea[k].sunset}</b>${t('sunrise / sunset', 'الشروق / الغروب')}</span></div></div>`; }).join('')}</div>
      <p class="muted small">${t('The simulated turtle readings start from these real values, so the water temperature on the dashboard matches the sea today.', 'قراءات السلاحف المحاكاة تبدأ من هذه القيم الحقيقية، فتكون حرارة المياه في اللوحة قريبة من البحر اليوم.')}</p>`;
  }

  // ---------- map layers ----------
  const sub = $('#mapSub'); if (sub) sub.textContent = t('Official outlines and coastline: OpenStreetMap · depth: GEBCO · sightings: GBIF', 'الحدود الرسمية وخط الساحل: OpenStreetMap · الأعماق: GEBCO · المشاهدات: GBIF');
  map.createPane('depth').style.zIndex = 350;
  const dcol = d => d < 3 ? '#cfe9f2' : d < 6 ? '#9fd3e6' : d < 10 ? '#62b2d6' : d < 15 ? '#2f86bd' : '#1a5d92';
  const st = R.depth.step / 2, depthL = L.layerGroup(R.depth.pts.map(([la, lo, d]) => L.rectangle([[la - st, lo - st], [la + st, lo + st]], { pane: 'depth', stroke: false, fillColor: dcol(d), fillOpacity: .45, interactive: false })));
  const sightL = L.layerGroup();
  KEYS.forEach(k => Object.entries(R.species[k]).forEach(([sp, v]) => v.pts.forEach(([la, lo, y, m, ds]) => L.circleMarker([la, lo], { radius: sp === 'Chelonia mydas' ? 2.5 : 4, stroke: false, fillColor: SPC[sp] || '#e24d8b', fillOpacity: .85 }).bindTooltip(`${SPN[sp] || sp}<br>${y || ''}${m ? '-' + String(m).padStart(2, '0') : ''} · ${esc(ds)}`).addTo(sightL))));
  const RANGE = { km: 2 };
  const covL = L.layerGroup(), plan = L.layerGroup();
  const drawCov = () => { covL.clearLayers(); S.buoys.forEach(b => L.circle([b.lat, b.lon], { radius: RANGE.km * 1000, color: '#ffc83d', weight: 1.5, dashArray: '4 4', fill: false, interactive: false }).addTo(covL)); };
  const G = R.gfw, shipL = L.layerGroup();
  if (G) { const C = {}; KEYS.forEach(k => G.reserves[k].cells.forEach(([la, lo, n, ais]) => { const c = C[la + ',' + lo] || (C[la + ',' + lo] = [la, lo, 0, 0]); c[2] += n; if (!ais) c[3] += n; }));
    const mx = Math.log(1 + Math.max(...Object.values(C).map(c => c[2])));
    Object.values(C).forEach(([la, lo, n, d]) => L.rectangle([[la - .005, lo - .005], [la + .005, lo + .005]], { stroke: false, fillColor: '#e0344f', fillOpacity: .3 + .65 * Math.log(1 + n) / mx }).bindTooltip(`${n} ${t('radar ship detections', 'رصد سفن بالرادار')} · ${Math.round(d / n * 100)}% ${t('no AIS', 'بدون AIS')}<br>Global Fishing Watch · ${G.range.replace(',', ' → ')}`).addTo(shipL)); }
  drawCov(); depthL.addTo(map); covL.addTo(map); plan.addTo(map);
  const LAY = { depth: [depthL, t('Depth (GEBCO)', 'الأعماق (GEBCO)')], sight: [sightL, t('Real sightings (GBIF)', 'مشاهدات حقيقية (GBIF)')], ships: [shipL, t('Real ships, 12 months (radar)', 'سفن حقيقية، 12 شهراً (رادار)')], cov: [covL, t('Listening range', 'مدى الاستماع')] };
  const ctl = L.control({ position: 'bottomright' });
  ctl.onAdd = () => {
    const d = L.DomUtil.create('div', 'maplayers'); L.DomEvent.disableClickPropagation(d);
    d.innerHTML = `<b data-laytog role="button" tabindex="0">${t('Layers', 'الطبقات')} ▾</b>${Object.entries(LAY).map(([k, [l, n]]) => `<label><input type="checkbox" data-lay="${k}" ${map.hasLayer(l) ? 'checked' : ''}> ${n}</label>`).join('')}
      <div class="mlg" data-lg="depth"><i style="background:#cfe9f2"></i>0–3 <i style="background:#62b2d6"></i>6–10 <i style="background:#1a5d92"></i>15+ ${t('m', 'م')}</div>
      <div class="mlg" data-lg="ships" hidden><i style="background:#e0344f;opacity:.25"></i>${t('few', 'قليل')} <i style="background:#e0344f"></i>${t('many ships (1 km cells)', 'سفن كثيرة (خلايا 1 كم)')}</div>
      <div class="mlg" data-lg="sight" hidden><i style="background:#00a888"></i>${SPN['Chelonia mydas']} <i style="background:#e76624"></i>${SPN['Dugong dugon']} <i style="background:#d28e05"></i>${SPN['Phalacrocorax nigrogularis']}</div>
      <button class="btn sm" data-plan-tog>${t('Plan coverage', 'خطّط التغطية')}</button>`;
    const tog = d.querySelector('[data-laytog]'); tog.setAttribute('aria-expanded', 'false'); tog.onclick = tog.onkeydown = e => { if (e.type === 'keydown' && e.key !== 'Enter' && e.key !== ' ') return; e.preventDefault(); tog.setAttribute('aria-expanded', d.classList.toggle('open')); };
    d.addEventListener('change', e => { const k = e.target.dataset.lay; if (!k) return; e.target.checked ? LAY[k][0].addTo(map) : map.removeLayer(LAY[k][0]); const lg = d.querySelector(`[data-lg="${k}"]`); if (lg) lg.hidden = !e.target.checked; });
    return d;
  };
  ctl.addTo(map);

  // ---------- coverage planner: click the map to drop buoys, see how much of the reserve's water they hear ----------
  const inPoly = (la, lo, P) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [a1, o1] = P[i], [a2, o2] = P[j]; if ((a1 > la) !== (a2 > la) && lo < (o2 - o1) * (la - a1) / (a2 - a1) + o1) c = !c; } return c; };
  const kmd = (a, b, c, d) => Math.hypot((b - d) * 111.32 * Math.cos(a * Math.PI / 180), (a - c) * 110.57);
  const cell = la => (R.depth.step * 111.32 * Math.cos(la * Math.PI / 180)) * (R.depth.step * 110.57);
  const WATER = {}; KEYS.forEach(k => { WATER[k] = R.depth.pts.filter(([la, lo]) => inPoly(la, lo, R.mpa[k])); WATER[k].km2 = WATER[k].reduce((s, [la]) => s + cell(la), 0); });
  let planning = false; const placed = [];
  function coverage(k) {
    // Monte Carlo over each circle; a point heard by n buoys counts 1/n so overlaps are not double-counted
    const all = S.buoys.map(b => [b.lat, b.lon]).concat(placed), r = RANGE.km, N = 400; let km2 = 0;
    all.forEach(([la, lo]) => { for (let i = 0; i < N; i++) { const a = Math.random() * 2 * Math.PI, d = r * Math.sqrt(Math.random()), pla = la + d * Math.sin(a) / 110.57, plo = lo + d * Math.cos(a) / (111.32 * Math.cos(la * Math.PI / 180)); if (!inPoly(pla, plo, R.mpa[k])) continue; const n = all.filter(([x, y]) => kmd(pla, plo, x, y) <= r).length; km2 += Math.PI * r * r / N / n; } });
    const need = Math.ceil(WATER[k].km2 * 1.21 / (Math.PI * r * r)); // 1.21 = covering density of a hexagonal circle grid
    return { pct: Math.min(100, km2 / WATER[k].km2 * 100), km2, need };
  }
  const pbox = L.control({ position: 'bottomleft' });
  pbox.onAdd = () => { const d = L.DomUtil.create('div', 'planbox'); d.hidden = true; L.DomEvent.disableClickPropagation(d); return d; };
  pbox.addTo(map);
  function planUI() {
    const d = pbox.getContainer(); d.hidden = !planning; if (!planning) return;
    d.innerHTML = `<b>${t('Coverage planner', 'مخطِّط التغطية')}</b><p>${t('Click the sea to add a buoy (with its 4 turtles).', 'اضغط على البحر لإضافة عوامة (مع سلاحفها الأربع).')}</p>
      <label>${t('Listening range', 'مدى الاستماع')} <input type="range" min="1" max="5" step="0.5" value="${RANGE.km}" data-rng> <b>${RANGE.km} ${t('km', 'كم')}</b></label>
      <table>${KEYS.map(k => { const c = coverage(k); return `<tr><th>${RN[k]}</th><td>${c.pct.toFixed(1)}%<small>${Math.round(c.km2)} / ${Math.round(WATER[k].km2)} ${t('km² of water', 'كم² من المياه')}</small></td><td>${t('full cover', 'تغطية كاملة')}: <b>~${c.need}</b> ${t('buoys', 'عوامة')}</td></tr>`; }).join('')}</table>
      <p class="muted small">${t(`Buoys placed: ${placed.length} + 2 existing. Range is an assumption for engine noise in shallow water; water area from GEBCO depth inside the official outline.`, `عوامات مضافة: ${placed.length} + 2 موجودة. المدى افتراض لضجيج المحركات في المياه الضحلة؛ مساحة المياه من أعماق GEBCO داخل الحدود الرسمية.`)}</p>
      <button class="btn sm" data-plan-clear>${t('Clear', 'مسح')}</button> <button class="btn sm" data-plan-tog>${t('Close', 'إغلاق')}</button>`;
  }
  map.on('click', e => { if (!planning) return; placed.push([e.latlng.lat, e.latlng.lng]); L.circle(e.latlng, { radius: RANGE.km * 1000, color: '#ff6a52', weight: 1.5, fillOpacity: .12, interactive: false }).addTo(plan); L.circleMarker(e.latlng, { radius: 5, color: '#fff', weight: 2, fillColor: '#ff6a52', fillOpacity: 1, interactive: false }).addTo(plan); planUI(); });
  document.addEventListener('click', e => {
    if (e.target.closest('[data-plan-tog]')) { planning = !planning; map.getContainer().classList.toggle('planning', planning); planUI(); }
    else if (e.target.closest('[data-plan-clear]')) { placed.length = 0; plan.clearLayers(); planUI(); }
  });
  document.addEventListener('input', e => { if (!e.target.matches('[data-rng]')) return; RANGE.km = +e.target.value; drawCov(); plan.eachLayer(l => l.setRadius && l.options.fillOpacity === .12 && l.setRadius(RANGE.km * 1000)); planUI(); });

  // ---------- real ocean + species card (Reserve analytics) ----------
  function line(vals, w, h, col) {
    const lo = Math.min(...vals), hi = Math.max(...vals), sx = i => 6 + i * (w - 12) / (vals.length - 1), sy = v => h - 18 - (v - lo) / ((hi - lo) || 1) * (h - 30);
    return `<svg viewBox="0 0 ${w} ${h}" class="rline"><text x="6" y="10">${hi.toFixed(1)}</text><text x="6" y="${h - 4}">${lo.toFixed(1)}</text><polyline fill="none" stroke="${col}" stroke-width="2" points="${vals.map((v, i) => sx(i).toFixed(1) + ',' + sy(v).toFixed(1)).join(' ')}"/></svg>`;
  }
  const bars = mo => { const mx = Math.max(...mo, 1); return `<div class="mbars">${mo.map((v, i) => `<i style="height:${Math.round(v / mx * 100)}%" title="${i + 1}: ${v}"></i>`).join('')}</div>`; };
  function realBox() {
    const el = $('#realBox'); if (!el || el.dataset.done) return; el.dataset.done = 1;
    const sp = Object.keys(SPN);
    const ships = G ? `<div class="card shipcard"><div class="ch"><b>${t('Real ships inside the reserves, last 12 months', 'السفن الحقيقية داخل المحميات، آخر 12 شهراً')}${tag('real')}</b><span class="muted small">${t('Global Fishing Watch · Sentinel-1 radar detections matched to AIS', 'Global Fishing Watch · رصد رادار Sentinel-1 مطابق مع AIS')} · ${G.range.replace(',', ' → ')}</span><span class="legend"><i class="l" style="background:#257de0"></i>${t('with AIS', 'بـ AIS')} <i class="l" style="background:#ec4647"></i>${t('no AIS', 'بدون AIS')}</span></div>
      <div class="shipgrid">${KEYS.map(k => { const r = G.reserves[k], a = r.months.reduce((s, m) => s + m[1], 0), d = r.months.reduce((s, m) => s + m[2], 0), mx = Math.max(...r.months.map(m => m[1] + m[2]), 1); return `<div><h4>${RN[k]}</h4>
        <div class="shipk"><span><b>${a + d}</b>${t('radar ship detections', 'رصد سفن بالرادار')}</span><span class="bad"><b>${Math.round(d / ((a + d) || 1) * 100)}%</b>${t('had no AIS signal', 'بدون إشارة AIS')}</span><span><b>${r.vessels}</b>${t('named AIS vessels', 'سفينة معروفة بـ AIS')}</span></div>
        <div class="sbars">${r.months.map(([m, x, y]) => `<div title="${m}: ${x} AIS · ${y} ${t('no AIS', 'بدون AIS')}"><i class="d" style="height:${y / mx * 100}%"></i><i class="a" style="height:${x / mx * 100}%"></i><small>${m.slice(5)}</small></div>`).join('')}</div>
        <p class="small muted">${t('AIS vessels by type', 'سفن AIS حسب النوع')}: ${r.types.map(([ty, n]) => `${({ OTHER_NON_FISHING: t('service / supply', 'خدمة / إمداد'), CARGO: t('cargo', 'شحن'), PASSENGER: t('passenger', 'ركاب'), GEAR: t('fishing gear', 'معدات صيد'), UNKNOWN: t('unknown', 'غير معروف') })[ty] || ty} ${n}`).join(' · ')}</p>
        ${r.fishing && r.fishing.length ? `<p class="small"><b>${t('Fishing activity detected:', 'نشاط صيد مرصود:')}</b> ${r.fishing.map(([m, f, h, v]) => `${m} · ${t('flag', 'العلم')} ${f} · ${h} ${t('fishing hours', 'ساعة صيد')} · ${v} ${t('vessel', 'سفينة')}`).join('; ')}</p>` : ''}</div>`; }).join('')}</div>
      <p class="small"><b>${t('What this shows:', 'ماذا يعني هذا:')}</b> ${t('satellites see many ships inside the reserves that send no AIS identity. Radar passes only every few days and misses small boats, so the real number is higher. TurtleNet hears them in between, every day and night.', 'الأقمار الصناعية ترى سفناً كثيرة داخل المحميات لا ترسل هوية AIS. الرادار يمر كل بضعة أيام ولا يرى القوارب الصغيرة، فالعدد الحقيقي أكبر. TurtleNet يسمعها بين هذه المرات، ليلاً ونهاراً.')}</p></div>` : '';
    el.innerHTML = ships + `<div class="realgrid">
      <div class="card"><div class="ch"><b>${t('Real sea temperature, last 30 days', 'حرارة البحر الحقيقية، آخر 30 يوماً')}${tag('model')}</b><span class="muted small">${t('daily mean · Open-Meteo marine model', 'المتوسط اليومي · نموذج Open-Meteo البحري')}</span></div>
        ${KEYS.map(k => { const d = R.sea[k].daily, v = d.map(x => x[1]), wv = d.map(x => x[2]); return `<div class="rrow"><b>${RN[k]}</b><div>${line(v, 420, 90, '#338ced')}<small class="muted">${d[0][0]} → ${d[d.length - 1][0]} · ${t('mean', 'المتوسط')} ${(v.reduce((a, b) => a + b, 0) / v.length).toFixed(1)} °C · ${t('highest waves', 'أعلى موج')} ${Math.max(...wv)} ${t('m', 'م')}</small></div></div>`; }).join('')}</div>
      <div class="card"><div class="ch"><b>${t('Real marine-life records inside each reserve', 'سجلات حقيقية للحياة البحرية داخل كل محمية')}${tag('real')}</b><span class="muted small">GBIF · ${R.fetched.slice(0, 10)}</span></div>
        <table class="ztable"><thead><tr><th>${t('Species', 'النوع')}</th><th>${RN.marawah}</th><th>${RN.yasat}</th><th>${t('Months seen (all records)', 'أشهر الرصد (كل السجلات)')}</th></tr></thead><tbody>${sp.map(s => { const a = R.species.marawah[s], b = R.species.yasat[s], mo = a.months.map((x, i) => x + b.months[i]); return `<tr><td><i class="sw" style="background:${SPC[s] || '#e24d8b'}"></i>${SPN[s]} <small class="muted"><i>${s}</i></small></td><td>${a.total.toLocaleString('en')}</td><td>${b.total.toLocaleString('en')}</td><td>${a.total + b.total ? bars(mo) : '–'}</td></tr>`; }).join('')}</tbody></table>
        <p class="small"><b>${t('What this shows:', 'ماذا يعني هذا:')}</b> ${t('almost all public records are green turtles from one satellite-tracking study (Gulf Green Turtle Project 2016–2019) and seabird counts. There are 0 public dolphin records and only 2 dugong records inside both reserves. This is the data gap TurtleNet fills: continuous, located sightings from the water itself.', 'معظم السجلات العامة سلاحف خضراء من دراسة تتبع بالأقمار الصناعية (مشروع السلاحف الخضراء في الخليج 2016–2019) وأعداد طيور بحرية. لا يوجد أي سجل عام للدلافين، وسجلان فقط لأبقار البحر داخل المحميتين. هذه هي الفجوة التي يملؤها TurtleNet: رصد مستمر ومحدد الموقع من داخل المياه.')}</p></div></div>`;
  }

  // ---------- data sources (About) ----------
  function sources() {
    const el = $('#srcBox'); if (!el || el.dataset.done) return; el.dataset.done = 1;
    const rows = [
      ['real', t('Reserve boundaries', 'حدود المحميات'), 'OpenStreetMap (ODbL): Marawah Marine Biosphere Reserve, Al Yasat Marine Protected Area, operator EAD', 'https://www.openstreetmap.org/way/1327190396', t('Map outlines, zone and coverage maths', 'حدود الخريطة وحسابات المناطق والتغطية')],
      ['real', t('Coastline and islands', 'خط الساحل والجزر'), 'OpenStreetMap natural=coastline (ODbL)', 'https://osmdata.openstreetmap.de/', t('Map land', 'اليابسة في الخريطة')],
      ['real', t('Water depth', 'عمق المياه'), 'GEBCO 2020 grid, via OpenTopoData', 'https://www.gebco.net/', t('Depth layer, buoy spots (9 m), pod depths, water area', 'طبقة الأعماق ومواقع العوامات (9 م) وأعماق السلاحف ومساحة المياه')],
      ['model', t('Sea temperature, waves, currents, wind', 'حرارة البحر والأمواج والتيارات والرياح'), 'Open-Meteo Marine + Forecast API (ECMWF / Météo-France / Copernicus models)', 'https://open-meteo.com/en/docs/marine-weather-api', t('Sea-state card (live), 30-day chart, starting values of the simulation', 'بطاقة حالة البحر (مباشر) ومخطط 30 يوماً والقيم الأولى للمحاكاة')],
      ['real', t('Marine-life records', 'سجلات الحياة البحرية'), 'GBIF occurrence API: Gulf Green Turtle Project 2016–2019, eBird, iNaturalist', 'https://www.gbif.org/', t('Sightings layer, species table, seasons', 'طبقة المشاهدات وجدول الأنواع والمواسم')],
      ['real', t('Ship traffic (with and without AIS)', 'حركة السفن (بـ AIS وبدونه)'), 'Global Fishing Watch API: Sentinel-1 SAR vessel detections + AIS fishing effort, Dec 2025 – Nov 2026', 'https://globalfishingwatch.org/our-apis/', t('Ships map layer, vessel card in Reserve analytics', 'طبقة السفن في الخريطة وبطاقة السفن في التحليلات')],
      ['real', t('Speed limits', 'حدود السرعة'), 'Abu Dhabi Maritime Safety Map (2025)', 'https://www.admaritime.ae/', t('Speed rule, boat alerts', 'قاعدة السرعة وإنذارات القوارب')],
      ['real', t('Reserve facts', 'معلومات المحميات'), 'UNESCO MAB, Protected Planet (WDPA), MOCCAE', 'https://www.protectedplanet.net/', t('About page', 'صفحة عن المشروع')],
      ['sim', t('Turtle and buoy readings, boats, alerts, history', 'قراءات السلاحف والعوامات والقوارب والإنذارات والسجل'), t('TurtleNet simulation (the device is a prototype)', 'محاكاة TurtleNet (الجهاز نموذج أولي)'), '', t('Everything else', 'كل ما عدا ذلك')],
    ];
    el.innerHTML = `<b>${t('Data sources', 'مصادر البيانات')}</b><p class="muted small">${t(`Snapshot fetched ${R.fetched} (Gulf Standard Time). Tags on the dashboard: `, `اللقطة مأخوذة في ${R.fetched} (توقيت الخليج). العلامات في اللوحة: `)}${tag('real')} ${tag('model')} ${tag('sim')}</p>
      <table class="ztable srct"><thead><tr><th></th><th>${t('Data', 'البيانات')}</th><th>${t('Source', 'المصدر')}</th><th>${t('Used for', 'تُستخدم في')}</th></tr></thead><tbody>${rows.map(([k, w, s, u, f]) => `<tr><td>${tag(k)}</td><td><b>${w}</b></td><td>${u ? `<a href="${u}" target="_blank" rel="noopener">${esc(s)}</a>` : esc(s)}</td><td>${f}</td></tr>`).join('')}</tbody></table>`;
  }

  // ---------- incident report: print view (save as PDF from the print dialog) ----------
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-rep]'); if (!b || !window.TNAgent) return;
    const i = TNAgent.incidents.find(x => x.id === +b.dataset.rep); if (!i) return;
    const a = i.alert, p = S.podById((a.pod || '').split('·')[0]), ll = p ? S.podLatLon(p) : null, own = window.TNTeam && TNTeam.AG[i.owner];
    const STEP = { obs: t('Observed', 'رُصد'), think: t('Thinking', 'تحليل'), act: t('Action', 'إجراء'), ask: t('Approval needed', 'بحاجة لموافقة'), tool: t('Tool call', 'استدعاء أداة'), sugg: t('Suggestion', 'اقتراح') };
    $('#printArea').innerHTML = `<div class="rep" dir="${ar ? 'rtl' : 'ltr'}"><h1>TurtleNet · ${t('Incident report', 'تقرير حادثة')} #${i.id}</h1>
      <p><b>${esc(a.title)}</b></p><table>
      <tr><th>${t('When', 'الوقت')}</th><td>${new Date(a.t0 || Date.now()).toLocaleString(ar ? 'ar-AE-u-nu-latn' : 'en-GB')}</td></tr>
      <tr><th>${t('Where', 'الموقع')}</th><td>${ll ? `${ll[0].toFixed(5)}° N, ${ll[1].toFixed(5)}° E · ${esc(a.pod)}` : esc(a.pod || '')}</td></tr>
      <tr><th>${t('Evidence', 'الدليل')}</th><td>${esc(a.detail || '')}</td></tr>
      <tr><th>${t('Handled by', 'تعامل معها')}</th><td>${own ? esc(own.n) : ''} · ${t('planner', 'المخطِّط')}: ${i.planner === 'claude' ? 'Claude' : t('rule-based', 'قائم على القواعد')} · ${t('state', 'الحالة')}: ${esc(i.state)}</td></tr></table>
      ${a.photoHtml || ''}
      <h2>${t('Timeline', 'التسلسل الزمني')}</h2><ol>${i.steps.map(s => `<li><b>${s.t || ''} · ${STEP[s.type] || s.type}${window.TNTeam && TNTeam.AG[s.ag] ? ' · ' + esc(TNTeam.AG[s.ag].n) : ''}</b><br>${esc(s.text)}</li>`).join('')}</ol>
      ${i.summary ? `<h2>${t('Summary', 'الملخص')}</h2><p>${esc(i.summary)}</p><p><b>${t('Next step', 'الخطوة التالية')}:</b> ${esc(i.next)}</p>` : ''}
      ${i.draft ? `<h2>${t('Message', 'الرسالة')} → ${esc(i.to)}</h2><pre>${esc(i.draft)}</pre>` : ''}
      <p class="foot">${t('Prototype for the Tatweer Hackathon. Sensor data simulated; map, depth and sea state from real sources (see Data sources).', 'نموذج أولي لهاكاثون تطوير. بيانات الحساسات محاكاة؛ الخريطة والأعماق وحالة البحر من مصادر حقيقية (انظر مصادر البيانات).')}</p></div>`;
    window.print();
  });

  // one-line provenance notes on the pages whose numbers are mostly simulated
  const note = (sel, id, html) => { const el = $(sel); if (el && !$('#' + id)) el.insertAdjacentHTML('beforebegin', `<p class="muted small dnote" id="${id}">${html}</p>`); };
  note('#gk', 'nGlance', `${tag('sim')} ${t('Alert counts are from the live simulation.', 'أعداد الإنذارات من المحاكاة المباشرة.')}`);
  note('#zBody', 'nZones', `${tag('sim')} ${t('Turtle readings are simulated, starting from today\'s real sea temperature.', 'قراءات السلاحف محاكاة تبدأ من حرارة البحر الحقيقية اليوم.')} ${tag('real')} ${t('Buoy depth, outlines and map are real.', 'عمق العوامة والحدود والخريطة حقيقية.')}`);
  note('#anBody', 'nAn', `${tag('sim')} ${t('The cards below are simulated history,', 'البطاقات التالية سجل محاكى،')} ${t('except the last row:', 'ما عدا الصف الأخير:')} ${tag('model')}${tag('real')} ${t('real ocean and species data.', 'بيانات محيطات وأنواع حقيقية.')}`);
  function render() { const v = window.TNView ? TNView() : ''; if (v === 'overview') sea(); if (v === 'analytics') realBox(); if (v === 'about') sources(); }
  sea(); S.on(render); document.addEventListener('click', e => { if (e.target.closest('.nv,[data-view-go]')) setTimeout(render, 0); });
  refresh(); setInterval(refresh, 30 * 60 * 1000);
})();

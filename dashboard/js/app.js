(function () {
  const S = window.TNSim, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const LV = { y: t('Watch', 'مراقبة'), o: t('Likely', 'مرجّح'), r: t('Confirmed', 'مؤكَّد') };
  const MODE = m => ({ Normal: t('Normal', 'عادي'), Storm: t('Storm', 'عاصفة') }[m] || m);
  const titles = { overview: t('Overview', 'نظرة عامة'), sound: t('Sound Lab: boat or dolphin?', 'مختبر الصوت: قارب أم دلفين؟'), pods: t('Turtles and buoys', 'السلاحف والعوامات'), energy: t('Energy and power modes', 'الطاقة وأوضاعها'), test: t('User test', 'اختبار المستخدمين'), about: t('About TurtleNet', 'عن TurtleNet'), agent: t('Agents room', 'غرفة الوكلاء'), zones: t('Water and zones', 'المياه والمناطق'), analytics: t('Reserve analytics', 'تحليلات المحمية'), settings: t('Settings', 'الإعدادات'), 'ag-watch': t('Watch agent', 'وكيل المراقبة'), 'ag-fleet': t('Fleet agent', 'وكيل الأسطول'), 'ag-water': t('Water agent', 'وكيل المياه'), 'ag-reporter': t('Reporter agent', 'وكيل التقارير'), 'ag-maint': t('Maintenance agent', 'وكيل الصيانة'), 'ag-life': t('Life agent', 'وكيل الحياة البحرية') };
  let view = 'overview', selBuoy = 'A';
  // nav
  $$('.nv').forEach(b => b.onclick = () => show(b.dataset.view));
  function show(v) { view = v; $$('.nv').forEach(b => b.classList.toggle('active', b.dataset.view === v || (b.dataset.view === 'agent' && v.startsWith('ag-')))); $$('.view').forEach(s => s.classList.toggle('active', s.id === 'v-' + v)); $('#vtitle').textContent = titles[v]; if (v === 'overview') setTimeout(() => map.invalidateSize(), 50); render(); if (window.TNAgent) TNAgent.render(); if (window.TNZones) TNZones.render(); if (window.TNAnalytics) TNAnalytics.render(); if (window.TNTeam) TNTeam.render(); if (window.TNSettings && v === 'settings') TNSettings.render(); }
  $$('.scen button').forEach(b => b.onclick = () => { S.scenarios[b.dataset.scen](); if (b.dataset.scen !== 'storm' && view !== 'overview') show('overview'); });
  const clock = () => { $('#clock').textContent = new Date().toLocaleString(t('en-GB', 'ar-AE-u-nu-latn'), { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', second: '2-digit' }) + t(' · Al Dhafra, Abu Dhabi · ', ' · الظفرة، أبوظبي · ') + t(S.mode + ' mode', 'الوضع: ' + MODE(S.mode)); }; clock(); setInterval(clock, 1000);

  // map
  const map = L.map('map', { zoomControl: true, attributionControl: true, zoomSnap: 0.25 }).fitBounds([[23.95, 51.7], [24.78, 54.08]]);
  // nautical-chart base drawn locally (works offline): graticule, land, reserves
  map.attributionControl.setPrefix('<a href="https://leafletjs.com">Leaflet</a>').addAttribution(t('Coastline and reserve outlines: © OpenStreetMap contributors (ODbL) · depth: GEBCO', 'خط الساحل وحدود المحميات: © مساهمو OpenStreetMap (ODbL) · الأعماق: GEBCO'));
  const grat = L.layerGroup().addTo(map);
  for (let la = 23; la <= 26; la += 0.25) L.polyline([[la, 50], [la, 56]], { color: '#7fc8d8', weight: la % 1 ? .4 : .8, opacity: la % 1 ? .08 : .18, interactive: false }).addTo(grat);
  for (let lo = 50; lo <= 56; lo += 0.25) L.polyline([[22, lo], [27, lo]], { color: '#7fc8d8', weight: lo % 1 ? .4 : .8, opacity: lo % 1 ? .08 : .18, interactive: false }).addTo(grat);
  S.reserves.forEach(r => L.polygon(r.poly, { color: '#3ee0c4', weight: 1.6, dashArray: '5 5', fillColor: '#3ee0c4', fillOpacity: .1 }).addTo(map).bindTooltip(r.name, { sticky: true }));
  if (window.TN_LAND) {
    L.geoJSON(window.TN_LAND, { interactive: false, style: { color: '#fff4dc', weight: 1.2, fillColor: '#f2d9a6', fillOpacity: 1 } }).addTo(map);
  }
  [[t('Al Dhafra', 'الظفرة'), 23.75, 53.3], [t('Ruwais', 'الرويس'), 24.06, 52.72], [t('Abu Dhabi', 'أبوظبي'), 24.40, 54.42]].forEach(([n, la, lo]) => L.marker([la, lo], { interactive: false, icon: L.divIcon({ className: '', html: `<div class="landlab">${n}</div>` }) }).addTo(map));
  const pulse = c => L.divIcon({ className: '', html: `<div class="pulse ${c || ''}"></div>`, iconSize: [18, 18], iconAnchor: [9, 9] });
  map.on('popupopen', e => { const b = e.popup.getElement().querySelector('[data-zone]'); if (b) b.onclick = () => window.TNZones && TNZones.open(b.dataset.zone); });
  const bMarkers = {}; S.buoys.forEach(b => { bMarkers[b.id] = L.marker([b.lat, b.lon], { icon: pulse() }).addTo(map).bindPopup(''); });
  const pMarkers = {}; S.pods.forEach(p => { pMarkers[p.id] = L.circleMarker(S.podLatLon(p), { radius: 4, color: '#05141e', weight: 1.5, fillColor: '#3ee0c4', fillOpacity: 1 }).addTo(map).bindTooltip(p.id); });
  const aLayer = L.layerGroup().addTo(map);
  S.buoys.forEach(b => L.marker([b.lat, b.lon], { interactive: false, icon: L.divIcon({ className: '', iconSize: null, iconAnchor: [-24, 44], html: `<div class="maplab">${b.name.split(' · ')[1] || b.name}<small>${t(`Buoy ${b.id} · 4 pods`, `العوامة ${b.id} · 4 سلاحف`)}</small></div>` }) }).addTo(map));

  function kpi(el, items) { el.innerHTML = items.map(([v, l, c]) => `<div class="kpi ${c || ''}"><b>${v}</b><span>${l}</span></div>`).join(''); }
  function render() {
    const open = S.alerts.filter(a => a.status === 'open');
    const avg = k => (S.pods.reduce((s, p) => s + p[k], 0) / S.pods.length);
    if (view === 'overview') {
      kpi($('#kpis'), [[`${S.pods.length}/${S.pods.length}`, t('turtle pods online', 'سلاحف متصلة')], [open.length, t('alerts awaiting review', 'إنذارات بانتظار المراجعة'), open.length ? 'alert' : ''], [S.alerts.filter(a => a.kind === 'boat').length, t('vessel detections today', 'رصد سفن اليوم')], [avg('temp').toFixed(1) + ' °C', t('avg water temperature', 'متوسط حرارة الماء')], [Math.round(S.buoys.reduce((s, b) => s + b.battery, 0) / 2) + '%', t('buoy battery (avg)', 'بطارية العوامات (متوسط)')]]);
      $('#alertList').innerHTML = S.alerts.length ? S.alerts.map(a => `<div class="al ${a.level} ${a.status !== 'open' ? 'done' : ''}"><div class="row"><span class="tag ${a.level}">${LV[a.level]}</span><button class="gotag" data-go="${a.pod.split('·')[0]}">${a.pod}</button><span style="margin-left:auto">${a.time}</span></div><div class="t">${a.icon || ''}${a.title}</div><div class="d">${a.detail}<br>${(()=>{const p=S.podById(a.pod.split('·')[0]);if(!p)return '';const [la,lo]=S.podLatLon(p);return `📍 ${la.toFixed(4)}° N, ${lo.toFixed(4)}° E · `})()}${t('confidence', 'الثقة')} ${Math.round(a.conf * 100)}%</div>${a.extra || ''}${a.agentNote ? `<div class="agnote">${a.agentNote}</div>` : ''}${a.status === 'open' ? `<div class="btns"><button class="btn p" data-c="${a.id}">${a.kind === 'fault' ? (a.level === 'y' ? t('OK, seen', 'تمت المشاهدة') : t('Send repair team', 'أرسل فريق الصيانة')) : a.level === 'r' ? t('Send to EAD + Coast Guard', 'أرسل إلى هيئة البيئة + خفر السواحل') : t('Confirm', 'تأكيد')}</button><button class="btn" data-d="${a.id}">${t('Dismiss', 'رفض')}</button></div>` : `<span class="stamp ${a.status === 'sent' ? '' : 'void'}">${a.status === 'sent' ? (a.kind === 'fault' ? (a.level === 'y' ? t('Seen', 'شوهد') : t('Repair team sent', 'أُرسل فريق الصيانة')) : a.level === 'r' ? t('Sent to EAD + Coast Guard', 'أُرسل إلى هيئة البيئة + خفر السواحل') : t('Confirmed by ranger', 'أكّده حارس المحمية')) : t('Dismissed', 'مرفوض')}</span>`}</div>`).join('') : `<div class="empty">${t('No alerts right now. Run a demo scenario above to see how an alert arrives, is checked by a second turtle and confirmed by you.', 'لا توجد إنذارات الآن. شغّل سيناريو تجريبياً بالأعلى لترى كيف يصل الإنذار، وتتحقق منه سلحفاة ثانية، ثم تؤكده أنت.')}</div>`;
      $$('[data-c]').forEach(b => b.onclick = () => { const a = S.alerts.find(x => x.id == b.dataset.c); if (a.kind === 'fault') { a.status = 'sent'; a.by = 'ranger'; a.t1 = Date.now(); S.log_((a.level === 'y' ? t('Seen: ', 'شوهد: ') : t('Repair team sent: ', 'أُرسل فريق الصيانة: ')) + a.title); render(); return; } if (a.level === 'r') openMsg(a); else S.confirm(a.id); });
      $$('[data-d]').forEach(b => b.onclick = () => S.dismiss(+b.dataset.d));
      $('#log').innerHTML = S.log.slice(0, 40).map(l => `<div><span>${l.t}</span> ${l.msg}</div>`).join('');
      S.pods.forEach(p => pMarkers[p.id].setLatLng(S.podLatLon(p)).setStyle({ fillColor: p.lost ? '#ff5c70' : p.state.startsWith('Surfacing') ? '#ff9147' : '#3ee0c4' }));
      S.buoys.forEach(b => bMarkers[b.id].setPopupContent(`<b>${b.name}</b><br>${t('Battery', 'البطارية')} ${Math.round(b.battery)}% · ${t('waves', 'الأمواج')} ${b.wave} ${t('m', 'م')}<br>${t('4 pods · tether 40 m', '4 سلاحف · حبل 40 م')}<br><button class="linkb" data-zone="${b.id}1">${t('Open zone', 'افتح المنطقة')}</button>`));
      aLayer.clearLayers(); open.forEach(a => { const p = S.podById(a.pod.split('·')[0]); if (p) L.marker(S.podLatLon(p), { icon: pulse(a.level) }).addTo(aLayer).bindPopup(`<b>${a.title}</b><br>${a.detail}`); });
    }
    if (view === 'pods') renderPods();
    if (view === 'energy') renderEnergy();
  }
  S.on(render); window.TNShow = show; window.TNMap = map; window.TNView = () => view;

  function openMsg(a) {
    const p = S.podById(a.pod.split('·')[0]); const [la, lo] = p ? S.podLatLon(p) : [S.buoys[0].lat, S.buoys[0].lon];
    $('#mTitle').textContent = t('Red alert → EAD Marine Team + Coast Guard', 'إنذار أحمر ← الفريق البحري في هيئة البيئة - أبوظبي + خفر السواحل');
    const KIND = { boat: t('BOAT', 'قارب'), oil: t('OIL', 'زيت'), water: t('WATER', 'جودة المياه'), species: t('SPECIES', 'كائنات'), fault: t('FAULT', 'عطل') };
    $('#mBody').textContent = t(`TURTLENET ALERT (format advised by EAD experts)\nEvent type: ${a.kind.toUpperCase()} – ${a.title}\nCoordinates: ${la.toFixed(5)}° N, ${lo.toFixed(5)}° E (${p ? S.buoys.find(b => b.id === p.buoy).name : ''}, pod ${a.pod})\nDate and time: ${new Date().toLocaleString('en-GB')}\nDetection confidence: ${Math.round(a.conf * 100)}% · confirmed by dashboard operator\nSupporting sensor readings: ${a.detail}\nAttached: 30 s audio clip, sensor log, map link\n\nSent via TurtleNet (student prototype – demo message)`,
      `إنذار من TurtleNet (بالصيغة التي أوصى بها خبراء هيئة البيئة)\nنوع الحدث: ${KIND[a.kind] || a.kind} – ${a.title}\nالإحداثيات: ${la.toFixed(5)}° ش، ${lo.toFixed(5)}° ق (${p ? S.buoys.find(b => b.id === p.buoy).name : ''}، السلحفاة ${a.pod})\nالتاريخ والوقت: ${new Date().toLocaleString('ar-AE-u-nu-latn')}\nنسبة الثقة: ${Math.round(a.conf * 100)}% · أكّدها مشغّل اللوحة\nقراءات الحساسات الداعمة: ${a.detail}\nالمرفقات: مقطع صوتي 30 ثانية، سجل الحساسات، رابط الخريطة\n\nأُرسل عبر TurtleNet (نموذج طلابي أولي – رسالة تجريبية)`);
    $('#modal').classList.add('show'); $('#mOk').onclick = () => { S.confirm(a.id); $('#modal').classList.remove('show'); S.log_(t('Red alert sent to EAD + Coast Guard (demo)', 'أُرسل الإنذار الأحمر إلى هيئة البيئة + خفر السواحل (تجريبي)')); render(); };
  }
  $('#mClose').onclick = () => $('#modal').classList.remove('show');

  // pods
  function renderPods() { window.TNFleet && TNFleet.render(); }
  // energy
  function renderEnergy() {
    kpi($('#ekpis'), [[Math.round(S.solarW) + ' W', t('solar now', 'الطاقة الشمسية الآن')], [Math.round(S.loadW) + ' W', t('load now (buoy + 4 pods)', 'الحِمل الآن (العوامة + 4 سلاحف)')], [Math.round(S.solarToday) + ' Wh', t('produced today', 'المُنتَج اليوم')], [Math.round(S.usedToday) + ' Wh', t('used today', 'المُستهلَك اليوم')], [MODE(S.mode), t('power mode', 'وضع الطاقة'), S.mode === 'Storm' ? 'alert' : '']]);
    const c = $('#echart'); c.width = c.clientWidth; const g = c.getContext('2d'), W = c.width, H = c.height, pad = 34; g.clearRect(0, 0, W, H);
    g.strokeStyle = 'rgba(140,200,220,.1)'; g.fillStyle = '#93adb9'; g.font = t('12px Instrument, sans-serif', '12px "IBM Plex Sans Arabic", Tahoma, sans-serif');
    for (let h = 0; h <= 24; h += 3) { const x = pad + h / 24 * (W - pad - 10); g.beginPath(); g.moveTo(x, 10); g.lineTo(x, H - 22); g.stroke(); g.fillText(h + ':00', Math.min(x - 12, W - 36), H - 6); }
    for (let w = 0; w <= 200; w += 50) { const y = H - 22 - w / 200 * (H - 40); g.fillText(w + ' W', 2, y + 4); }
    const X = h => pad + h / 24 * (W - pad - 10), Y = w => H - 22 - w / 200 * (H - 40);
    g.beginPath(); for (let h = 0; h <= 24; h += .1) { const w = Math.max(0, Math.sin(Math.PI * (h - 6) / 12)) * 160; h ? g.lineTo(X(h), Y(w)) : g.moveTo(X(h), Y(w)); } g.lineTo(X(24), Y(0)); g.lineTo(X(0), Y(0)); g.fillStyle = 'rgba(244,195,79,.16)'; g.fill(); g.strokeStyle = '#f4c34f'; g.lineWidth = 2; g.stroke();
    g.strokeStyle = '#3ee0c4'; g.setLineDash([6, 4]); g.beginPath(); g.moveTo(X(0), Y(30)); g.lineTo(X(24), Y(30)); g.stroke(); g.setLineDash([]);
    const now = new Date(), hn = now.getHours() + now.getMinutes() / 60; g.strokeStyle = '#fff'; g.beginPath(); g.moveTo(X(hn), 10); g.lineTo(X(hn), H - 22); g.stroke();
    g.fillStyle = '#f4c34f'; g.fillText(t('solar production (~1,200 Wh/day)', 'الإنتاج الشمسي (~1,200 واط·ساعة/يوم)'), X(7), 22); g.fillStyle = '#3ee0c4'; g.fillText(t('average load ~30 W (~720 Wh/day: 4 pods × ~123 + buoy ~230)', 'متوسط الحِمل ~30 واط (~720 واط·ساعة/يوم)'), X(13.2), Y(30) - 6); g.fillStyle = '#fff'; g.fillText(t('now', 'الآن'), X(hn) + 4, 22);
    $('#budget').innerHTML = `<tr><th>${t('Item', 'البند')}</th><th>${t('Duty', 'التشغيل')}</th><th>${t('Wh/day', 'واط·ساعة/يوم')}</th></tr>` + [[t('Controller + IMU', 'المتحكم + وحدة القصور الذاتي'), t('always', 'دائماً'), 24], [t('2 hydrophones + DSP', 'هيدروفونان + معالج إشارة'), t('cycled 50%', 'دوري 50%'), 36], [t('Water probes (6)', 'مجسّات الماء (6)'), t('1 min / 10 min', 'دقيقة كل 10 دقائق'), 6], [t('Sonar', 'السونار'), t('20 s / 10 min', '20 ث كل 10 دقائق'), 12], [t('Thrusters', 'الدوافع'), t('~30 min/day', '~30 دقيقة/يوم'), 45], [t('Total per pod', 'المجموع لكل سلحفاة'), '', 123]].map(r => `<tr><td>${r[0]}</td><td>${r[1]}</td><td>${r[2]}</td></tr>`).join('');
  }

  // ---------- Sound Lab ----------
  const SAMPLES = window.TN_SAMPLES || [];
  $('#samples').innerHTML = SAMPLES.map((s, i) => `<button class="btn" data-s="${i}">${s.name}</button>`).join('') || `<span class="muted small">${t('No test clips loaded.', 'لا توجد مقاطع تجريبية.')}</span>`;
  $$('[data-s]').forEach(b => b.onclick = async () => { const s = SAMPLES[+b.dataset.s]; const buf = await (await fetch(s.file)).arrayBuffer(); $('#player').src = s.file; $('#srcinfo').textContent = s.credit || ''; analyseBuf(buf); });
  $('#file').onchange = async e => { const f = e.target.files[0]; if (!f) return; $('#player').src = URL.createObjectURL(f); $('#srcinfo').textContent = f.name; analyseBuf(await f.arrayBuffer()); };
  let rec = null;
  $('#rec').onclick = async () => {
    if (rec) { rec.stop(); return; }
    try { const st = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } }); const ch = []; rec = new MediaRecorder(st);
      rec.ondataavailable = e => ch.push(e.data); rec.onstop = async () => { st.getTracks().forEach(t => t.stop()); const bl = new Blob(ch); $('#player').src = URL.createObjectURL(bl); $('#srcinfo').textContent = t('Live recording', 'تسجيل مباشر'); rec = null; $('#rec span').textContent = t('Record from microphone / DIY hydrophone', 'تسجيل من الميكروفون / هيدروفون منزلي الصنع'); $('#rec').classList.remove('rec'); analyseBuf(await bl.arrayBuffer()); };
      rec.start(); $('#rec span').textContent = t('Stop recording', 'إيقاف التسجيل'); $('#rec').classList.add('rec'); setTimeout(() => rec && rec.state === 'recording' && rec.stop(), 10000);
    } catch (err) { $('#srcinfo').textContent = t('Microphone not available: ', 'الميكروفون غير متاح: ') + err.message; }
  };
  let last = null;
  async function analyseBuf(ab) {
    $('#rlabel').textContent = t('Analysing…', 'جارٍ التحليل…'); $('#rlabel').className = 'rlabel';
    const ctx = new (window.AudioContext || window.webkitAudioContext)(); let audio;
    try { audio = await ctx.decodeAudioData(ab.slice(0)); } catch (e) { $('#rlabel').textContent = t('Could not read this audio file', 'تعذّرت قراءة هذا الملف الصوتي'); return; }
    const ch0 = audio.getChannelData(0); const maxLen = Math.min(ch0.length, audio.sampleRate * 30); const x = ch0.slice(0, maxLen);
    if (audio.numberOfChannels > 1) { const c1 = audio.getChannelData(1); for (let i = 0; i < maxLen; i++) x[i] = (x[i] + c1[i]) / 2; }
    const r = TNClassifier.classify(x, audio.sampleRate); last = r; ctx.close();
    const names = { boat: r.kind === 'smallboat' ? t('Possible small boat', 'قارب صغير محتمل') : t('Boat engine', 'محرك قارب'), dolphin: r.kind === 'clicks' ? t('Likely dolphin clicks', 'نقرات دلافين محتملة') : t('Dolphin whistles', 'صفير دلافين'), ambient: t('Ambient sea noise', 'ضجيج البحر المحيط'), 'boat+dolphin': t('Boat near dolphins', 'قارب قرب الدلافين') };
    $('#rlabel').textContent = names[r.label]; $('#rlabel').className = 'rlabel ' + (r.label === 'boat+dolphin' ? 'both' : r.label);
    $('#rbar').style.width = Math.round(r.confidence * 100) + '%'; $('#rconf').textContent = Math.round(r.confidence * 100) + t('% confidence', '% ثقة'); $('#rwhy').textContent = r.why;
    const f = r.features; $('#bands').innerHTML = `<div><b>${Math.round(f.lowShare * 100)}%</b><span>${t('energy 50–1000 Hz (engines)', 'طاقة 50–1000 هرتز (محركات)')}</span></div><div><b>${Math.round(f.midShare * 100)}%</b><span>${t('energy 1–4.5 kHz', 'طاقة 1–4.5 كيلوهرتز')}</span></div><div><b>${Math.round(f.highShare * 100)}%</b><span>${t('energy 5–20 kHz (whistles)', 'طاقة 5–20 كيلوهرتز (صفير)')}</span></div>`;
    $('#sendDet').disabled = r.label === 'ambient'; drawSpec(r.spec, f.sr);
  }
  $('#sendDet').onclick = () => { if (!last) return; const map_ = { boat: ['y', 'boat', last.kind === 'smallboat' ? t('Possible vessel activity (sound only, needs confirmation)', 'نشاط قارب محتمل (من الصوت فقط، يحتاج تأكيد)') : t('Engine detected by Sound Lab AI', 'رصد مختبر الصوت محركاً'), t('Marawah · Pod A2 · classified from recording', 'مروّح · السلحفاة A2 · صُنّف من التسجيل')], dolphin: ['y', 'species', t('Dolphins detected (logged)', 'رُصدت دلافين (سُجّلت)'), t('Marawah · Pod A2 · whistles logged to research archive', 'مروّح · السلحفاة A2 · سُجّل الصفير في أرشيف الأبحاث')], 'boat+dolphin': ['o', 'boat', t('Vessel close to dolphins', 'سفينة قريبة من الدلافين'), t('Marawah · Pod A2 · engine + whistles in same clip · collision / disturbance risk', 'مروّح · السلحفاة A2 · محرك + صفير في المقطع نفسه · خطر اصطدام / إزعاج')] }[last.label];
    S.addAlert({ level: map_[0], kind: map_[1], pod: 'A2', title: map_[2], detail: map_[3] + ' · ' + last.why, conf: last.confidence }); show('overview'); };
  const STOPS = [[0, [2, 15, 19]], [.3, [8, 58, 70]], [.55, [60, 198, 180]], [.8, [234, 223, 200]], [1, [255, 138, 61]]];
  function cmap(v) { for (let i = 1; i < STOPS.length; i++) if (v <= STOPS[i][0]) { const [a, ca] = STOPS[i - 1], [b, cb] = STOPS[i], t = (v - a) / (b - a); return ca.map((q, k) => q + (cb[k] - q) * t); } return STOPS[STOPS.length - 1][1]; }
  function drawSpec(spec, sr) {
    const c = $('#spec'); c.width = c.clientWidth; const g = c.getContext('2d'), W = c.width, H = c.height; g.fillStyle = '#020f13'; g.fillRect(0, 0, W, H);
    const fr = spec.frames, bh = spec.binHz, fmin = 30, fmax = Math.min(22000, sr / 2), lmin = Math.log10(fmin), lmax = Math.log10(fmax);
    let mx = 1e-9; fr.forEach(m => { for (let k = 1; k < m.length; k++) if (m[k] > mx) mx = m[k]; });
    const img = g.createImageData(W, H - 18);
    for (let x = 0; x < W; x++) { const m = fr[Math.min(fr.length - 1, Math.floor(x / W * fr.length))];
      for (let y = 0; y < H - 18; y++) { const fq = Math.pow(10, lmax - y / (H - 18) * (lmax - lmin)); const k = Math.min(m.length - 1, Math.round(fq / bh)); const db = 20 * Math.log10(m[k] / mx + 1e-9); const v = Math.pow(Math.max(0, Math.min(1, (db + 72) / 72)), 1.7); const c = cmap(v);
        const i = (y * W + x) * 4; img.data[i] = c[0]; img.data[i + 1] = c[1]; img.data[i + 2] = c[2]; img.data[i + 3] = 255; } }
    g.putImageData(img, 0, 0);
    const Yf = f => (lmax - Math.log10(f)) / (lmax - lmin) * (H - 18);
    g.font = t('12px Instrument, sans-serif', '12px "IBM Plex Sans Arabic", Tahoma, sans-serif'); [[50, 1000, 'rgba(255,138,61,.9)', t('engine band', 'نطاق المحرك')], [5000, 20000, 'rgba(111,224,207,.9)', t('whistle band', 'نطاق الصفير')]].forEach(([a, b, col, t]) => { if (a > fmax) return; g.strokeStyle = col; g.setLineDash([4, 4]); g.strokeRect(1, Yf(Math.min(b, fmax)), W - 2, Yf(a) - Yf(Math.min(b, fmax))); g.setLineDash([]); g.fillStyle = 'rgba(2,15,19,.8)'; g.fillRect(W - 92, Yf(Math.min(b, fmax)) + 2, 88, 16); g.fillStyle = col; g.fillText(t, W - 86, Yf(Math.min(b, fmax)) + 14); });
    [100, 1000, 5000, 10000, 20000].forEach(f => { if (f < fmax) { g.fillStyle = 'rgba(2,15,19,.8)'; g.fillRect(2, Yf(f) - 8, 50, 16); g.fillStyle = '#eadfc8'; } if (f < fmax) g.fillText(f >= 1000 ? f / 1000 + t(' kHz', ' ك.هرتز') : f + t(' Hz', ' هرتز'), 4, Yf(f) + 4); });
  }

  // ---------- User test ----------
  const TASKS = [t('Find the red/orange alert on the map and confirm it', 'ابحث عن الإنذار الأحمر/البرتقالي على الخريطة وأكّده'), t('Open Sound Lab and identify a boat or dolphin clip', 'افتح مختبر الصوت وتعرّف على مقطع قارب أو دلفين'), t('Find which turtle pod has the lowest oxygen', 'اعثر على السلحفاة ذات أقل نسبة أكسجين')];
  let tStart = null, tDone = [];
  $('#tStart').onclick = () => { tStart = Date.now(); tDone = TASKS.map(() => null); renderTasks(); S.scenarios.boat(); };
  function renderTasks() { $('#tTasks').innerHTML = TASKS.map((task, i) => `<div class="tt ${tDone[i] ? 'okk' : ''}"><b>${i + 1}.</b> ${task}<span class="tm">${tDone[i] ? (tDone[i] / 1000).toFixed(0) + t(' s', ' ث') : ''}</span><button class="btn" data-t="${i}">${tDone[i] ? t('Done', 'تم') : t('Mark done', 'تعليم كمنجز')}</button></div>`).join(''); $$('[data-t]').forEach(b => b.onclick = () => { if (!tStart) return; tDone[+b.dataset.t] = Date.now() - tStart; renderTasks(); }); }
  const load = () => JSON.parse(localStorage.getItem('tn_tests') || '[]');
  function renderT() { const d = load(); $('#tTable').innerHTML = `<tr>${[t('Date', 'التاريخ'), t('Tester', 'المختبِر'), t('Role', 'الدور'), t('Task 1', 'المهمة 1'), t('Task 2', 'المهمة 2'), t('Task 3', 'المهمة 3'), t('Rating', 'التقييم'), t('Comment', 'تعليق')].map(h => `<th>${h}</th>`).join('')}</tr>` + d.map(r => `<tr><td>${r.date}</td><td>${r.name}</td><td>${r.role}</td>${r.times.map(t => `<td class="${t == null ? 'no-t' : 'ok-t'}">${t == null ? window.t('Not done', 'لم تُنجز') : window.t('Done in ', 'أُنجزت في ') + Math.round(t / 1000) + window.t(' s', ' ث')}</td>`).join('')}<td>${r.rate}</td><td>${r.note}</td></tr>`).join(''); }
  $('#tSave').onclick = () => { const d = load(); d.push({ date: new Date().toLocaleString('en-GB'), name: $('#tName').value || t('Tester', 'مختبِر'), role: $('#tRole').value, times: tDone.length ? tDone : [null, null, null], rate: $('#tRate').value, note: $('#tNote').value }); localStorage.setItem('tn_tests', JSON.stringify(d)); renderT(); };
  $('#tCsv').onclick = () => { const d = load(); const csv = 'date,tester,role,task1_s,task2_s,task3_s,rating,comment\n' + d.map(r => [r.date, r.name, r.role, ...r.times.map(t => t == null ? '' : Math.round(t / 1000)), r.rate, r.note].map(v => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\n'); const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' })); a.download = 'turtlenet-user-tests.csv'; a.click(); };
  $('#tClear').onclick = () => { localStorage.removeItem('tn_tests'); renderT(); };
  renderT();

  S.seed(); S.ready = true; setInterval(S.tick, 5000); render();
  const h = location.hash.slice(1); if (titles[h]) show(h);
  addEventListener('hashchange', () => { const v = location.hash.slice(1); if (titles[v]) show(v); });
})();

(function () {
  const S = window.TNSim, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const LV = { y: 'Watch', o: 'Likely', r: 'Confirmed' };
  const titles = { overview: 'Overview', sound: 'Sound Lab: boat or dolphin?', pods: 'Turtle pods', energy: 'Energy and power modes', test: 'User test', about: 'About TurtleNet' };
  let view = 'overview', selBuoy = 'A';
  // nav
  $$('.nv').forEach(b => b.onclick = () => show(b.dataset.view));
  function show(v) { view = v; $$('.nv').forEach(b => b.classList.toggle('active', b.dataset.view === v)); $$('.view').forEach(s => s.classList.toggle('active', s.id === 'v-' + v)); $('#vtitle').textContent = titles[v]; if (v === 'overview') setTimeout(() => map.invalidateSize(), 50); render(); }
  $$('.scen button').forEach(b => b.onclick = () => { S.scenarios[b.dataset.scen](); if (b.dataset.scen !== 'storm' && view !== 'overview') show('overview'); });
  setInterval(() => { $('#clock').textContent = new Date().toLocaleString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', second: '2-digit' }) + ', Al Dhafra, Abu Dhabi. ' + S.mode + ' mode'; }, 1000);

  // map
  const map = L.map('map', { zoomControl: true, attributionControl: true, zoomSnap: 0.25 }).fitBounds([[23.95, 51.7], [24.7, 54.0]]);
  // nautical-chart base drawn locally (works offline): graticule, land, reserves
  map.attributionControl.setPrefix('<a href="https://leafletjs.com">Leaflet</a>').addAttribution('Coastline: world-geojson (simplified)');
  const grat = L.layerGroup().addTo(map);
  for (let la = 23; la <= 26; la += 0.25) L.polyline([[la, 50], [la, 56]], { color: '#bfe9ff', weight: la % 1 ? .4 : .8, opacity: la % 1 ? .10 : .2, interactive: false }).addTo(grat);
  for (let lo = 50; lo <= 56; lo += 0.25) L.polyline([[22, lo], [27, lo]], { color: '#bfe9ff', weight: lo % 1 ? .4 : .8, opacity: lo % 1 ? .10 : .2, interactive: false }).addTo(grat);
  S.reserves.forEach(r => L.polygon(r.poly, { color: '#5ff5df', weight: 2, dashArray: '6 6', fillColor: '#00d9c0', fillOpacity: .2 }).addTo(map).bindTooltip(r.name, { sticky: true }));
  if (window.TN_LAND) {
    L.geoJSON(window.TN_LAND, { interactive: false, style: { color: '#5ff5df', weight: 7, opacity: .22, fill: false } }).addTo(map);
    L.geoJSON(window.TN_LAND, { interactive: false, style: { color: '#fff4dc', weight: 1.2, fillColor: '#f2d9a6', fillOpacity: 1 } }).addTo(map);
  }
  [['Al Dhafra', 23.75, 53.3], ['Ruwais', 24.06, 52.72], ['Abu Dhabi', 24.40, 54.42]].forEach(([n, la, lo]) => L.marker([la, lo], { interactive: false, icon: L.divIcon({ className: '', html: `<div class="landlab">${n}</div>` }) }).addTo(map));
  const pulse = c => L.divIcon({ className: '', html: `<div class="pulse ${c || ''}"></div>`, iconSize: [18, 18], iconAnchor: [9, 9] });
  const bMarkers = {}; S.buoys.forEach(b => { bMarkers[b.id] = L.marker([b.lat, b.lon], { icon: pulse() }).addTo(map).bindPopup(''); });
  const pMarkers = {}; S.pods.forEach(p => { pMarkers[p.id] = L.circleMarker(S.podLatLon(p), { radius: 4, color: '#031a33', weight: 1.5, fillColor: '#ffc94a', fillOpacity: 1 }).addTo(map).bindTooltip(p.id); });
  const aLayer = L.layerGroup().addTo(map);
  S.buoys.forEach(b => L.marker([b.lat, b.lon], { interactive: false, icon: L.divIcon({ className: '', iconSize: null, iconAnchor: [-24, 44], html: `<div class="maplab">${b.name.split(' · ')[1] || b.name}<small>Buoy ${b.id} · 4 pods</small></div>` }) }).addTo(map));

  function kpi(el, items) { el.innerHTML = items.map(([v, l, c]) => `<div class="kpi ${c || ''}"><b>${v}</b><span>${l}</span></div>`).join(''); }
  function render() {
    const open = S.alerts.filter(a => a.status === 'open');
    const avg = k => (S.pods.reduce((s, p) => s + p[k], 0) / S.pods.length);
    if (view === 'overview') {
      kpi($('#kpis'), [[`${S.pods.length}/${S.pods.length}`, 'turtle pods online'], [open.length, 'alerts awaiting review', open.length ? 'alert' : ''], [S.alerts.filter(a => a.kind === 'boat').length, 'vessel detections today'], [avg('temp').toFixed(1) + ' °C', 'avg water temperature'], [Math.round(S.buoys.reduce((s, b) => s + b.battery, 0) / 2) + '%', 'buoy battery (avg)']]);
      $('#alertList').innerHTML = S.alerts.length ? S.alerts.map(a => `<div class="al ${a.level} ${a.status !== 'open' ? 'done' : ''}"><div class="row"><span class="tag ${a.level}">${LV[a.level]}</span><span>${a.pod}</span><span style="margin-left:auto">${a.time}</span></div><div class="t">${a.title}</div><div class="d">${a.detail}<br>confidence ${Math.round(a.conf * 100)}%</div>${a.status === 'open' ? `<div class="btns"><button class="btn p" data-c="${a.id}">${a.level === 'r' ? 'Send to EAD + Coast Guard' : 'Confirm'}</button><button class="btn" data-d="${a.id}">Dismiss</button></div>` : `<div class="row" style="margin-top:6px">${a.status === 'sent' ? '✓ sent to EAD + Coast Guard' : 'closed'}</div>`}</div>`).join('') : '<div class="muted">No alerts right now. Pick a demo scenario above to see how one arrives.</div>';
      $$('[data-c]').forEach(b => b.onclick = () => { const a = S.alerts.find(x => x.id == b.dataset.c); if (a.level === 'r') openMsg(a); else S.confirm(a.id); });
      $$('[data-d]').forEach(b => b.onclick = () => S.dismiss(+b.dataset.d));
      $('#log').innerHTML = S.log.slice(0, 40).map(l => `<div><span>${l.t}</span> ${l.msg}</div>`).join('');
      S.pods.forEach(p => pMarkers[p.id].setLatLng(S.podLatLon(p)).setStyle({ fillColor: p.state.startsWith('Surfacing') ? '#ff5f7e' : '#ffc94a' }));
      S.buoys.forEach(b => bMarkers[b.id].setPopupContent(`<b>${b.name}</b><br>Battery ${Math.round(b.battery)}% · waves ${b.wave} m<br>4 pods · tether 40 m`));
      aLayer.clearLayers(); open.forEach(a => { const p = S.podById(a.pod.split('·')[0]); if (p) L.marker(S.podLatLon(p), { icon: pulse(a.level) }).addTo(aLayer).bindPopup(`<b>${a.title}</b><br>${a.detail}`); });
    }
    if (view === 'pods') renderPods();
    if (view === 'energy') renderEnergy();
  }
  S.on(render);

  function openMsg(a) {
    const p = S.podById(a.pod.split('·')[0]); const [la, lo] = p ? S.podLatLon(p) : [S.buoys[0].lat, S.buoys[0].lon];
    $('#mTitle').textContent = 'Red alert → EAD Marine Team + Coast Guard';
    $('#mBody').textContent = `TURTLENET RED ALERT\nType: ${a.kind.toUpperCase()} – ${a.title}\nWhere: ${la.toFixed(5)}° N, ${lo.toFixed(5)}° E (${p ? S.buoys.find(b => b.id === p.buoy).name : ''}, pod ${a.pod})\nTime: ${new Date().toLocaleString('en-GB')}\nEvidence: ${a.detail}\nConfidence: ${Math.round(a.conf * 100)}% · confirmed by dashboard operator\nAttached: 30 s audio clip, sensor log, map link\n\nSent via TurtleNet (student prototype – demo message)`;
    $('#modal').classList.add('show'); $('#mOk').onclick = () => { S.confirm(a.id); $('#modal').classList.remove('show'); S.log_('Red alert sent to EAD + Coast Guard (demo)'); render(); };
  }
  $('#mClose').onclick = () => $('#modal').classList.remove('show');

  // pods
  function renderPods() {
    $('#buoySel').innerHTML = S.buoys.map(b => `<button class="btn ${b.id === selBuoy ? 'p' : ''}" data-b="${b.id}">${b.name}</button>`).join('');
    $$('[data-b]').forEach(x => x.onclick = () => { selBuoy = x.dataset.b; renderPods(); });
    const ps = S.pods.filter(p => p.buoy === selBuoy);
    let svg = '<circle r="100" fill="none" stroke="rgba(234,223,200,.16)" stroke-dasharray="3 4"/><circle r="66" fill="none" stroke="rgba(234,223,200,.16)" stroke-dasharray="3 4"/><circle r="33" fill="none" stroke="rgba(234,223,200,.16)" stroke-dasharray="3 4"/><text x="3" y="-102" fill="#93aaa6" font-size="8">35 m</text>';
    svg += '<circle r="9" fill="#f5c451" stroke="#041b22" stroke-width="2"/><text x="12" y="4" fill="#eadfc8" font-size="9">buoy</text>';
    ps.forEach(p => { const x = Math.cos(p.ang) * p.dist / 35 * 100, y = -Math.sin(p.ang) * p.dist / 35 * 100; const c = p.state.startsWith('Surfacing') ? '#ff8a3d' : '#6fe0cf';
      svg += `<line x1="0" y1="0" x2="${x}" y2="${y}" stroke="#ff8a3d" stroke-width="1.2" opacity=".7"/><circle cx="${x}" cy="${y}" r="7" fill="${c}" stroke="#041b22" stroke-width="1.5"/><text x="${x + 9}" y="${y + 3}" fill="#eadfc8" font-size="9">${p.id}</text>`; });
    $('#radar').innerHTML = svg;
    const w = (v, lo, hi) => (v < lo || v > hi) ? 'warn' : '';
    $('#podCards').innerHTML = ps.map(p => `<div class="pc"><h4>Pod ${p.id}<span class="pill ${p.state.startsWith('Surfacing') ? 'warn' : p.state.startsWith('Resting') ? '' : 'ok'}">${p.state}</span></h4>
      <div class="mx"><div><b>${p.depth.toFixed(1)} m</b><span>depth</span></div><div><b>${p.dist.toFixed(0)} m</b><span>from buoy</span></div><div><b>${Math.round(p.battery)}%</b><span>backup battery</span></div><div class="${p.ri > 1.4 ? 'warn' : ''}"><b>${p.ri.toFixed(3)}</b><span>refractive idx</span></div>
      <div class="${w(p.temp, 18, 33)}"><b>${p.temp.toFixed(1)}°</b><span>temp °C</span></div><div class="${w(p.sal, 38, 44)}"><b>${p.sal.toFixed(1)}</b><span>salinity PSU</span></div><div class="${w(p.do, 4.5, 9)}"><b>${p.do.toFixed(1)}</b><span>O₂ mg/L</span></div><div class="${w(p.chl, 0, 5)}"><b>${p.chl.toFixed(1)}</b><span>chlorophyll µg/L</span></div>
      <div><b>${p.ph.toFixed(2)}</b><span>pH</span></div><div class="${w(p.turb, 0, 10)}"><b>${p.turb.toFixed(1)}</b><span>turbidity NTU</span></div><div class="${p.uv > 10 ? 'warn' : ''}"><b>${p.uv.toFixed(0)}</b><span>UV fluor.</span></div><div><b>2</b><span>hydrophones</span></div></div>
      <canvas class="spark" data-p="${p.id}" width="300" height="40"></canvas><div class="muted small">temperature (teal) · oxygen (orange), last 5 min</div></div>`).join('');
    $$('canvas.spark').forEach(c => { const p = S.podById(c.dataset.p), g = c.getContext('2d'); g.clearRect(0, 0, 300, 40);
      const line = (arr, col) => { if (arr.length < 2) return; const mn = Math.min(...arr) - .05, mx = Math.max(...arr) + .05; g.strokeStyle = col; g.lineWidth = 1.6; g.beginPath(); arr.forEach((v, i) => { const x = i / (arr.length - 1) * 298 + 1, y = 38 - (v - mn) / (mx - mn) * 36; i ? g.lineTo(x, y) : g.moveTo(x, y); }); g.stroke(); };
      line(p.hist.temp, '#0a9e90'); line(p.hist.do, '#f0603f'); });
  }
  // energy
  function renderEnergy() {
    kpi($('#ekpis'), [[Math.round(S.solarW) + ' W', 'solar now'], [Math.round(S.loadW) + ' W', 'load now (buoy + 4 pods)'], [Math.round(S.solarToday) + ' Wh', 'produced today'], [Math.round(S.usedToday) + ' Wh', 'used today'], [S.mode, 'power mode', S.mode === 'Storm' ? 'alert' : '']]);
    const c = $('#echart'); c.width = c.clientWidth; const g = c.getContext('2d'), W = c.width, H = c.height, pad = 34; g.clearRect(0, 0, W, H);
    g.strokeStyle = 'rgba(234,223,200,.16)'; g.fillStyle = '#93aaa6'; g.font = '12px Instrument, sans-serif';
    for (let h = 0; h <= 24; h += 3) { const x = pad + h / 24 * (W - pad - 10); g.beginPath(); g.moveTo(x, 10); g.lineTo(x, H - 22); g.stroke(); g.fillText(h + ':00', Math.min(x - 12, W - 36), H - 6); }
    for (let w = 0; w <= 200; w += 50) { const y = H - 22 - w / 200 * (H - 40); g.fillText(w + ' W', 2, y + 4); }
    const X = h => pad + h / 24 * (W - pad - 10), Y = w => H - 22 - w / 200 * (H - 40);
    g.beginPath(); for (let h = 0; h <= 24; h += .1) { const w = Math.max(0, Math.sin(Math.PI * (h - 6) / 12)) * 160; h ? g.lineTo(X(h), Y(w)) : g.moveTo(X(h), Y(w)); } g.lineTo(X(24), Y(0)); g.lineTo(X(0), Y(0)); g.fillStyle = 'rgba(255,201,74,.25)'; g.fill(); g.strokeStyle = '#f5c451'; g.lineWidth = 2; g.stroke();
    g.strokeStyle = '#6fe0cf'; g.setLineDash([6, 4]); g.beginPath(); g.moveTo(X(0), Y(30)); g.lineTo(X(24), Y(30)); g.stroke(); g.setLineDash([]);
    const now = new Date(), hn = now.getHours() + now.getMinutes() / 60; g.strokeStyle = '#fff'; g.beginPath(); g.moveTo(X(hn), 10); g.lineTo(X(hn), H - 22); g.stroke();
    g.fillStyle = '#f5c451'; g.fillText('solar production (~1,200 Wh/day)', X(7), 22); g.fillStyle = '#6fe0cf'; g.fillText('average load ~30 W (~720 Wh/day: 4 pods × ~123 + buoy ~230)', X(13.2), Y(30) - 6); g.fillStyle = '#fff'; g.fillText('now', X(hn) + 4, 22);
    $('#budget').innerHTML = '<tr><th>Item</th><th>Duty</th><th>Wh/day</th></tr>' + [['Controller + IMU', 'always', 24], ['2 hydrophones + DSP', 'cycled 50%', 36], ['Water probes (6)', '1 min / 10 min', 6], ['Sonar', '20 s / 10 min', 12], ['Thrusters', '~30 min/day', 45], ['Total per pod', '', 123]].map(r => `<tr><td>${r[0]}</td><td>${r[1]}</td><td>${r[2]}</td></tr>`).join('');
  }

  // ---------- Sound Lab ----------
  const SAMPLES = window.TN_SAMPLES || [];
  $('#samples').innerHTML = SAMPLES.map((s, i) => `<button class="btn" data-s="${i}">${s.name}</button>`).join('') || '<span class="muted small">No test clips loaded.</span>';
  $$('[data-s]').forEach(b => b.onclick = async () => { const s = SAMPLES[+b.dataset.s]; const buf = await (await fetch(s.file)).arrayBuffer(); $('#player').src = s.file; $('#srcinfo').textContent = s.credit || ''; analyseBuf(buf); });
  $('#file').onchange = async e => { const f = e.target.files[0]; if (!f) return; $('#player').src = URL.createObjectURL(f); $('#srcinfo').textContent = f.name; analyseBuf(await f.arrayBuffer()); };
  let rec = null;
  $('#rec').onclick = async () => {
    if (rec) { rec.stop(); return; }
    try { const st = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } }); const ch = []; rec = new MediaRecorder(st);
      rec.ondataavailable = e => ch.push(e.data); rec.onstop = async () => { st.getTracks().forEach(t => t.stop()); const bl = new Blob(ch); $('#player').src = URL.createObjectURL(bl); $('#srcinfo').textContent = 'Live recording'; rec = null; $('#rec').textContent = '● Record from microphone / DIY hydrophone'; analyseBuf(await bl.arrayBuffer()); };
      rec.start(); $('#rec').textContent = '■ Stop (recording…)'; setTimeout(() => rec && rec.state === 'recording' && rec.stop(), 10000);
    } catch (err) { $('#srcinfo').textContent = 'Microphone not available: ' + err.message; }
  };
  let last = null;
  async function analyseBuf(ab) {
    $('#rlabel').textContent = 'Analysing…'; $('#rlabel').className = 'rlabel';
    const ctx = new (window.AudioContext || window.webkitAudioContext)(); let audio;
    try { audio = await ctx.decodeAudioData(ab.slice(0)); } catch (e) { $('#rlabel').textContent = 'Could not read this audio file'; return; }
    const ch0 = audio.getChannelData(0); const maxLen = Math.min(ch0.length, audio.sampleRate * 30); const x = ch0.slice(0, maxLen);
    if (audio.numberOfChannels > 1) { const c1 = audio.getChannelData(1); for (let i = 0; i < maxLen; i++) x[i] = (x[i] + c1[i]) / 2; }
    const r = TNClassifier.classify(x, audio.sampleRate); last = r; ctx.close();
    const names = { boat: 'Boat engine', dolphin: 'Dolphin whistles', ambient: 'Ambient sea noise', 'boat+dolphin': 'Boat near dolphins' };
    $('#rlabel').textContent = names[r.label]; $('#rlabel').className = 'rlabel ' + (r.label === 'boat+dolphin' ? 'both' : r.label);
    $('#rbar').style.width = Math.round(r.confidence * 100) + '%'; $('#rconf').textContent = Math.round(r.confidence * 100) + '% confidence'; $('#rwhy').textContent = r.why;
    const f = r.features; $('#bands').innerHTML = `<div><b>${Math.round(f.lowShare * 100)}%</b><span>energy 50–1000 Hz (engines)</span></div><div><b>${Math.round(f.midShare * 100)}%</b><span>energy 1–4.5 kHz</span></div><div><b>${Math.round(f.highShare * 100)}%</b><span>energy 5–20 kHz (whistles)</span></div>`;
    $('#sendDet').disabled = r.label === 'ambient'; drawSpec(r.spec, f.sr);
  }
  $('#sendDet').onclick = () => { if (!last) return; const map_ = { boat: ['y', 'boat', 'Engine detected by Sound Lab AI', 'Marawah · Pod A2 · classified from recording'], dolphin: ['y', 'species', 'Dolphins detected (logged)', 'Marawah · Pod A2 · whistles logged to research archive'], 'boat+dolphin': ['o', 'boat', 'Vessel close to dolphins', 'Marawah · Pod A2 · engine + whistles in same clip · collision / disturbance risk'] }[last.label];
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
    g.font = '12px Instrument, sans-serif'; [[50, 1000, 'rgba(255,138,61,.9)', 'engine band'], [5000, 20000, 'rgba(111,224,207,.9)', 'whistle band']].forEach(([a, b, col, t]) => { if (a > fmax) return; g.strokeStyle = col; g.setLineDash([4, 4]); g.strokeRect(1, Yf(Math.min(b, fmax)), W - 2, Yf(a) - Yf(Math.min(b, fmax))); g.setLineDash([]); g.fillStyle = 'rgba(2,15,19,.8)'; g.fillRect(W - 92, Yf(Math.min(b, fmax)) + 2, 88, 16); g.fillStyle = col; g.fillText(t, W - 86, Yf(Math.min(b, fmax)) + 14); });
    [100, 1000, 5000, 10000, 20000].forEach(f => { if (f < fmax) { g.fillStyle = 'rgba(2,15,19,.8)'; g.fillRect(2, Yf(f) - 8, 50, 16); g.fillStyle = '#eadfc8'; } if (f < fmax) g.fillText(f >= 1000 ? f / 1000 + ' kHz' : f + ' Hz', 4, Yf(f) + 4); });
  }

  // ---------- User test ----------
  const TASKS = ['Find the red/orange alert on the map and confirm it', 'Open Sound Lab and identify a boat or dolphin clip', 'Find which turtle pod has the lowest oxygen'];
  let tStart = null, tDone = [];
  $('#tStart').onclick = () => { tStart = Date.now(); tDone = TASKS.map(() => null); renderTasks(); S.scenarios.boat(); };
  function renderTasks() { $('#tTasks').innerHTML = TASKS.map((t, i) => `<div class="tt ${tDone[i] ? 'okk' : ''}"><b>${i + 1}.</b> ${t}<span class="tm">${tDone[i] ? (tDone[i] / 1000).toFixed(0) + ' s' : ''}</span><button class="btn" data-t="${i}">${tDone[i] ? '✓ done' : 'Mark done'}</button></div>`).join(''); $$('[data-t]').forEach(b => b.onclick = () => { if (!tStart) return; tDone[+b.dataset.t] = Date.now() - tStart; renderTasks(); }); }
  const load = () => JSON.parse(localStorage.getItem('tn_tests') || '[]');
  function renderT() { const d = load(); $('#tTable').innerHTML = '<tr><th>Date</th><th>Tester</th><th>Role</th><th>Task 1</th><th>Task 2</th><th>Task 3</th><th>Rating</th><th>Comment</th></tr>' + d.map(r => `<tr><td>${r.date}</td><td>${r.name}</td><td>${r.role}</td>${r.times.map(t => `<td>${t == null ? '✗' : '✓ ' + Math.round(t / 1000) + ' s'}</td>`).join('')}<td>${r.rate}</td><td>${r.note}</td></tr>`).join(''); }
  $('#tSave').onclick = () => { const d = load(); d.push({ date: new Date().toLocaleString('en-GB'), name: $('#tName').value || 'Tester', role: $('#tRole').value, times: tDone.length ? tDone : [null, null, null], rate: $('#tRate').value, note: $('#tNote').value }); localStorage.setItem('tn_tests', JSON.stringify(d)); renderT(); };
  $('#tCsv').onclick = () => { const d = load(); const csv = 'date,tester,role,task1_s,task2_s,task3_s,rating,comment\n' + d.map(r => [r.date, r.name, r.role, ...r.times.map(t => t == null ? '' : Math.round(t / 1000)), r.rate, r.note].map(v => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\n'); const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' })); a.download = 'turtlenet-user-tests.csv'; a.click(); };
  $('#tClear').onclick = () => { localStorage.removeItem('tn_tests'); renderT(); };
  renderT();

  S.seed(); setInterval(S.tick, 5000); render();
  const h = location.hash.slice(1); if (titles[h]) show(h);
  addEventListener('hashchange', () => { const v = location.hash.slice(1); if (titles[v]) show(v); });
})();

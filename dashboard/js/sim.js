// TurtleNet simulation: buoys, pods, telemetry and scenario events (demo data).
(function (root) {
  const R = (a, b) => a + Math.random() * (b - a);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const reserves = [
    { name: 'Marawah Marine Biosphere Reserve', poly: [[24.58, 52.92], [24.62, 53.55], [24.42, 53.88], [24.12, 53.78], [24.02, 53.35], [24.12, 52.98]] },
    { name: 'Al Yasat Marine Protected Area', poly: [[24.36, 51.80], [24.38, 52.18], [24.14, 52.22], [24.08, 51.86]] },
  ];
  const buoys = [
    { id: 'A', name: 'Buoy A · Marawah', lat: 24.37, lon: 53.24, reserve: 0, battery: 82, wave: 0.6 },
    { id: 'B', name: 'Buoy B · Al Yasat', lat: 24.31, lon: 51.92, reserve: 1, battery: 77, wave: 0.8 },
  ];
  const STATES = ['Patrolling', 'Listening', 'Sampling water', 'Resting on seabed'];
  const pods = [];
  for (const b of buoys) for (let i = 1; i <= 4; i++) {
    const ang = (i - 1) * Math.PI / 2 + R(-0.4, 0.4);
    pods.push({ id: b.id + i, buoy: b.id, ang, dist: R(12, 33), depth: R(4, 10), state: STATES[i % 4], battery: R(78, 98),
      temp: R(23.2, 24.4), sal: R(40.6, 42.2), do: R(5.6, 6.8), chl: R(0.6, 1.4), ph: R(8.05, 8.18), turb: R(1.5, 4), ri: 1.333, uv: R(2, 6),
      hist: { temp: [], do: [], chl: [] } });
  }
  const S = { reserves, buoys, pods, alerts: [], log: [], mode: 'Normal', t0: Date.now(), listeners: [], solarToday: 0, usedToday: 0 };
  let aid = 1;
  const emit = () => S.listeners.forEach(f => f());
  function log(msg) { const d = new Date(); S.log.unshift({ t: d.toTimeString().slice(0, 8), msg }); S.log = S.log.slice(0, 80); }
  function addAlert(a) { a.id = aid++; a.time = new Date().toTimeString().slice(0, 5); a.status = 'open'; S.alerts.unshift(a); log(`ALERT ${a.level.toUpperCase()} · ${a.title} (${a.pod})`); emit(); return a; }
  function podById(id) { return pods.find(p => p.id === id); }
  function podLatLon(p) { const b = buoys.find(x => x.id === p.buoy); const m = p.dist; return [b.lat + (m * Math.sin(p.ang)) / 111000, b.lon + (m * Math.cos(p.ang)) / (111000 * Math.cos(b.lat * Math.PI / 180))]; }
  function tick() {
    const storm = S.mode === 'Storm';
    for (const p of pods) {
      if (!storm && p.state !== 'Surfacing for oil check') { p.ang += R(-0.08, 0.08); p.dist = clamp(p.dist + R(-1.5, 1.5), 8, 35); p.depth = clamp(p.depth + R(-0.3, 0.3), 3, 12); }
      if (storm) { p.state = 'Resting on seabed'; p.depth = 11.5; }
      p.temp = clamp(p.temp + R(-0.05, 0.05), 21, 36); p.sal = clamp(p.sal + R(-0.03, 0.03), 38, 45); p.do = clamp(p.do + R(-0.05, 0.05), 2, 8);
      p.chl = clamp(p.chl + R(-0.04, 0.04), 0.2, 12); p.ph = clamp(p.ph + R(-0.005, 0.005), 7.8, 8.3); p.turb = clamp(p.turb + R(-0.2, 0.2), 0.5, 25);
      p.battery = clamp(p.battery + R(-0.05, 0.04), 20, 100);
      for (const k of ['temp', 'do', 'chl']) { p.hist[k].push(p[k]); if (p.hist[k].length > 60) p.hist[k].shift(); }
      if (Math.random() < 0.01 && !storm) p.state = STATES[Math.floor(Math.random() * 3)];
    }
    const h = new Date().getHours() + new Date().getMinutes() / 60;
    const solarW = storm ? 40 : Math.max(0, Math.sin(Math.PI * (h - 6) / 12)) * 160;
    S.solarW = solarW; S.loadW = storm ? 12 : 30; S.solarToday += solarW * 5 / 3600; S.usedToday += S.loadW * 5 / 3600;
    for (const b of buoys) b.battery = clamp(b.battery + (solarW - S.loadW) * 5 / 3600 / 10, 5, 100);
    if (Math.random() < 0.15) { const p = pods[Math.floor(Math.random() * pods.length)]; const m = [`${p.id} hydrophone: ambient level normal`, `${p.id} water sample logged (T ${p.temp.toFixed(1)} °C, O₂ ${p.do.toFixed(1)} mg/L)`, `${p.id} dolphin whistles logged to research archive`, `${p.id} sonar sweep: fish school ~${Math.round(R(10, 60))} m`][Math.floor(Math.random() * 4)]; log(m); }
    emit();
  }
  const scenarios = {
    boat() { const p = podById('B3'); addAlert({ level: 'y', kind: 'boat', pod: p.id, title: 'Engine noise inside no-fishing zone', detail: `Al Yasat MPA · night · engine tone ~180 Hz · bearing 245° (from 4 pods) · ~1.4 km`, conf: 0.71 });
      setTimeout(() => { addAlert({ level: 'o', kind: 'boat', pod: p.id, title: 'Vessel loitering with engine idling', detail: 'Same vessel 18 min · stop-start pattern typical of net hauling · sonar: object on seabed 30 m', conf: 0.84 }); }, 6000); },
    oil() { const p = podById('A2'); p.uv = 38; addAlert({ level: 'y', kind: 'oil', pod: p.id, title: 'UV fluorescence spike', detail: 'Marawah · Pod A2 UV sensor 38 (normal < 8) · pod rising to surface to confirm', conf: 0.55 });
      p.state = 'Surfacing for oil check'; const d0 = p.depth; let k = 0; const iv = setInterval(() => { p.depth = Math.max(0.3, d0 - (++k) * d0 / 4); emit(); if (k >= 4) { clearInterval(iv); p.ri = 1.452; addAlert({ level: 'o', kind: 'oil', pod: p.id, title: 'Oil confirmed by 2 sensors', detail: 'Refractive index 1.333 → 1.452 at surface + UV high · 2/2 sensors agree · awaiting human confirmation', conf: 0.88 }); setTimeout(() => { p.state = 'Patrolling'; p.ri = 1.333; p.uv = 4; p.depth = d0; emit(); }, 15000); } }, 1500); },
    redtide() { for (const id of ['A1', 'A3', 'A4']) { const p = podById(id); p.chl = R(7, 9); p.do = R(3.6, 4.2); } addAlert({ level: 'y', kind: 'water', pod: 'A1·A3·A4', title: 'Red tide risk (chlorophyll rising)', detail: 'Chlorophyll 7–9 µg/L (normal ~1) and dissolved oxygen falling to ~4 mg/L at 3 pods · notify EAD water-quality team', conf: 0.67 }); },
    species() { addAlert({ level: 'y', kind: 'species', pod: 'B1', title: 'Unrecognised sound pattern', detail: 'Pulsed calls 2–4 kHz not in local sound library · clip saved for expert review (possible species new to area)', conf: 0.5 }); },
    storm() { S.mode = S.mode === 'Storm' ? 'Normal' : 'Storm'; buoys.forEach(b => b.wave = S.mode === 'Storm' ? 4.4 : 0.7); log(S.mode === 'Storm' ? 'STORM MODE: waves 4.4 m · pods resting on seabed, tethers slack, non-essentials off' : 'Storm passed: back to normal mode'); emit(); },
  };
  function confirmAlert(id) { const a = S.alerts.find(x => x.id === id); if (!a) return; if (a.level !== 'r') { const r = { ...a, level: 'r', title: a.title + ' (confirmed)', detail: 'Confirmed by operator · ' + a.detail }; a.status = 'done'; return addAlert(r); } a.status = 'sent'; emit(); }
  function dismissAlert(id) { const a = S.alerts.find(x => x.id === id); if (a) { a.status = 'done'; log(`Alert dismissed by operator: ${a.title}`); emit(); } }
  function seed() { for (let i = 0; i < 40; i++) tick(); S.solarToday = 690; S.usedToday = 495;
    addAlert({ level: 'y', kind: 'boat', pod: 'A4', title: 'Boat passing near reserve edge', detail: 'Marawah · daytime · engine ~95 Hz · moving steadily (transit) · 2.1 km', conf: 0.62 }); S.alerts[0].status = 'done';
    addAlert({ level: 'y', kind: 'water', pod: 'B2', title: 'Chlorophyll creeping up', detail: 'Al Yasat · 4.6 µg/L, up 30% since morning · oxygen still normal (6.4 mg/L) · watch for red tide', conf: 0.58 }); }
  S.tick = tick; S.scenarios = scenarios; S.addAlert = addAlert; S.confirm = confirmAlert; S.dismiss = dismissAlert; S.podLatLon = podLatLon; S.podById = podById; S.log_ = log; S.on = f => S.listeners.push(f); S.seed = seed;
  root.TNSim = S;
})(this);

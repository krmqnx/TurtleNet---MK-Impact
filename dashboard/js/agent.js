// TurtleNet AI duty officer (demo): watches every alert, reasons in steps, acts within limits,
// and asks a person before anything leaves the dashboard. Rule-based by default; when the page
// is allowed to ask Claude (artifact "sample" capability) the chat and incident summaries use it.
(function () {
  const S = window.TNSim, $ = s => document.querySelector(s), F = () => window.TNFleet;
  const esc = v => String(v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const now = () => new Date().toTimeString().slice(0, 5);
  const later = (ms, f) => setTimeout(() => { f(); emit(); }, ms);
  const emit = () => S.listeners.forEach(x => x());
  const LVL = { y: t('Watch', 'مراقبة'), o: t('Likely', 'مرجّح'), r: t('Confirmed', 'مؤكَّد') };
  const STEP = { obs: t('Observed', 'رُصد'), think: t('Thinking', 'تحليل'), act: t('Action taken', 'إجراء تم'), ask: t('Needs your approval', 'بحاجة لموافقتك'), tool: t('Tool call', 'استدعاء أداة'), sugg: t('Suggests', 'يقترح') };
  const OWN = { boat: 'watch', oil: 'water', water: 'water', species: 'life', newspecies: 'life', fault: 'maint', maint: 'maint' };
  const SET = k => (window.TNSet ? TNSet.get(k) : null);

  // ---------- vessels and AIS registry (simulated) ----------
  const REG = [
    { mmsi: '470100014', name: t('Coast Guard patrol CG-14', 'دورية خفر السواحل CG-14'), kind: 'cg' },
    { mmsi: '470200207', name: t('EAD ranger boat Yasat-2', 'قارب حرس هيئة البيئة ياسات-2'), kind: 'ead' },
    { mmsi: '470300551', name: t('Licensed fishing dhow Al Nawras', 'سفينة صيد مرخّصة النورس'), kind: 'lic' },
  ];
  const KIND = { cg: t('Coast Guard · authorised', 'خفر السواحل · مصرّح'), ead: t('EAD rangers · authorised', 'حرس هيئة البيئة · مصرّح'), lic: t('Licensed fishing · line and rod', 'صيد مرخّص · خيط وسنارة'), x: t('No AIS · suspected intruder', 'بلا AIS · متسلل مشتبه') };
  const vessels = [
    { id: 'v1', ais: REG[1], lat: 24.36, lon: 51.99, kn: 6 },
    { id: 'v2', ais: REG[2], lat: 24.47, lon: 53.12, kn: 3 },
  ];
  const kindOf = v => v.ais ? v.ais.kind : 'x';
  const vColor = { cg: '#1f6fd6', ead: '#16c2b0', lic: '#6b8098', x: '#ff4d6d' };
  const vMarkers = {};
  function drawVessels() {
    const map = window.TNMap; if (!map) return;
    vessels.forEach(v => {
      const k = kindOf(v), html = `<div class="vmark ${k}"><svg viewBox="0 0 20 14" aria-hidden="true"><path d="M1 7h18l-3 5H4z"/><path d="M8 7V2h4v5"/></svg></div>`;
      const icon = L.divIcon({ className: '', html, iconSize: [26, 20], iconAnchor: [13, 10] });
      const tip = `${v.ais ? esc(v.ais.name) + ' · MMSI ' + v.ais.mmsi : t('Unknown vessel', 'سفينة مجهولة')} · ${KIND[k]}`;
      if (!vMarkers[v.id]) vMarkers[v.id] = L.marker([v.lat, v.lon], { icon }).addTo(map).bindTooltip(tip);
      else vMarkers[v.id].setLatLng([v.lat, v.lon]).setIcon(icon).setTooltipContent(tip);
    });
  }
  const buoyOf = id => S.buoys.find(b => b.id === id);
  const offset = (b, brg, km) => ({ lat: b.lat + Math.cos(brg * Math.PI / 180) * km / 111, lon: b.lon + Math.sin(brg * Math.PI / 180) * km / (111 * Math.cos(b.lat * Math.PI / 180)) });

  // ---------- learning from the ranger ----------
  const learn = {};
  const L_ = k => learn[k] || (learn[k] = { c: 0, d: 0, th: .5 });
  const _confirm = S.confirm, _dismiss = S.dismiss;
  S.confirm = id => { const a = S.alerts.find(x => x.id === id); if (a) { const l = L_(a.kind); l.c++; l.th = Math.max(.3, +(l.th - .03).toFixed(2)); } return _confirm(id); };
  S.dismiss = id => { const a = S.alerts.find(x => x.id === id); if (a) { const l = L_(a.kind); l.d++; l.th = Math.min(.85, +(l.th + .05).toFixed(2)); } return _dismiss(id); };
  const KN = { boat: t('Boats', 'القوارب'), oil: t('Oil', 'الزيت'), water: t('Water quality', 'جودة المياه'), species: t('Unknown sounds', 'أصوات مجهولة'), newspecies: t('New species', 'كائنات جديدة'), fault: t('Turtle faults', 'أعطال السلاحف') };

  // ---------- incidents: the agent's reasoning trail ----------
  const incidents = [];
  function incident(a) { const i = { id: a.id, alert: a, owner: OWN[a.kind] || 'watch', planner: 'rules', t: now(), steps: [], summary: '', next: '', draft: '', to: '', ask: null, state: 'open', ai: false }; incidents.unshift(i); return i; }
  function push(i, type, text, ag) {
    if (type === 'act' && SET('autonomy') === 'advisory') { type = 'sugg'; text = t('I would: ', 'أقترح: ') + text; }
    i.steps.push({ type, text, ag: ag || i.owner, t: new Date().toTimeString().slice(0, 8) });
  }
  const step = (i, type, text, ms, ag) => later(ms, () => push(i, type, text, ag));
  const tool = (i, ag, call, res, ms) => step(i, 'tool', `${call} → ${res}`, ms, ag);
  const pending = () => incidents.filter(i => i.ask && i.state === 'open').length;

  // nearest active turtle to a bearing, battery counted in
  function pick(b, brg) {
    const m = (90 - brg) * Math.PI / 180;
    const c = S.pods.filter(p => p.buoy === b && !p.lost).map(p => { const d = Math.abs(Math.atan2(Math.sin(p.ang - m), Math.cos(p.ang - m))); return { p, d, s: d * 40 + (100 - p.battery) * .3 }; }).sort((x, y) => x.s - y.s)[0];
    return c && c.p;
  }

  function onAlert(a) {
    if (a.agent || !S.ready) return; a.agent = true;
    const i = incident(a), k = a.kind, l = L_(k), pod = a.pod.split('·')[0], b = pod[0];
    step(i, 'obs', t(`${LVL[a.level]} alert from ${a.pod}: ${a.title}.`, `إنذار ${LVL[a.level]} من ${a.pod}: ${a.title}.`), 200);
    if (window.TNPhotos) TNPhotos.attach(a);
    if (SET('autonomy') === 'autonomous' && a.level === 'y' && a.conf < l.th) {
      step(i, 'act', t(`Low risk (${Math.round(a.conf * 100)}% < ${Math.round(l.th * 100)}%): closed automatically. Autonomous mode allows this for Watch-level alerts only.`, `خطر منخفض (${Math.round(a.conf * 100)}% < ${Math.round(l.th * 100)}%): أُغلق تلقائياً. الوضع الذاتي يسمح بهذا لإنذارات المراقبة فقط.`), 1200);
      later(1300, () => { if (a.status === 'open') { a.status = 'done'; a.by = 'auto'; a.t1 = Date.now(); i.state = 'closed'; } });
      summarise(i); return;
    }
    if (a.conf < l.th && a.level === 'y') step(i, 'think', t(`Confidence ${Math.round(a.conf * 100)}% is below the threshold I learned from rangers (${Math.round(l.th * 100)}%), so I keep it as Watch and do not wake anyone.`, `الثقة ${Math.round(a.conf * 100)}% أقل من العتبة التي تعلّمتها من الحراس (${Math.round(l.th * 100)}%)، لذا أبقيه "مراقبة" ولا أوقظ أحداً.`), 700);
    if (k === 'boat') boat(i, a, b);
    else if (k === 'oil') {
      tool(i, 'water', `read_zone(${pod})`, t(`UV ${S.podById(pod).uv.toFixed(0)} (normal < 8)`, `UV ${S.podById(pod).uv.toFixed(0)} (الطبيعي أقل من 8)`), 600);
      step(i, 'think', t('UV alone can be algae. I need a second sensor before I believe it is oil.', 'الأشعة فوق البنفسجية وحدها قد تكون طحالب. أحتاج حساساً ثانياً قبل أن أصدّق أنه زيت.'), 900);
      if (a.level === 'y') step(i, 'act', t(`Told ${pod} to rise to the surface and read the refractive index.`, `طلبت من ${pod} الصعود إلى السطح وقراءة معامل الانكسار.`), 1500);
      else { step(i, 'act', t('2 sensors agree: oil confirmed. Emergency raised.', 'الحساسان متفقان: تأكّد وجود الزيت. أُعلنت حالة الطوارئ.'), 1300); later(1400, () => emergency(a)); ask(i, a, t('Coast Guard + EAD', 'خفر السواحل + هيئة البيئة'), 1800); }
    } else if (k === 'water') {
      tool(i, 'water', `read_zone(${pod})`, t(`chlorophyll ${S.podById(pod).chl.toFixed(1)} µg/L · O₂ ${S.podById(pod).do.toFixed(1)} mg/L`, `الكلوروفيل ${S.podById(pod).chl.toFixed(1)} · الأكسجين ${S.podById(pod).do.toFixed(1)}`), 600);
      step(i, 'act', t('Doubled water sampling at the affected turtles for the next hour.', 'ضاعفت أخذ عينات المياه عند السلاحف المتأثرة للساعة القادمة.'), 1100);
      ask(i, a, t('EAD water-quality team', 'فريق جودة المياه في هيئة البيئة'), 1700);
    } else if (k === 'species') {
      tool(i, 'life', `classify_sound(${pod})`, t('unknown pattern, 0.8–3 kHz', 'نمط مجهول، 0.8–3 كيلوهرتز'), 600);
      step(i, 'act', t('Saved a 60 s clip and turned on the buoy camera.', 'حفظت مقطعاً مدته 60 ثانية وشغّلت كاميرا العوامة.'), 1100);
      step(i, 'think', t('Pattern is not in the local sound library. A marine biologist should listen.', 'النمط غير موجود في المكتبة الصوتية المحلية. يجب أن يستمع إليه عالم أحياء بحرية.'), 1700);
      ask(i, a, t('EAD marine research team', 'فريق الأبحاث البحرية في هيئة البيئة'), 2200);
    } else if (k === 'newspecies') {
      tool(i, 'life', 'search_species(0.1–4 kHz, song)', t('closest: humpback whale (72%) · not on the Al Yasat list', 'الأقرب: حوت أحدب (72%) · غير موجود في قائمة الياسات'), 600);
      step(i, 'think', t('Song units at 0.1–4 kHz plus a large dark body on the buoy camera. Not on the Al Yasat species list.', 'وحدات غناء بين 0.1 و4 كيلوهرتز وجسم داكن كبير على كاميرا العوامة. غير موجود في قائمة كائنات الياسات.'), 900);
      step(i, 'act', t('Saved the photo and 60 s of audio. Turtles near it switched thrusters off so they do not disturb it.', 'حفظت الصورة و60 ثانية من الصوت. أطفأت السلاحف القريبة دوافعها حتى لا تزعجه.'), 1600);
      step(i, 'act', t('Suggested a temporary 5 kn slow zone of 2 km around it.', 'اقترحت منطقة سرعة مؤقتة 5 عقد بنصف قطر 2 كم حوله.'), 2200);
      ask(i, a, t('EAD marine research team (expert review)', 'فريق الأبحاث البحرية في هيئة البيئة (مراجعة خبير)'), 2700);
      later(800, () => toast(a, false));
    } else if (k === 'fault') {
      tool(i, 'maint', `check_health(${pod})`, a.level === 'r' ? t('critical', 'حرج') : t('warning', 'تحذير'), 500);
      if (a.level === 'r' && /3/.test(a.pod) && /cut|انقطع/.test(a.title)) {
        step(i, 'think', t('Tether cut: the turtle is drifting on its 25% reserve. The other 3 must cover its side.', 'انقطع الحبل: السلحفاة تنجرف على احتياطي 25%. يجب أن تغطي السلاحف الثلاث الأخرى جهتها.'), 800);
        step(i, 'act', t('Re-planned sectors: 3 turtles now cover 120° each.', 'أعدت توزيع القطاعات: كل سلحفاة من الثلاث تغطي الآن 120°.'), 1500);
        later(1000, () => emergency(a)); ask(i, a, t('Repair boat crew', 'طاقم قارب الصيانة'), 2000);
      } else if (a.level === 'r') { step(i, 'act', t('Moved the turtle to a safe depth and widened its neighbours\' sectors.', 'نقلت السلحفاة إلى عمق آمن ووسّعت قطاعات جاراتها.'), 1200); ask(i, a, t('Repair boat crew', 'طاقم قارب الصيانة'), 1800); }
      else step(i, 'act', t('Self-defence is on (sound + light, no shock). I will watch the tether pull.', 'الدفاع الذاتي مُفعّل (صوت + ضوء، بلا صعق). سأراقب شدّ الحبل.'), 1200);
    } else if (k === 'maint') {
      step(i, 'think', a.detail, 800);
      ask(i, a, t('Maintenance team', 'فريق الصيانة'), 1400);
    }
    summarise(i);
  }

  function boat(i, a, b) {
    const v = a.vessel && vessels.find(x => x.id === a.vessel);
    tool(i, 'watch', `classify_sound(${a.pod.split('·')[0]})`, t('engine, ~210 Hz harmonics, 91%', 'محرك، توافقيات ~210 هرتز، 91%'), 500);
    step(i, 'think', t('Checking AIS: is the boat transmitting an identity, and is it on our list?', 'أفحص AIS: هل يبث القارب هويته، وهل هو في قائمتنا؟'), 800);
    tool(i, 'watch', 'lookup_AIS(bearing 245°, 1.5 km)', v && v.ais ? `MMSI ${v.ais.mmsi} · ${v.ais.name}` : t('no AIS signal in range', 'لا إشارة AIS في المدى'), 1200);
    if (v && v.ais) {
      step(i, 'think', t(`AIS matches MMSI ${v.ais.mmsi}: ${v.ais.name}. ${KIND[kindOf(v)]}.`, `AIS يطابق MMSI ${v.ais.mmsi}: ${v.ais.name}. ${KIND[kindOf(v)]}.`), 1500);
      step(i, 'act', t('Marked as friendly and closed the alert. No one needs to act.', 'صنّفته صديقاً وأغلقت الإنذار. لا حاجة لأي إجراء.'), 2100);
      later(2100, () => { a.status = 'done'; a.by = 'auto'; a.t1 = Date.now(); a.agentNote = t(`Agent: ${v.ais.name} · AIS on · OK`, `الوكيل: ${v.ais.name} · AIS يعمل · سليم`); i.state = 'closed'; S.log_(t('Agent: friendly vessel, alert closed', 'الوكيل: سفينة صديقة، أُغلق الإنذار')); });
      return;
    }
    let iv = vessels.find(x => !x.ais && x.buoy === b);
    if (!iv) { const p = offset(buoyOf(b), 245, 1.4); iv = { id: 'v' + (vessels.length + 1), ais: null, buoy: b, ...p, kn: 2 }; vessels.push(iv); }
    const h = new Date().getHours(), night = h < 6 || h >= 19;
    step(i, 'think', t(`No AIS signal from this boat. Inside the core zone${night ? ', at night' : ''}, idling: possibly unauthorised activity (a pattern like net hauling). No AIS alone does not prove illegal fishing, so a ranger must check.`, `لا توجد إشارة AIS من هذا القارب. داخل المنطقة الأساسية${night ? ' وفي الليل' : ''} ومحركه في وضع الخمول: نشاط محتمل غير مصرّح به (نمط يشبه سحب الشباك). غياب AIS وحده لا يثبت الصيد غير القانوني، لذلك يجب أن يتحقق حارس المحمية.`), 1500);
    const p = pick(b, 245);
    if (a.level === 'y' && p) tool(i, 'fleet', `dispatch_turtle(${p.id}, 245°)`, t(`ETA 40 s · battery ${Math.round(p.battery)}%`, `الوصول خلال 40 ث · البطارية ${Math.round(p.battery)}%`), 1900);
    if (a.level === 'y' && p) step(i, 'act', t(`Sent Turtle ${p.n} to check: it is closest to bearing 245° and has ${Math.round(p.battery)}% battery.`, `أرسلت السلحفاة ${p.n} للتحقق: هي الأقرب إلى الاتجاه 245° وبطاريتها ${Math.round(p.battery)}%.`), 2100);
    if (a.level !== 'y') {
      step(i, 'act', t('2 turtles agree on the position. Intruder confirmed: emergency raised and position sent to the map.', 'سلحفاتان متفقتان على الموقع. تأكّد وجود متسلل: أُعلنت الطوارئ وأُرسل الموقع إلى الخريطة.'), 1900);
      later(2000, () => emergency(a)); ask(i, a, t('Coast Guard', 'خفر السواحل'), 2400);
    }
  }

  function ask(i, a, to, ms) {
    later(ms, () => {
      i.to = to; i.ask = { to }; i.steps.push({ type: 'tool', ag: 'reporter', text: `draft_message("${to}") → ${t('draft ready', 'المسودة جاهزة')}`, t: new Date().toTimeString().slice(0, 8) }); i.steps.push({ type: 'ask', ag: 'reporter', text: t(`Draft ready for ${to}. Approve to send, or reject.`, `المسودة جاهزة لـ ${to}. وافق للإرسال أو ارفض.`), t: new Date().toTimeString().slice(0, 8) });
      const [la, lo] = S.podLatLon(S.podById(a.pod.split('·')[0]) || S.pods[0]);
      i.draft = t(`To: ${to}\nFrom: TurtleNet duty officer (Al Dhafra reserves)\nSubject: ${a.title}\n\n${a.detail}\nPosition: ${la.toFixed(4)}° N, ${lo.toFixed(4)}° E · pod ${a.pod}\nConfidence: ${Math.round(a.conf * 100)}%\nRequest: ${i.next}\n\nApproved by the dashboard operator before sending.`,
        `إلى: ${to}\nمن: ضابط المناوبة في TurtleNet (محميات الظفرة)\nالموضوع: ${a.title}\n\n${a.detail}\nالموقع: ${la.toFixed(4)}° ش، ${lo.toFixed(4)}° ق · السلحفاة ${a.pod}\nالثقة: ${Math.round(a.conf * 100)}%\nالطلب: ${i.next}\n\nيوافق عليها مشغّل اللوحة قبل الإرسال.`);
    });
  }

  function summarise(i) {
    const a = i.alert, k = a.kind;
    const N = { boat: t('Send a patrol boat to the position and record the boat\'s registration.', 'أرسلوا قارب دورية إلى الموقع وسجّلوا رقم القارب.'), oil: t('Send a response team to sample the sheen and find the source.', 'أرسلوا فريق استجابة لأخذ عينة من البقعة وتحديد مصدرها.'), water: t('Take a manual water sample today and watch oxygen tonight.', 'خذوا عينة ماء يدوية اليوم وراقبوا الأكسجين الليلة.'), species: t('Listen to the clip and confirm the species.', 'استمعوا إلى المقطع وأكّدوا النوع.'), newspecies: t('Confirm the species from the photo and audio, and decide on a slow zone.', 'أكّدوا النوع من الصورة والصوت، وقرّروا بشأن منطقة السرعة المنخفضة.'), fault: t('Send the repair boat to the GPS position.', 'أرسلوا قارب الصيانة إلى موقع GPS.'), maint: t('Book the repair for the morning visit.', 'احجزوا الصيانة في زيارة الصباح.') };
    i.next = N[k] || t('Review and decide.', 'راجعوا وقرّروا.');
    const fv = k === 'boat' && a.vessel && vessels.find(x => x.id === a.vessel && x.ais);
    if (fv) i.next = t(`No action. Friendly vessel logged (${fv.ais.name}).`, `لا حاجة لإجراء. سُجّلت سفينة صديقة (${fv.ais.name}).`);
    i.summary = t(`${a.title} at ${a.pod} (${LVL[a.level]}, ${Math.round(a.conf * 100)}%).`, `${a.title} عند ${a.pod} (${LVL[a.level]}، ${Math.round(a.conf * 100)}%).`);
  }

  // ---------- emergency mode ----------
  let muted = false; try { muted = localStorage.getItem('tn_mute') === '1'; } catch (e) {}
  let actx = null, siren = null;
  document.addEventListener('click', () => { try { actx = actx || new (window.AudioContext || window.webkitAudioContext)(); actx.resume(); } catch (e) {} }, { capture: true });
  function sound(alarm) {
    if (muted || !actx) return; stopSound();
    const o = actx.createOscillator(), g = actx.createGain(); o.type = alarm ? 'square' : 'sine'; g.gain.value = (alarm ? .06 : .08) * (SET('volume') == null ? 1 : SET('volume') / 60) * (window.__loud ? 2 : 1); o.connect(g).connect(actx.destination);
    const t0 = actx.currentTime, len = alarm ? 8 : .9;
    for (let k = 0; k < len / .45; k++) o.frequency.setValueAtTime(alarm ? (k % 2 ? 640 : 920) : (k % 2 ? 1320 : 990), t0 + k * .45);
    o.start(); o.stop(t0 + len); siren = o;
  }
  const stopSound = () => { try { siren && siren.stop(); } catch (e) {} siren = null; };
  function emergency(a) {
    a.emergency = true; document.body.classList.remove('emerg'); void document.body.offsetWidth; document.body.classList.add('emerg');
    $('#eTitle').textContent = a.title; $('#eBody').textContent = a.detail; $('#eWhen').textContent = `${a.time} · ${a.pod}`; $('#ePhoto').innerHTML = a.photoHtml || '';
    $('#emergency').classList.add('show'); sound(true); toast(a, true);
    try { if ('Notification' in window && Notification.permission === 'granted') new Notification(t('TurtleNet emergency', 'طوارئ TurtleNet'), { body: a.title }); } catch (e) {}
  }
  function ack() { $('#emergency').classList.remove('show'); stopSound(); document.body.classList.remove('emerg'); S.log_(t('Emergency acknowledged by operator', 'أقرّ المشغّل بحالة الطوارئ')); }
  function toast(a, urgent) {
    const el = document.createElement('div'); el.className = 'toast ' + (urgent ? 'r' : 'n'); el.setAttribute('role', 'alert');
    el.innerHTML = `<b>${urgent ? t('Emergency', 'طوارئ') : t('Urgent · new', 'عاجل · جديد')}</b><span>${esc(a.title)}</span>`;
    el.onclick = () => { el.remove(); if (window.TNShow) TNShow('agent'); };
    $('#toasts').prepend(el); if (!urgent) sound(false); setTimeout(() => el.remove(), 9000);
  }

  // ---------- scenarios: Coast Guard patrol, new species ----------
  S.scenarios.patrol = function () {
    const b = buoyOf('B'), p = offset(b, 120, 1.1); let v = vessels.find(x => x.id === 'cg');
    if (!v) { v = { id: 'cg', ais: REG[0], buoy: 'B', ...p, kn: 12 }; vessels.push(v); } else Object.assign(v, p);
    F().team.B.friend = { x: 70, y: 40 };
    S.addAlert({ level: 'y', kind: 'boat', pod: 'B1', vessel: 'cg', title: t('Engine heard near Turtle 1', 'صوت محرك قرب السلحفاة 1'), detail: t('Al Yasat · engine ~210 Hz, bearing 120° · moving fast and steady (~12 kn) · checking identity', 'الياسات · محرك ~210 هرتز، الاتجاه 120° · يتحرك بسرعة وثبات (~12 عقدة) · جارٍ التحقق من الهوية'), conf: .66 });
  };
  const WHALE = `<figure class="spfig"><svg viewBox="0 0 320 150" role="img" aria-label="${t('Illustration of a humpback whale', 'رسم توضيحي لحوت أحدب')}"><rect width="320" height="150" rx="10" fill="#0b5c93"/><rect y="70" width="320" height="80" rx="10" fill="#072a4c" opacity=".7"/><g opacity=".25" fill="#cfe9ff"><circle cx="40" cy="30" r="2"/><circle cx="270" cy="22" r="1.6"/><circle cx="210" cy="120" r="2.4"/></g><path d="M40 82c30-26 110-34 170-22 22 4 40 12 52 6l22-22c4 10 2 24-8 32 10 6 22 6 30 4-10 12-30 16-48 10-20 14-60 22-110 20-50-2-92-10-108-28z" fill="#2c3e57"/><path d="M60 96c40 12 110 12 160 0-30 18-120 20-160 0z" fill="#c9d6e3"/><path d="M120 92c-6 18-22 32-40 36 10-12 18-24 22-38z" fill="#24344a"/><circle cx="70" cy="80" r="3" fill="#0b1220"/><g stroke="#c9d6e3" stroke-width="1.4" opacity=".7"><path d="M80 96h40M84 100h36M90 104h28"/></g></svg><figcaption>${t('Illustration, not a real photo · buoy camera frame saved for experts', 'رسم توضيحي وليس صورة حقيقية · حُفظت لقطة كاميرا العوامة للخبراء')}</figcaption></figure>`;
  const SONG = `<svg class="song" viewBox="0 0 300 60" aria-hidden="true"><rect width="300" height="60" rx="6" fill="#020f13"/>${[10, 70, 130, 190, 250].map((x, k) => `<path d="M${x} ${44 - k % 2 * 8}q12 -${22 + k * 3} 26 -${6 + k}" stroke="#ffc83d" stroke-width="3" fill="none" opacity=".9"/>`).join('')}<text x="6" y="56" font-size="8" fill="#a9c3dc">0.1 kHz</text><text x="6" y="12" font-size="8" fill="#a9c3dc">4 kHz</text></svg>`;
  S.scenarios.newspecies = function () {
    const rows = [[t('How it was detected', 'طريقة الرصد'), t('Buoy camera + hydrophones on Turtles 1 and 2', 'كاميرا العوامة + هيدروفونات السلحفاتين 1 و2')], [t('Sound band', 'النطاق الصوتي'), t('0.1–4 kHz, repeated song units every 8–15 s', '0.1–4 كيلوهرتز، وحدات غناء متكررة كل 8–15 ثانية')], [t('Size on camera', 'الحجم على الكاميرا'), t('~11 m, long white flippers', '~11 م، زعانف بيضاء طويلة')], [t('Depth · time', 'العمق · الوقت'), t(`~10 m · ${now()}`, `~10 م · ${now()}`)], [t('Best match', 'أقرب تطابق'), t('Possible Arabian Sea humpback whale (endangered)', 'احتمال حوت أحدب من بحر العرب (مهدد بالانقراض)')]];
    S.addAlert({ level: 'o', kind: 'newspecies', pod: 'B1·B2', icon: `<span class="newb">${t('NEW', 'جديد')}</span>`, title: t('New animal detected in Al Yasat', 'رصد كائن جديد في الياسات'),
      detail: t('Not on the local species list · sent for expert review', 'غير موجود في قائمة الكائنات المحلية · أُرسل لمراجعة خبير'), conf: .72,
      extra: `<div class="spcard">${WHALE}<div><dl class="spdl">${rows.map(([k, v]) => `<dt>${k}</dt><dd>${v}</dd>`).join('')}</dl>${SONG}</div></div>` });
  };
  // the night-boat scenario starts its own turtle checks; the agent watches the alerts it raises

  // ---------- predictive maintenance ----------
  const A2 = S.podById('A2'); A2.btemp = 37.9; A2.amp = 1.9;
  let booked = false;
  setInterval(() => {
    A2.btemp = +(A2.btemp + .12).toFixed(2); A2.amp = +(A2.amp + .03).toFixed(2);
    if (!booked && A2.btemp > 38.4) { booked = true;
      const hrs = Math.round((45 - A2.btemp) / .4);
      S.addAlert({ level: 'y', kind: 'maint', pod: 'A2', title: t('Repair booked before failure: Turtle 2 (Buoy A)', 'حجز صيانة قبل العطل: السلحفاة 2 (العوامة A)'), detail: t(`Battery temperature rising 0.4 °C/h (now ${A2.btemp.toFixed(1)} °C) and thruster current up 15% · at this rate it reaches the 45 °C limit in ~${hrs} h · repair slot proposed: tomorrow 07:00`, `حرارة البطارية ترتفع 0.4 °م/ساعة (الآن ${A2.btemp.toFixed(1)} °م) وتيار الدوافع زاد 15% · بهذا المعدل تصل إلى حد 45 °م خلال ~${hrs} ساعة · الموعد المقترح للصيانة: غداً 07:00`), conf: .81 });
    }
  }, 5000);

  // ---------- energy manager ----------
  function energyPlan(apply) {
    const h = new Date().getHours(), night = h < 6 || h >= 19, storm = S.mode === 'Storm', out = [];
    S.buoys.forEach(b => {
      const ps = S.pods.filter(p => p.buoy === b.id && !p.lost);
      if (storm) { out.push(t(`Buoy ${b.id}: storm, all turtles rest on the seabed; listening 10 s each minute.`, `العوامة ${b.id}: عاصفة، كل السلاحف ترتاح على القاع؛ استماع 10 ثوانٍ كل دقيقة.`)); return; }
      const low = ps.filter(p => p.battery < 40), ok = ps.filter(p => p.battery >= 40).sort((x, y) => y.battery - x.battery);
      const listen = ok.slice(0, night ? 2 : ps.length).map(p => p.n), sleep = ps.map(p => p.n).filter(n => !listen.includes(n));
      if (apply) ps.forEach(p => { if (!p.lock && ['Listening', 'Patrolling', 'Sleeping'].includes(p.role)) p.role = listen.includes(p.n) ? (night ? 'Listening' : 'Patrolling') : 'Sleeping'; });
      out.push(night ? t(`Buoy ${b.id}: night, boats are more likely. Turtles ${listen.join(', ')} listen (highest battery); ${sleep.join(', ') || 'none'} sleep. Sun returns ~06:00.`, `العوامة ${b.id}: ليل، احتمال القوارب أعلى. السلاحف ${listen.join('، ')} تستمع (أعلى بطارية)؛ ${sleep.join('، ') || 'لا أحد'} تنام. تعود الشمس ~06:00.`)
        : t(`Buoy ${b.id}: daytime, solar ${Math.round(S.solarW || 0)} W covers the load. All turtles patrol${low.length ? `, except ${low.map(p => p.n).join(', ')} (battery < 40%) which charge` : ''}.`, `العوامة ${b.id}: نهار، الطاقة الشمسية ${Math.round(S.solarW || 0)} واط تكفي الحمل. كل السلاحف تقوم بدورية${low.length ? `، عدا ${low.map(p => p.n).join('، ')} (بطارية أقل من 40%) التي تشحن` : ''}.`));
    });
    const bal = Math.round((S.solarToday || 0) - (S.usedToday || 0));
    out.push(t(`Energy today: ${bal >= 0 ? '+' : ''}${bal} Wh balance. ${bal < 0 ? 'Tomorrow I will cut sonar sweeps by half.' : 'Enough margin for a full night watch.'}`, `طاقة اليوم: رصيد ${bal >= 0 ? '+' : ''}${bal} واط·ساعة. ${bal < 0 ? 'غداً سأخفض مسح السونار إلى النصف.' : 'هامش كافٍ لمراقبة ليلية كاملة.'}`));
    return out;
  }

  setInterval(() => energyPlan(true), 10000);

  // ---------- ask the reserve (Claude when allowed, rules otherwise) ----------
  let sample = null;
  if (window.claude && window.claude.use) window.claude.use('sample').then(x => { sample = x; const m = $('#aiMode'); if (m && x) m.textContent = t('Answers by Claude', 'الإجابات من Claude'); }).catch(() => {});
  const chat = [];
  function context() {
    return JSON.stringify({ time: new Date().toString(), mode: S.mode, buoys: S.buoys.map(b => ({ id: b.id, name: b.name, battery: Math.round(b.battery) })),
      turtles: S.pods.map(p => ({ id: p.id, battery: Math.round(p.battery), lost: !!p.lost, leak: !!p.leak, role: p.role, temp: +p.temp.toFixed(1), oxygen: +p.do.toFixed(1), chlorophyll: +p.chl.toFixed(1), batteryTemp: +(p.btemp || 0).toFixed(1) })),
      vessels: vessels.map(v => ({ id: v.id, name: v.ais ? v.ais.name : 'unknown', ais: !!v.ais, status: KIND[kindOf(v)] })),
      alerts: S.alerts.slice(0, 15).map(a => ({ time: a.time, level: a.level, kind: a.kind, pod: a.pod, title: a.title, status: a.status })), log: S.log.slice(0, 30).map(l => l.t + ' ' + l.msg) });
  }
  function rules(q) {
    q = q.toLowerCase(); const by = (k, dir) => [...S.pods].filter(p => !p.lost).sort((a, b) => dir * (a[k] - b[k]))[0];
    if (/oxyg|أكسج|اكسج/.test(q)) { const p = by('do', 1); return t(`Lowest oxygen: ${p.id} with ${p.do.toFixed(1)} mg/L (normal above 4.5).`, `أقل أكسجين: ${p.id} بقيمة ${p.do.toFixed(1)} ملغ/لتر (الطبيعي فوق 4.5).`); }
    if (/batter|بطار/.test(q)) { const p = by('battery', 1); return t(`Lowest battery: ${p.id} at ${Math.round(p.battery)}%. Buoys: ${S.buoys.map(b => b.id + ' ' + Math.round(b.battery) + '%').join(', ')}.`, `أقل بطارية: ${p.id} بنسبة ${Math.round(p.battery)}%. العوامات: ${S.buoys.map(b => b.id + ' ' + Math.round(b.battery) + '%').join('، ')}.`); }
    if (/boat|vessel|ship|قارب|مركب|سفين|ais/.test(q)) return vessels.map(v => `${v.ais ? v.ais.name : t('Unknown boat', 'قارب مجهول')}: ${KIND[kindOf(v)]}`).join(' · ');
    if (/temp|حرار/.test(q)) { const avg = S.pods.reduce((s, p) => s + p.temp, 0) / S.pods.length; return t(`Average water temperature ${avg.toFixed(1)} °C.`, `متوسط حرارة الماء ${avg.toFixed(1)} °م.`); }
    const which = /yasat|ياسات|buoy b|العوامة b/.test(q) ? 'B' : /marawah|مروح|مروّح|buoy a|العوامة a/.test(q) ? 'A' : null;
    const al = S.alerts.filter(a => !which || a.pod[0] === which).slice(0, 4);
    if (which || /happen|alert|night|حدث|حصل|إنذار|انذار|ليل/.test(q)) return al.length ? al.map(a => `${a.time} ${a.title} (${LVL[a.level]})`).join(' · ') : t('Nothing reported there yet.', 'لم يُسجَّل شيء هناك بعد.');
    return t('I can answer about alerts, boats, batteries, oxygen and temperature. Try one of the suggestions.', 'أستطيع الإجابة عن الإنذارات والقوارب والبطاريات والأكسجين والحرارة. جرّب أحد الاقتراحات.');
  }
  async function askReserve(q) {
    chat.push({ who: 'me', text: q }); const ans = { who: 'ai', text: '…' }; chat.push(ans); renderChat();
    if (sample) {
      try {
        await sample(`You are the TurtleNet duty officer for the Marawah and Al Yasat marine reserves (simulated demo data). Answer the ranger's question in ${TN_LANG === 'ar' ? 'Modern Standard Arabic' : 'English'}, in at most 3 short sentences, only from this JSON:\n${context()}\n\nQuestion: ${q}`,
          { modelTier: 'quick', cache: false, onText: ({ text }) => { ans.text = text; renderChat(); } });
        ans.by = 'Claude'; renderChat(); return;
      } catch (e) { if (e && e.code === 'not_granted') sample = null; }
    }
    ans.text = rules(q); ans.by = t('rules', 'قواعد'); renderChat();
  }
  async function aiSummary(i) {
    if (!sample) return; i.busy = true; render();
    try {
      const rr = await sample(`You are the TurtleNet duty officer (simulated data). For this incident write JSON {"summary": 2 short sentences, "next": one suggested next step, "draft": a short message to ${i.to || 'the right authority'} }, in ${TN_LANG === 'ar' ? 'Modern Standard Arabic' : 'English'}. Incident: ${JSON.stringify({ alert: { title: i.alert.title, detail: i.alert.detail, pod: i.alert.pod, level: i.alert.level, conf: i.alert.conf }, steps: i.steps.map(s => s.text) })}`, { modelTier: 'quick', cache: false }), mm = (rr && rr.text || '').match(/\{[\s\S]*\}/), r = mm ? JSON.parse(mm[0]) : null;
      if (r && r.summary) { i.summary = String(r.summary); i.next = String(r.next || i.next); if (r.draft) i.draft = String(r.draft); i.ai = true; }
    } catch (e) {} i.busy = false; render();
  }

  // ---------- morning report ----------
  function report() {
    const d = new Date().toLocaleDateString(t('en-GB', 'ar-AE-u-nu-latn'), { weekday: 'long', day: 'numeric', month: 'long' });
    const al = S.alerts, c = k => al.filter(a => a.kind === k).length, avg = k => (S.pods.reduce((s, p) => s + p[k], 0) / S.pods.length).toFixed(1);
    const intr = vessels.filter(v => !v.ais).length, fr = vessels.filter(v => v.ais).length;
    return t(`TurtleNet morning report · ${d}\nFor: EAD Marine Team\n\n1. Alerts: ${al.length} (${al.filter(a => a.level === 'r').length} confirmed). Boats ${c('boat')}, oil ${c('oil')}, water ${c('water')}, new species ${c('newspecies')}, faults ${c('fault') + c('maint')}.\n2. Vessels: ${fr} with AIS (authorised or licensed), ${intr} without AIS.\n3. Water: avg ${avg('temp')} °C, oxygen ${avg('do')} mg/L, chlorophyll ${avg('chl')} µg/L.\n4. Fleet: ${S.pods.filter(p => !p.lost).length}/8 turtles active. Buoys ${S.buoys.map(b => b.id + ' ' + Math.round(b.battery) + '%').join(', ')}.\n5. Agent actions waiting for approval: ${pending()}.\n\nWritten by the TurtleNet agent from simulated demo data.`,
      `تقرير TurtleNet الصباحي · ${d}\nإلى: الفريق البحري في هيئة البيئة - أبوظبي\n\n1. الإنذارات: ${al.length} (${al.filter(a => a.level === 'r').length} مؤكدة). قوارب ${c('boat')}، زيت ${c('oil')}، مياه ${c('water')}، كائنات جديدة ${c('newspecies')}، أعطال ${c('fault') + c('maint')}.\n2. السفن: ${fr} تبث AIS (مصرّح لها أو مرخّصة)، و${intr} بلا AIS.\n3. المياه: متوسط الحرارة ${avg('temp')} °م، الأكسجين ${avg('do')} ملغ/لتر، الكلوروفيل ${avg('chl')} ميكروغرام/لتر.\n4. الأسطول: ${S.pods.filter(p => !p.lost).length}/8 سلاحف نشطة. العوامات ${S.buoys.map(b => b.id + ' ' + Math.round(b.battery) + '%').join('، ')}.\n5. إجراءات الوكيل بانتظار الموافقة: ${pending()}.\n\nكتبه وكيل TurtleNet من بيانات عرض محاكاة.`);
  }

  // ---------- render ----------
  function renderChat() {
    const el = $('#chatLog'); if (!el) return;
    el.innerHTML = chat.map(m => `<div class="msg ${m.who}">${esc(m.text)}${m.by ? `<small>${esc(m.by)}</small>` : ''}</div>`).join('') || `<div class="muted small">${t('Ask about tonight, boats, batteries or water.', 'اسأل عن الليلة أو القوارب أو البطاريات أو المياه.')}</div>`;
    el.scrollTop = el.scrollHeight;
  }
  function incCard(i) {
    const a = i.alert;
    return `<article class="inc ${a.level} ${i.state}"><header><span class="tag ${a.level}">${LVL[a.level]}</span><b>${a.icon || ''}${esc(a.title)}</b><span class="muted small">${i.t} · ${esc(a.pod)}</span></header>
      <div class="incmeta">${window.TNTeam ? TNTeam.chip(i.owner) : ''}<span class="muted small">${i.planner === 'claude' ? t('Planner: Claude (real AI) choosing tools step by step', 'المخطِّط: Claude (ذكاء حقيقي) يختار الأدوات خطوة بخطوة') : t('Planner: rule-based', 'المخطِّط: قائم على القواعد')}</span>${window.TNTeam ? TNTeam.escBadge(i) : ''}${window.TNTeam && TNTeam.canPlan() && i.state === 'open' && !i.planning ? `<button class="btn ghost sm" data-plan="${i.id}">${t('Plan with Claude', 'خطّط مع Claude')}</button>` : i.planning ? `<span class="muted small">${t('Claude is planning…', 'Claude يخطط…')}</span>` : ''}</div>
      ${a.photoHtml || ''}
      <ol class="steps">${i.steps.map((s, k) => `${k && i.steps[k - 1].ag !== s.ag && window.TNTeam ? `<li class="handoff">${TNTeam.handoff(i.steps[k - 1].ag, s.ag)}</li>` : ''}<li class="${s.type}"><span>${STEP[s.type]}</span>${window.TNTeam ? TNTeam.dot(s.ag) : ''}<p>${esc(s.text)}</p></li>`).join('')}</ol>
      ${i.summary ? `<div class="sum"><b>${t('Summary', 'الملخص')}${i.ai ? ' · Claude' : ''}</b><p>${esc(i.summary)}</p><b>${t('Suggested next step', 'الخطوة التالية المقترحة')}</b><p>${esc(i.next)}</p></div>` : ''}
      ${i.ask ? `<details ${i.state === 'open' ? 'open' : ''}><summary>${t('Draft message to', 'مسودة رسالة إلى')} ${esc(i.to)}</summary><pre>${esc(i.draft)}</pre></details>
        ${i.state === 'open' ? `<div class="btns"><button class="btn p" data-ap="${i.id}" ${window.TNSet && TNSet.get('role') === 'researcher' ? 'disabled title="' + t('Only a ranger or supervisor can approve', 'الموافقة للحارس أو المشرف فقط') + '"' : ''}>${t('Approve and send', 'موافقة وإرسال')}</button><button class="btn" data-rj="${i.id}">${t('Reject', 'رفض')}</button><button class="btn ghost" data-rep="${i.id}">${t('Report (PDF)', 'تقرير (PDF)')}</button>${sample ? `<button class="btn ghost" data-ai="${i.id}" ${i.busy ? 'disabled' : ''}>${i.busy ? t('Claude is writing…', 'Claude يكتب…') : t('Rewrite with Claude', 'أعد الكتابة بـ Claude')}</button>` : ''}</div>`
        : `<button class="btn ghost sm" data-rep="${i.id}">${t('Report (PDF)', 'تقرير (PDF)')}</button> <span class="stamp ${i.state === 'sent' ? '' : 'void'}">${i.state === 'sent' ? t('Sent after your approval (demo)', 'أُرسلت بعد موافقتك (تجريبي)') : i.state === 'closed' ? t('Closed by agent', 'أغلقها الوكيل') : t('Rejected', 'مرفوضة')}</span>`}` : (i.state === 'closed' ? `<span class="stamp">${t('Closed by agent · no action needed', 'أغلقها الوكيل · لا حاجة لإجراء')}</span>` : '')}
    </article>`;
  }
  function render() {
    const n = pending(), bd = document.querySelectorAll('.agbadge'); bd.forEach(x => { x.textContent = n; x.hidden = !n; });
    const strip = $('#agentStrip');
    if (strip) { const i = incidents[0], s = i && i.steps[i.steps.length - 1];
      strip.innerHTML = `<span class="dot"></span><b>${t('AI duty officer', 'ضابط المناوبة الذكي')}</b><span class="muted">${s ? esc(STEP[s.type] + ': ' + s.text) : t('On duty. Watching 8 turtles, 2 buoys and AIS.', 'في الخدمة. يراقب 8 سلاحف وعوامتين وإشارات AIS.')}</span>${n ? `<button class="btn p" data-view-go="agent">${t(`${n} waiting for your approval`, `${n} بانتظار موافقتك`)}</button>` : `<button class="btn" data-view-go="agent">${t('Open agent', 'افتح الوكيل')}</button>`}`; }
    drawVessels();
    if (!window.TNView || TNView() !== 'agent') return;
    $('#incList').innerHTML = incidents.length ? incidents.slice(0, 12).map(incCard).join('') : `<div class="empty">${t('No incidents yet. Run a demo scenario: the agent will reason through it here.', 'لا حوادث بعد. شغّل سيناريو تجريبياً وسيحلّله الوكيل هنا.')}</div>`;
    $('#vesselTbl').innerHTML = `<tr><th>${t('Vessel', 'السفينة')}</th><th>AIS</th><th>${t('Agent verdict', 'حكم الوكيل')}</th></tr>` + vessels.map(v => `<tr><td><i class="vdot ${kindOf(v)}"></i>${v.ais ? esc(v.ais.name) : t('Unknown boat', 'قارب مجهول')}</td><td>${v.ais ? 'MMSI ' + v.ais.mmsi : t('none', 'لا يوجد')}</td><td class="${v.ais ? 'ok-t' : 'bad-t'}">${KIND[kindOf(v)]}</td></tr>`).join('');
    $('#planList').innerHTML = energyPlan().map(x => `<li>${esc(x)}</li>`).join('');
    const mt = S.pods.filter(p => !p.lost).sort((a, b) => (b.btemp || 0) - (a.btemp || 0)).slice(0, 3);
    $('#maintList').innerHTML = mt.map(p => `<li><b>${p.id}</b><span>${t('battery temp', 'حرارة البطارية')} ${(p.btemp || 0).toFixed(1)} °C${p === A2 ? ' ↑ 0.4/h' : ''}</span><span class="${p === A2 && booked ? 'bad-t' : 'ok-t'}">${p === A2 && booked ? t('repair booked', 'حُجزت صيانة') : t('healthy', 'سليمة')}</span></li>`).join('');
    $('#learnList').innerHTML = Object.keys(KN).map(k => { const l = L_(k); return `<li><span>${KN[k]}</span><div class="bar"><div style="width:${Math.round(l.th * 100)}%"></div></div><b>${Math.round(l.th * 100)}%</b><small>${t(`${l.c} confirmed · ${l.d} false`, `${l.c} مؤكدة · ${l.d} خاطئة`)}</small></li>`; }).join('');
  }

  // ---------- events ----------
  const _add = S.addAlert;
  S.addAlert = a => { const r = _add(a); onAlert(r); return r; };
  document.addEventListener('click', e => {
    const el = e.target.closest('[data-ap],[data-rj],[data-ai],[data-view-go],[data-q],#eAck,#eOpen,#muteBtn,#reportBtn,#copyReport'); if (!el) return;
    const inc = id => incidents.find(x => x.id === +id);
    if (el.dataset.ap) { const i = inc(el.dataset.ap); i.state = 'sent'; if (i.alert.status === 'open') { i.alert.status = 'sent'; i.alert.by = i.alert.by || 'ranger'; i.alert.t1 = i.alert.t1 || Date.now(); } S.log_(t(`Approved by operator: message to ${i.to} (demo, not really sent)`, `وافق المشغّل: رسالة إلى ${i.to} (تجريبي، لم تُرسل فعلياً)`)); emit(); }
    else if (el.dataset.rj) { const i = inc(el.dataset.rj); i.state = 'rejected'; S.log_(t('Operator rejected the agent\'s draft', 'رفض المشغّل مسودة الوكيل')); emit(); }
    else if (el.dataset.ai) aiSummary(inc(el.dataset.ai));
    else if (el.dataset.viewGo) TNShow(el.dataset.viewGo);
    else if (el.dataset.q) askReserve(el.dataset.q);
    else if (el.id === 'eAck') ack();
    else if (el.id === 'eOpen') { ack(); TNShow('agent'); }
    else if (el.id === 'muteBtn') { muted = !muted; try { localStorage.setItem('tn_mute', muted ? '1' : '0'); } catch (e) {} if (muted) stopSound(); paintMute(); try { if ('Notification' in window && Notification.permission === 'default') Notification.requestPermission().catch(() => {}); } catch (e) {} }
    else if (el.id === 'reportBtn') { $('#reportOut').textContent = report(); $('#reportBox').hidden = false; }
    else if (el.id === 'copyReport') { navigator.clipboard.writeText($('#reportOut').textContent).then(() => { el.textContent = t('Copied', 'نُسخ'); }, () => { el.textContent = t('Select the text to copy', 'حدّد النص لنسخه'); }); }
  });
  function paintMute() { const b = $('#muteBtn'); if (!b) return; b.setAttribute('aria-pressed', String(!muted)); b.title = muted ? t('Alarm sound off', 'صوت الإنذار مطفأ') : t('Alarm sound on', 'صوت الإنذار يعمل'); b.querySelector('span').textContent = muted ? t('Sound off', 'الصوت مطفأ') : t('Sound on', 'الصوت يعمل'); }
  const form = $('#chatForm'); if (form) form.onsubmit = e => { e.preventDefault(); const q = $('#chatIn').value.trim(); if (q) { $('#chatIn').value = ''; askReserve(q); } };
  window.TNAgent = { render, pending, vessels: () => vessels, incidents, push, emit, rules, sound, stopSound, toast, emergency, incCard, sample: () => sample, setMuted: m => { muted = m; if (m) stopSound(); paintMute(); }, muted: () => muted };
  paintMute(); renderChat(); S.on(render); render();
})();

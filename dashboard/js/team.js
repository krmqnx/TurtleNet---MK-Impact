// Agent team: 6 named agents with their own pages, hand-offs, proactive missions, escalation timers,
// a Claude planner (when the artifact may ask Claude) and a floating assistant.
(function () {
  const S = window.TNSim, A = () => window.TNAgent, $ = s => document.querySelector(s);
  const esc = v => String(v).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const hm = () => new Date().toTimeString().slice(0, 5);
  const AG = {
    watch: { c: '#FF6A52', n: t('Watch agent', 'وكيل المراقبة'), job: t('Boats, sounds and AIS identity checks', 'القوارب والأصوات والتحقق من هوية AIS') },
    fleet: { c: '#16C2B0', n: t('Fleet agent', 'وكيل الأسطول'), job: t('Turtle moves, sectors and energy', 'تحريك السلاحف والقطاعات والطاقة') },
    water: { c: '#1F6FD6', n: t('Water agent', 'وكيل المياه'), job: t('Zones, red tide and oil', 'المناطق والمد الأحمر والزيت') },
    reporter: { c: '#FFC83D', n: t('Reporter agent', 'وكيل التقارير'), job: t('Messages, daily and weekly reports', 'الرسائل والتقارير اليومية والأسبوعية') },
    maint: { c: '#8B5CF6', n: t('Maintenance agent', 'وكيل الصيانة'), job: t('Health checks, predictive repairs, tether and leaks', 'فحوصات السلامة والصيانة التنبؤية والحبال والتسرب') },
    life: { c: '#22A06B', n: t('Life agent', 'وكيل الحياة البحرية'), job: t('Marine life, new species, sends to researchers', 'الحياة البحرية والكائنات الجديدة والإرسال للباحثين') },
  };
  const IDS = Object.keys(AG);
  // avatar: inline robot-turtle; replaced by assets/agents/<id>.png when that file exists
  const svgAv = (c, s) => `<svg viewBox="0 0 40 40" width="${s}" height="${s}" aria-hidden="true"><circle cx="20" cy="20" r="20" fill="${c}"/><ellipse cx="20" cy="24" rx="12" ry="9" fill="#072a4c"/><path d="M14 24l3-4h6l3 4-3 4h-6z" fill="${c}" opacity=".85"/><rect x="13" y="8" width="14" height="10" rx="5" fill="#fff"/><rect x="15.5" y="11" width="9" height="4" rx="2" fill="#072a4c"/><circle cx="18" cy="13" r="1.1" fill="${c}"/><circle cx="22" cy="13" r="1.1" fill="${c}"/><path d="M20 8V4.5" stroke="#fff" stroke-width="1.5"/><circle cx="20" cy="4" r="1.6" fill="#fff"/><path d="M8 28l-3 3M32 28l3 3" stroke="#072a4c" stroke-width="3" stroke-linecap="round"/></svg>`;
  const PNG = {};
  IDS.forEach(id => { const src = window.TN_AGENT_PNG ? TN_AGENT_PNG[id] : `assets/agents/${id}.png`; if (!src) return; const im = new Image(); im.onload = () => { PNG[id] = src; renderAll(); }; im.src = src; }); // missing files just keep the SVG
  const av = (id, s = 32) => PNG[id] ? `<img class="av" src="${PNG[id]}" width="${s}" height="${s}" alt="">` : svgAv(AG[id].c, s);
  const chip = id => `<span class="agchip" style="--ac:${AG[id].c}">${av(id, 18)}${AG[id].n}</span>`;
  const dot = id => `<i class="agdot" style="--ac:${AG[id] ? AG[id].c : '#999'}" title="${AG[id] ? AG[id].n : ''}"></i>`;
  const handoff = (a, b) => AG[a] && AG[b] ? `${chip(a)}<span class="arr">${TN_LANG === 'ar' ? '←' : '→'}</span>${chip(b)} <small>${t('hand-off', 'تسليم')}</small>` : '';

  // ---------- missions (proactive) ----------
  const missions = []; let mid = 1;
  const MS = { planned: t('Planned', 'مخططة'), running: t('Running', 'جارية'), done: t('Done', 'منجزة'), wait: t('Waiting for approval', 'بانتظار الموافقة') };
  function mission(ag, goal, reason, turtle, eta, outcome, state) {
    const m = { id: mid++, ag, goal, reason, turtle, eta, outcome, state: state || 'planned', at: hm(), ends: 0 };
    if (!state && window.TNSet && TNSet.get('autonomy') === 'advisory') m.state = 'wait';
    missions.unshift(m); if (missions.length > 40) missions.pop();
    if (m.state === 'planned') setTimeout(() => start(m), 4000);
    return m;
  }
  function start(m) { if (m.state !== 'planned') return; m.state = 'running'; m.ends = Date.now() + m.eta * 1000; S.log_(t(`${AG[m.ag].n} started: ${m.goal}`, `${AG[m.ag].n} بدأ: ${m.goal}`)); setTimeout(() => { m.state = 'done'; m.doneAt = hm(); S.log_(`${AG[m.ag].n}: ${m.outcome}`); emit(); }, m.eta * 1000); emit(); }
  const emit = () => S.listeners.forEach(f => f());
  function waterIdea() {
    const p = S.pods.filter(x => !x.lost).sort((a, b) => (a.do - a.chl * .3) - (b.do - b.chl * .3))[0];
    return { ag: 'water', goal: t(`Extra sampling sweep in zone ${p.id}`, `مسح عينات إضافي في المنطقة ${p.id}`), reason: t(`oxygen ${p.do.toFixed(1)} mg/L is the lowest of the 8 zones${p.chl > 2 ? `, chlorophyll ${p.chl.toFixed(1)} µg/L` : ''}`, `الأكسجين ${p.do.toFixed(1)} ملغ/لتر هو الأدنى بين المناطق الثماني${p.chl > 2 ? `، والكلوروفيل ${p.chl.toFixed(1)}` : ''}`), turtle: p.id, eta: 25,
      outcome: t(`Sampled 6 depths in ${p.id}: oxygen ${p.do.toFixed(1)} mg/L at the bottom, logged for the zone page`, `أُخذت عينات من 6 أعماق في ${p.id}: الأكسجين ${p.do.toFixed(1)} ملغ/لتر عند القاع، سُجّلت في صفحة المنطقة`),
      say: t(`I suggest sending Turtle ${p.id} to sample zone ${p.id}: oxygen is ${p.do.toFixed(1)} mg/L, the lowest right now.`, `أقترح إرسال السلحفاة ${p.id} لأخذ عينات من المنطقة ${p.id}: الأكسجين ${p.do.toFixed(1)} ملغ/لتر، الأدنى الآن.`) };
  }
  const IDEAS = {
    water: waterIdea,
    fleet: () => { const p = S.pods.filter(x => !x.lost).sort((a, b) => a.battery - b.battery)[0]; return { ag: 'fleet', goal: t(`Rotate listening duty on Buoy ${p.buoy}`, `تبديل مناوبة الاستماع في العوامة ${p.buoy}`), reason: t(`Turtle ${p.id} is at ${Math.round(p.battery)}%: it charges while a fuller turtle listens; boats are more likely after sunset`, `السلحفاة ${p.id} عند ${Math.round(p.battery)}%: تشحن بينما تستمع سلحفاة أكثر شحناً؛ القوارب أكثر احتمالاً بعد الغروب`), turtle: p.id, eta: 15, outcome: t(`Duty rotated: ${p.id} charging, sectors unchanged`, `بُدّلت المناوبة: ${p.id} تشحن، والقطاعات كما هي`), say: t(`I suggest letting Turtle ${p.id} charge (${Math.round(p.battery)}%) and moving its listening duty to a fuller turtle.`, `أقترح أن تشحن السلحفاة ${p.id} (${Math.round(p.battery)}%) وننقل مناوبة الاستماع لسلحفاة أكثر شحناً.`) }; },
    watch: () => ({ ag: 'watch', goal: t('Night listening boost in the Al Yasat south-west hotspot', 'تعزيز الاستماع الليلي في بؤرة جنوب غرب الياسات'), reason: t('the analytics heatmap shows most boats there between 20:00 and 23:00 on weekends', 'خريطة التحليلات الحرارية تُظهر أكثر القوارب هناك بين 20:00 و23:00 في عطلة نهاية الأسبوع'), turtle: 'B3', eta: 30, outcome: t('B3 listened at full rate for the hotspot window: 1 boat heard, AIS on (licensed)', 'استمعت B3 بكامل طاقتها في نافذة البؤرة: قارب واحد مسموع، AIS يعمل (مرخّص)'), say: t('I suggest Turtle B3 listens at full rate tonight 20:00–23:00, the busiest boat window in Al Yasat.', 'أقترح أن تستمع السلحفاة B3 بكامل طاقتها الليلة 20:00–23:00، أكثر أوقات القوارب في الياسات.') }),
    maint: () => ({ ag: 'maint', goal: t('Health check sweep on Buoy A', 'جولة فحص سلامة على العوامة A'), reason: t('weekly check, and A2 battery temperature is rising', 'فحص أسبوعي، وحرارة بطارية A2 ترتفع'), turtle: 'A1–A4', eta: 20, outcome: t('4 turtles checked: tethers OK, no leaks, A2 battery warm (repair booked)', 'فُحصت 4 سلاحف: الحبال سليمة، لا تسرب، بطارية A2 دافئة (حُجزت صيانة)'), say: t('I suggest a quick health check on the 4 Buoy A turtles; A2 is running warm.', 'أقترح فحص سلامة سريعاً لسلاحف العوامة A الأربع؛ السلحفاة A2 حرارتها مرتفعة.') }),
    life: () => ({ ag: 'life', goal: t('Dolphin survey near B1', 'مسح الدلافين قرب B1'), reason: t('whistles heard 3 times in the last hour', 'سُمع صفير 3 مرات في الساعة الأخيرة'), turtle: 'B1', eta: 25, outcome: t('Pod of ~6 bottlenose dolphins logged, clip saved for researchers', 'سُجّلت مجموعة من ~6 دلافين قارورية الأنف، وحُفظ مقطع للباحثين'), say: t('I suggest a 10-minute dolphin survey near B1: whistles three times this hour.', 'أقترح مسح دلافين لمدة 10 دقائق قرب B1: صفير ثلاث مرات هذه الساعة.') }),
    reporter: () => ({ ag: 'reporter', goal: t('Prepare the morning report for EAD', 'تحضير التقرير الصباحي لهيئة البيئة'), reason: t('due at 06:00 every day', 'موعده 06:00 يومياً'), turtle: '–', eta: 20, outcome: t('Morning report drafted, waiting on the AI Agent page', 'كُتبت مسودة التقرير الصباحي، وهي في صفحة الوكيل'), say: t('I can draft today\'s report for EAD now, so it is ready at 06:00.', 'أستطيع كتابة تقرير اليوم لهيئة البيئة الآن ليكون جاهزاً في 06:00.') }),
  };
  const fromIdea = (x, state) => mission(x.ag, x.goal, x.reason, x.turtle, x.eta, x.outcome, state);
  // a believable morning so the pages are not empty
  ['reporter', 'maint', 'life'].forEach(id => { const m = fromIdea(IDEAS[id](), 'done'); m.doneAt = m.at; });
  fromIdea(IDEAS.fleet(), 'running').ends = Date.now() + 15000; setTimeout(() => { missions.filter(m => m.state === 'running').forEach(m => { m.state = 'done'; m.doneAt = hm(); }); emit(); }, 15000);
  let turn = 0; setInterval(() => { const id = ['water', 'watch', 'fleet', 'life', 'maint', 'reporter'][turn++ % 6]; if (!missions.some(m => m.ag === id && m.state !== 'done')) fromIdea(IDEAS[id]()); emit(); }, 22000);

  // ---------- escalation timers (demo clock: 1 min = 15 s) ----------
  const deadline = i => (i.alert.t0 || Date.now()) + (window.TNSet ? TNSet.get('escMin') : 2) * 15000;
  const urgent = i => i.state === 'open' && (i.alert.level === 'r' || i.alert.emergency) && i.alert.status === 'open';
  const escBadge = i => i.escalated ? `<span class="escb done">${t('Escalated to supervisor', 'صُعّد إلى المشرف')}</span>` : urgent(i) ? `<span class="escb" data-esc="${i.id}">…</span>` : '';
  setInterval(() => {
    const inc = A() ? A().incidents : [];
    inc.forEach(i => {
      if (!urgent(i) || i.escalated) return;
      const left = Math.ceil((deadline(i) - Date.now()) / 1000);
      document.querySelectorAll(`[data-esc="${i.id}"]`).forEach(el => { el.textContent = t(`escalates in 0:${String(Math.max(0, left)).padStart(2, '0')}`, `يُصعَّد خلال 0:${String(Math.max(0, left)).padStart(2, '0')}`); });
      if (left <= 0) {
        i.escalated = true;
        A().push(i, 'act', t('Nobody answered in time: escalated to the Supervisor on duty with a louder alarm, and re-sent the summary (demo, nothing really sent).', 'لم يرد أحد في الوقت المحدد: صُعّد إلى المشرف المناوب بإنذار أعلى، وأُعيد إرسال الملخص (تجريبي، لم يُرسل شيء فعلياً).'), 'reporter');
        window.__loud = true; A().sound(true); window.__loud = false;
        A().toast({ title: t(`Escalated: ${i.alert.title}`, `صُعّد: ${i.alert.title}`) }, true);
        S.log_(t('Escalated to supervisor on duty (demo)', 'صُعّد إلى المشرف المناوب (تجريبي)')); emit();
      }
    });
  }, 1000);

  // ---------- Claude as planner (real AI when allowed) ----------
  const TOOLS = { classify_sound: 'watch', lookup_AIS: 'watch', read_zone: 'water', dispatch_turtle: 'fleet', forecast_solar: 'fleet', check_health: 'maint', search_species: 'life', draft_message: 'reporter' };
  function run(i, tool, arg) {
    const p = S.podById(String(arg || '').toUpperCase()) || S.podById(i.alert.pod.split('·')[0]) || S.pods[0];
    switch (tool) {
      case 'classify_sound': return i.alert.kind === 'boat' ? t('engine, ~210 Hz harmonics, 91%', 'محرك، توافقيات ~210 هرتز، 91%') : i.alert.kind === 'species' || i.alert.kind === 'newspecies' ? t('biological song, 0.1–4 kHz', 'غناء حيوي، 0.1–4 كيلوهرتز') : t('ambient sea, no engine', 'ضجيج بحر، لا محرك');
      case 'lookup_AIS': return (A().vessels().filter(v => v.ais).map(v => v.ais.name).join(', ') || t('none', 'لا شيء')) + t(' · no AIS from the heard boat', ' · لا AIS من القارب المسموع');
      case 'read_zone': return `${p.id}: ${p.temp.toFixed(1)} °C · O₂ ${p.do.toFixed(1)} · chl ${p.chl.toFixed(1)} · UV ${p.uv.toFixed(0)} · RI ${p.ri.toFixed(3)}`;
      case 'dispatch_turtle': return t(`${p.id} sent, ETA 40 s, battery ${Math.round(p.battery)}%`, `أُرسلت ${p.id}، الوصول خلال 40 ث، البطارية ${Math.round(p.battery)}%`);
      case 'forecast_solar': return t(`${Math.round(S.solarW || 0)} W now; sunrise ~06:30`, `${Math.round(S.solarW || 0)} واط الآن؛ الشروق ~06:30`);
      case 'check_health': return t(`${p.id}: tether ${p.tether === false ? 'CUT' : 'OK'}, leak ${p.leak ? 'WET' : 'dry'}, battery ${Math.round(p.battery)}%`, `${p.id}: الحبل ${p.tether === false ? 'مقطوع' : 'سليم'}، التسرب ${p.leak ? 'مبتل' : 'جاف'}، البطارية ${Math.round(p.battery)}%`);
      case 'search_species': return t('closest match: humpback whale (72%)', 'أقرب تطابق: حوت أحدب (72%)');
      case 'draft_message': i.ask = i.ask || { to: arg || t('the right authority', 'الجهة المختصة') }; i.to = i.to || arg || ''; return t('draft ready for approval', 'المسودة جاهزة للموافقة');
    }
    return t('unknown tool', 'أداة غير معروفة');
  }
  async function plan(i) {
    const sample = A().sample(); if (!sample || i.planning) return;
    i.planning = true; i.planner = 'claude'; emit(); const done = [];
    try {
      for (let k = 0; k < 5; k++) {
        const prompt = `You are the planner of TurtleNet, a team of AI agents guarding the Marawah and Al Yasat marine reserves (simulated demo). Pick the next tool to handle this incident, or finish.
Tools: classify_sound(pod), lookup_AIS(), read_zone(pod), dispatch_turtle(pod), forecast_solar(), check_health(pod), search_species(), draft_message(recipient). Pods are A1-A4, B1-B4.
Guardrails: never contact anyone without human approval (draft_message only prepares a draft).
Incident: ${JSON.stringify({ title: i.alert.title, detail: i.alert.detail, pod: i.alert.pod, level: i.alert.level })}
Done so far: ${JSON.stringify(done)}
Reply with JSON only: {"tool": "name", "arg": "value", "why": "one short sentence in ${TN_LANG === 'ar' ? 'Arabic' : 'English'}"} or {"finish": "one-sentence conclusion in ${TN_LANG === 'ar' ? 'Arabic' : 'English'}"}`;
        const r = await sample(prompt, { modelTier: 'quick', cache: false }), m = (r && r.text || '').match(/\{[\s\S]*\}/); if (!m) break;
        const j = JSON.parse(m[0]);
        if (j.finish) { A().push(i, 'think', String(j.finish), i.owner); break; }
        if (!TOOLS[j.tool]) break;
        if (j.why) A().push(i, 'think', String(j.why), TOOLS[j.tool]);
        const res = run(i, j.tool, j.arg); A().push(i, 'tool', `${j.tool}(${j.arg || ''}) → ${res}`, TOOLS[j.tool]); done.push({ tool: j.tool, arg: j.arg, result: res }); emit();
      }
    } catch (e) { A().push(i, 'think', t('Claude is not available right now; the rule-based planner stays in charge.', 'Claude غير متاح الآن؛ يبقى المخطِّط القائم على القواعد مسؤولاً.'), i.owner); i.planner = 'rules'; }
    i.planning = false; emit();
  }

  // ---------- per-agent chat ----------
  const chats = {};
  async function askAgent(id, q, box) {
    const c = chats[id] = chats[id] || []; c.push({ me: 1, text: q }); const ans = { text: '…' }; c.push(ans); paintChat(id, box);
    const sample = A().sample();
    if (sample) {
      try {
        const ctx = JSON.stringify({ turtles: S.pods.map(p => ({ id: p.id, battery: Math.round(p.battery), temp: +p.temp.toFixed(1), oxygen: +p.do.toFixed(1), chlorophyll: +p.chl.toFixed(1), uv: +p.uv.toFixed(0), lost: !!p.lost })), alerts: S.alerts.slice(0, 10).map(a => ({ time: a.time, kind: a.kind, pod: a.pod, title: a.title, status: a.status })), missions: missions.filter(m => m.ag === id).slice(0, 8).map(m => ({ goal: m.goal, state: m.state, outcome: m.outcome })) });
        await sample(`You are the ${AG[id].n} of TurtleNet (${AG[id].job}), Marawah and Al Yasat marine reserves, simulated demo data. Answer in ${TN_LANG === 'ar' ? 'Modern Standard Arabic' : 'English'}, at most 3 short sentences, only from this JSON:\n${ctx}\n\nQuestion: ${q}`, { modelTier: 'quick', cache: false, onText: ({ text }) => { ans.text = text; paintChat(id, box); } });
        ans.by = 'Claude'; paintChat(id, box); return;
      } catch (e) {}
    }
    ans.text = A().rules(q); ans.by = t('rules', 'قواعد'); paintChat(id, box);
  }
  function paintChat(id, box) { const el = box || document.querySelector(`[data-chatlog="${id}"]`); if (!el) return; el.innerHTML = (chats[id] || []).map(m => `<div class="msg ${m.me ? 'me' : 'ai'}">${esc(m.text)}${m.by ? `<small>${esc(m.by)}</small>` : ''}</div>`).join('') || `<div class="muted small">${t('Ask me about my work.', 'اسألني عن عملي.')}</div>`; el.scrollTop = el.scrollHeight; }

  // ---------- stats per agent ----------
  function steps(id) { const out = []; (A() ? A().incidents : []).forEach(i => i.steps.forEach(s => { if (s.ag === id) out.push({ ...s, inc: i }); })); return out.sort((a, b) => a.t < b.t ? 1 : -1); }
  function stats(id) {
    const inc = A() ? A().incidents : [], st = steps(id), tools = st.filter(s => s.type === 'tool').length, ms = missions.filter(m => m.ag === id && m.state === 'done').length;
    const v = A() ? A().vessels() : [];
    return {
      watch: [[t('Boats checked', 'قوارب فُحصت'), inc.filter(i => i.alert.kind === 'boat').length], [t('Intruders (no AIS)', 'متسللون (بلا AIS)'), v.filter(x => !x.ais).length], [t('Friendly vessels', 'سفن صديقة'), v.filter(x => x.ais).length]],
      fleet: [[t('Turtles online', 'سلاحف متصلة'), S.pods.filter(p => !p.lost).length + '/8'], [t('Dispatches', 'عمليات إرسال'), st.filter(s => /dispatch_turtle/.test(s.text)).length], [t('Missions done', 'مهام منجزة'), ms]],
      water: [[t('Zones sampled today', 'مناطق أُخذت عيناتها اليوم'), 8 + ms], [t('Water alerts', 'إنذارات المياه'), inc.filter(i => i.owner === 'water').length], [t('Zones outside normal', 'مناطق خارج الطبيعي'), window.TNZonesHealth ? S.pods.filter(p => TNZonesHealth(p).worst).length : 0]],
      reporter: [[t('Drafts written', 'مسودات مكتوبة'), inc.filter(i => i.ask).length], [t('Approved', 'موافق عليها'), inc.filter(i => i.state === 'sent').length], [t('Reports', 'تقارير'), ms]],
      maint: [[t('Health checks', 'فحوصات سلامة'), tools + ms * 4], [t('Repairs booked', 'صيانات محجوزة'), inc.filter(i => i.alert.kind === 'maint').length], [t('Faults now', 'أعطال الآن'), S.pods.filter(p => p.lost || p.leak).length]],
      life: [[t('Dolphin detections today', 'رصد دلافين اليوم'), 23 + ms * 3], [t('New species', 'كائنات جديدة'), inc.filter(i => i.alert.kind === 'newspecies').length], [t('Sent to researchers', 'أُرسل للباحثين'), inc.filter(i => i.owner === 'life' && i.state === 'sent').length]],
    }[id].concat([[t('Tool calls', 'استدعاءات أدوات'), tools]]);
  }
  const pendingOf = id => (A() ? A().incidents : []).filter(i => i.owner === id && i.ask && i.state === 'open');
  const status = id => { const m = missions.find(x => x.ag === id && x.state === 'running'); return m ? t(`Working on: ${m.goal}`, `يعمل على: ${m.goal}`) : t('On duty', 'في الخدمة'); };
  const mRow = m => `<li class="mi ${m.state}"><div>${chip(m.ag)}<span class="mst">${MS[m.state]}</span>${m.state === 'running' ? `<small class="muted">${t('ETA', 'الوصول')} ${Math.max(0, Math.ceil((m.ends - Date.now()) / 1000))} ${t('s', 'ث')}</small>` : ''}</div><b>${esc(m.goal)}</b><small>${t('Why', 'السبب')}: ${esc(m.reason)} · ${t('Turtle', 'السلحفاة')} ${esc(m.turtle)}</small>${m.state === 'done' ? `<small class="ok-t">${esc(m.outcome)}</small>` : ''}${m.state === 'wait' ? `<div class="btns"><button class="btn p sm" data-mok="${m.id}">${t('Approve', 'موافقة')}</button><button class="btn sm" data-mno="${m.id}">${t('Reject', 'رفض')}</button></div>` : ''}</li>`;

  // ---------- pages ----------
  function teamBox() {
    const el = $('#teamBox'); if (!el) return;
    const au = window.TNSet ? TNSet.get('autonomy') : 'supervised';
    // the meeting room: six seats round one table, and the room's latest talk (agent steps + missions)
    const inc = A() ? A().incidents : [], open = inc.filter(i => i.state === 'open').length, run = missions.filter(m => m.state === 'running').length;
    const talk = IDS.flatMap(id => steps(id).slice(0, 6).map(s => ({ ag: id, t: s.t, txt: s.text }))).concat(missions.filter(m => m.state !== 'wait').map(m => ({ ag: m.ag, t: m.doneAt || m.at, txt: (m.state === 'done' ? '✓ ' : '▶ ') + m.goal }))).sort((a, b) => a.t < b.t ? 1 : -1).slice(0, 9);
    el.innerHTML = `<div class="card room"><div class="ch"><b>${t('Agents room', 'غرفة الوكلاء')}</b><span class="muted small">${t('the six agents work here together. Tap one to open its page.', 'الوكلاء الستة يعملون هنا معاً. اضغط على أي وكيل لفتح صفحته.')}</span></div>
      <div class="roomgrid"><div class="rtable"><div class="rdesk"><b>${open}</b><small>${t('open incidents', 'حوادث مفتوحة')}</small><b>${run}</b><small>${t('missions running', 'مهام جارية')}</small></div>${IDS.map((id, k) => { const p = pendingOf(id).length, a = (k * 60 - 90) * Math.PI / 180; return `<button class="seat" style="--ac:${AG[id].c};left:${(50 + 40 * Math.cos(a)).toFixed(1)}%;top:${(50 + 40 * Math.sin(a)).toFixed(1)}%" data-view-go="ag-${id}" title="${esc(status(id))}">${av(id, 58)}<b>${AG[id].n}</b>${p ? `<em>${p}</em>` : ''}</button>`; }).join('')}</div>
      <div class="rtalk"><h4>${t('Room talk', 'حديث الغرفة')}</h4><ul>${talk.map(x => `<li>${chip(x.ag)}<p>${esc(x.txt)}</p><small>${x.t}</small></li>`).join('') || `<li class="muted small">${t('Quiet. Run a demo scenario and watch them work.', 'هدوء. شغّل سيناريو تجريبياً وشاهدهم يعملون.')}</li>`}</ul></div></div></div>
      <div class="aggrid2">
        <div class="card"><div class="ch"><b>${t('Missions', 'المهام')}</b><span class="muted small">${t('started by the agents themselves, without an alert', 'يبدؤها الوكلاء بأنفسهم، دون إنذار')}</span></div>
          <div class="mboard">${['wait', 'planned', 'running', 'done'].map(s => { const l = missions.filter(m => m.state === s).slice(0, s === 'done' ? 4 : 6); return l.length || s !== 'wait' ? `<div><h4>${MS[s]} <span>${missions.filter(m => m.state === s).length}</span></h4><ul class="mlist">${l.map(mRow).join('') || `<li class="muted small">–</li>`}</ul></div>` : ''; }).join('')}</div></div>
        <div class="card"><div class="ch"><b>${t('Autonomy level', 'مستوى الاستقلالية')}</b><button class="linkb" data-view-go="settings">${t('All settings', 'كل الإعدادات')}</button></div>
          <div class="radios">${[['advisory', t('Advisory', 'استشاري'), t('only suggests', 'يقترح فقط')], ['supervised', t('Supervised', 'تحت الإشراف'), t('acts inside the reserve, asks before anything external', 'يتصرف داخل المحمية، ويسأل قبل أي شيء خارجي')], ['autonomous', t('Autonomous within guardrails', 'ذاتي ضمن الضوابط'), t('also closes low-risk alerts', 'يغلق أيضاً الإنذارات منخفضة الخطر')]].map(([v, l, d]) => `<label class="${au === v ? 'on' : ''}"><input type="radio" name="au2" value="${v}" data-set="autonomy" ${au === v ? 'checked' : ''}><b>${l}</b><small>${d}</small></label>`).join('')}</div>
          <div class="guard"><b>${t('Guardrails, always on', 'ضوابط تعمل دائماً')}</b><ul><li>${t('Never contacts the Coast Guard or EAD without your approval', 'لا يتواصل مع خفر السواحل أو هيئة البيئة دون موافقتك')}</li><li>${t('Never shares data', 'لا يشارك البيانات')}</li><li>${t('Never harms animals without a person', 'لا يؤذي الحيوانات دون شخص')}</li></ul></div></div>
      </div>`;
  }
  function agentPage(id) {
    const el = $(`#v-ag-${id}`); if (!el || (el.contains(document.activeElement) && document.activeElement.tagName === 'INPUT')) return; const g = AG[id], st = steps(id).slice(0, 25), pend = pendingOf(id), ms = missions.filter(m => m.ag === id);
    const dec = (A() ? A().incidents : []).filter(i => i.owner === id && i.state !== 'open').map(i => ({ at: i.t, txt: i.alert.title, out: i.state === 'sent' ? t('approved and sent (demo)', 'وُوفق عليها وأُرسلت (تجريبي)') : i.state === 'closed' ? t('closed by agent', 'أغلقها الوكيل') : t('rejected', 'مرفوضة') })).concat(ms.filter(m => m.state === 'done').map(m => ({ at: m.doneAt || m.at, txt: m.goal, out: m.outcome })));
    const chatOpen = el.querySelector('[data-chatin]'), keep = chatOpen ? chatOpen.value : '';
    el.innerHTML = `<button class="linkb back" data-view-go="agent">${TN_LANG === 'ar' ? '→' : '←'} ${t('Agents room', 'غرفة الوكلاء')}</button><div class="card aghead" style="--ac:${g.c}">${av(id, 72)}<div><h2>${g.n}</h2><p class="muted">${g.job}</p><span class="pill ok">${esc(status(id))}</span></div><div class="agstats">${stats(id).map(([k, v]) => `<span><b>${v}</b>${k}</span>`).join('')}</div></div>
      <div class="aggrid">
        <div class="card"><div class="ch"><b>${t('Live thinking log and tool calls', 'سجل التفكير المباشر واستدعاءات الأدوات')}</b></div><ol class="steps agsteps">${st.map(s => `<li class="${s.type}"><span>${A() ? ({ obs: t('Observed', 'رُصد'), think: t('Thinking', 'تحليل'), act: t('Action taken', 'إجراء تم'), ask: t('Needs your approval', 'بحاجة لموافقتك'), tool: t('Tool call', 'استدعاء أداة'), sugg: t('Suggests', 'يقترح') })[s.type] : ''}</span><p>${esc(s.text)} <small class="muted">${s.t} · ${esc(s.inc.alert.title)}</small></p></li>`).join('') || `<li class="muted small">${t('Nothing yet. Run a demo scenario.', 'لا شيء بعد. شغّل سيناريو تجريبياً.')}</li>`}</ol></div>
        <div class="agside">
          <div class="card"><div class="ch"><b>${t('Waiting for your approval', 'بانتظار موافقتك')}</b><span class="pill">${pend.length + ms.filter(m => m.state === 'wait').length}</span></div>${pend.map(i => A().incCard(i)).join('')}<ul class="mlist">${ms.filter(m => m.state === 'wait').map(mRow).join('')}</ul>${pend.length || ms.some(m => m.state === 'wait') ? '' : `<p class="muted small">${t('Nothing waiting.', 'لا شيء بالانتظار.')}</p>`}</div>
          <div class="card"><div class="ch"><b>${t('My missions', 'مهامي')}</b></div><ul class="mlist">${ms.slice(0, 6).map(mRow).join('') || `<li class="muted small">–</li>`}</ul></div>
          <div class="card"><div class="ch"><b>${t('What I decided today', 'ما قررته اليوم')}</b></div><ul class="declist">${dec.slice(0, 8).map(d => `<li><small>${d.at}</small><b>${esc(d.txt)}</b><span>${esc(d.out)}</span></li>`).join('') || `<li class="muted small">–</li>`}</ul></div>
          <div class="card"><div class="ch"><b>${t(`Ask the ${g.n}`, `اسأل ${g.n}`)}</b><span class="muted small">${A() && A().sample() ? t('answers by Claude', 'الإجابات من Claude') : t('rule-based answers', 'إجابات قائمة على القواعد')}</span></div><div class="chatlog" data-chatlog="${id}"></div><form class="tform" data-chatf="${id}"><input data-chatin="${id}" value="${esc(keep)}" aria-label="${t('Your question', 'سؤالك')}" placeholder="${t('Ask a question…', 'اطرح سؤالاً…')}"><button class="btn p">${t('Ask', 'اسأل')}</button></form></div>
        </div></div>`;
    paintChat(id);
  }

  // ---------- floating assistant ----------
  const BY_VIEW = { overview: 'watch', zones: 'water', analytics: 'reporter', agent: 'reporter', sound: 'life', pods: 'maint', energy: 'fleet', test: 'reporter', about: 'life', settings: 'reporter' };
  let fabOpen = false; const snoozed = {};
  const fabAgent = () => { const v = window.TNView ? TNView() : 'overview'; return v.startsWith('ag-') ? v.slice(3) : BY_VIEW[v] || 'watch'; };
  function suggestion(id) {
    const p = pendingOf(id)[0]; if (p) return { kind: 'inc', i: p, say: t(`"${p.alert.title}": the draft for ${p.to} is ready. Approve it?`, `"${p.alert.title}": المسودة لـ ${p.to} جاهزة. هل توافق؟`) };
    const w = missions.find(m => m.ag === id && m.state === 'wait'); if (w) return { kind: 'mis', m: w, say: t(`I planned: ${w.goal}. Because ${w.reason}.`, `خططت: ${w.goal}. لأن ${w.reason}.`) };
    if (snoozed[id] > Date.now() || missions.some(m => m.ag === id && m.state !== 'done')) return null;
    const x = IDEAS[id](); return { kind: 'idea', x, say: x.say };
  }
  function fab() {
    let el = $('#fab'); if (!el) { el = document.createElement('div'); el.id = 'fab'; document.body.appendChild(el); }
    if (el.contains(document.activeElement) && document.activeElement.tagName === 'INPUT') return;
    const id = fabAgent(), g = AG[id], n = IDS.reduce((s, k) => s + pendingOf(k).length + missions.filter(m => m.ag === k && m.state === 'wait').length, 0), sg = suggestion(id);
    const keep = el.querySelector('[data-fabin]'), kv = keep ? keep.value : '';
    el.innerHTML = `${fabOpen ? `<div class="fabpanel" role="dialog" aria-label="${g.n}" style="--ac:${g.c}"><header>${av(id, 34)}<div><b>${g.n}</b><small>${g.job}</small></div><button class="x" data-fabx aria-label="${t('Close', 'إغلاق')}">×</button></header>
      ${sg ? `<p>${esc(sg.say)}</p><div class="btns"><button class="btn p sm" data-fabdo>${sg.kind === 'inc' ? t('Approve and send', 'موافقة وإرسال') : t('Do it', 'نفّذ')}</button><button class="btn sm" data-fabno>${t('Not now', 'ليس الآن')}</button>${sg.kind === 'inc' ? `<button class="btn ghost sm" data-view-go="ag-${id}">${t('Details', 'التفاصيل')}</button>` : ''}</div>` : `<p class="muted">${t('All quiet. I am watching.', 'كل شيء هادئ. أنا أراقب.')}</p>`}
      <div class="chatlog sm" data-chatlog="fab"></div><form class="tform" data-fabf><input data-fabin value="${esc(kv)}" aria-label="${t('Ask', 'اسأل')}" placeholder="${t('Quick question…', 'سؤال سريع…')}"><button class="btn p sm">${t('Ask', 'اسأل')}</button></form></div>` : ''}
      <button class="fabbtn" style="--ac:${g.c}" data-fabtog aria-expanded="${fabOpen}" aria-label="${g.n}${n ? ' · ' + n + ' ' + t('suggestions', 'اقتراحات') : ''}">${av(id, 52)}${n ? `<em>${n}</em>` : ''}</button>`;
    el._sg = sg; el._id = id; if (fabOpen) paintChat('fab', el.querySelector('[data-chatlog="fab"]'));
  }

  // ---------- render + events ----------
  function renderAll() {
    fab(); const v = window.TNView ? TNView() : '';
    if (v === 'agent') teamBox();
    if (v.startsWith('ag-')) agentPage(v.slice(3));
  }
  document.addEventListener('click', e => {
    const el = e.target.closest('[data-plan],[data-mok],[data-mno],[data-fabtog],[data-fabx],[data-fabdo],[data-fabno]'); if (!el) return;
    const d = el.dataset;
    if (d.plan) plan(A().incidents.find(i => i.id === +d.plan));
    else if (d.mok) { const m = missions.find(x => x.id === +d.mok); m.state = 'planned'; start(m); }
    else if (d.mno) { const m = missions.find(x => x.id === +d.mno); m.state = 'done'; m.outcome = t('Rejected by operator', 'رفضها المشغّل'); m.doneAt = hm(); }
    else if ('fabtog' in d || 'fabx' in d) fabOpen = 'fabtog' in d ? !fabOpen : false;
    else if ('fabdo' in d) { const f = $('#fab'), sg = f._sg; if (sg && sg.kind === 'inc') { const b = document.querySelector(`[data-ap="${sg.i.id}"]`); if (b) b.click(); else { sg.i.state = 'sent'; } } else if (sg && sg.kind === 'mis') { sg.m.state = 'planned'; start(sg.m); } else if (sg) { const m = fromIdea(sg.x, 'planned'); setTimeout(() => start(m), 300); } }
    else if ('fabno' in d) snoozed[$('#fab')._id] = Date.now() + 60000;
    emit(); renderAll();
  });
  document.addEventListener('submit', e => {
    const f = e.target;
    if (f.dataset.chatf) { e.preventDefault(); const inp = f.querySelector('input'), q = inp.value.trim(); if (q) { inp.value = ''; askAgent(f.dataset.chatf, q); } }
    else if ('fabf' in f.dataset) { e.preventDefault(); const inp = f.querySelector('input'), q = inp.value.trim(); if (q) { inp.value = ''; const id = $('#fab')._id; chats.fab = chats.fab || []; askAgent('fab', q, f.parentNode.querySelector('[data-chatlog="fab"]')); } }
  });
  AG.fab = AG.watch; // the floating chat uses the generic context
  S.on(renderAll);
  window.TNTeam = { chip, dot, handoff, escBadge, canPlan: () => !!(A() && A().sample()), render: renderAll, AG, av, missions };
  renderAll();
})();

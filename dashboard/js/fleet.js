// TurtleNet "Turtles & buoys": numbered page per turtle, page per buoy, health checks,
// self-defence, tether-cut recovery and team coordination between the 4 turtles (demo data).
(function () {
  const S = window.TNSim, $ = s => document.querySelector(s);
  const R = (a, b) => a + Math.random() * (b - a), PI = Math.PI;
  const DIR = { 1: t('East', 'الشرق'), 2: t('North', 'الشمال'), 3: t('West', 'الغرب'), 4: t('South', 'الجنوب') };
  const ROLE = r => ({ Listening: t('Listening', 'تستمع'), Patrolling: t('Patrolling', 'تقوم بدورية'), Sleeping: t('Sleeping', 'نائمة'), Checking: t('Checking', 'تتحقق'), Surfaced: t('Surfaced', 'على السطح') }[r] || r);
  const K = 2.6; // svg units per metre
  const now = () => new Date().toTimeString().slice(0, 8);
  const team = { A: { boat: null, animal: null, log: [] }, B: { boat: null, animal: null, log: [] } };
  let selB = 'A', selN = 0, timers = [];

  function fresh(p) {
    const n = +p.id[1];
    Object.assign(p, { n, home: (n - 1) * PI / 2, role: ['Listening', 'Patrolling', 'Sleeping', 'Patrolling'][n - 1], tether: true, tension: R(40, 70),
      leak: false, shock: R(.2, .6), thr: true, btemp: R(29, 33), gps: false, lost: false, ta: null, tr: null, lock: false, db: R(92, 100),
      t24: Array.from({ length: 24 }, (_, k) => 23 + .5 * Math.sin(k / 3.8) + R(-.15, .15)) });
  }
  S.pods.forEach(p => { fresh(p); p.ang = p.home + R(-.3, .3); });
  const pod = (b, n) => S.podById(b + n);
  const buoyPods = b => S.pods.filter(p => p.buoy === b);
  const active = b => buoyPods(b).filter(p => !p.lost);
  const xy = p => [Math.cos(p.ang) * p.dist * K, -Math.sin(p.ang) * p.dist * K];
  function tl(b, msg) { team[b].log.unshift({ t: now(), msg }); team[b].log = team[b].log.slice(0, 40); S.log_(msg); }
  const later = (ms, f) => timers.push(setTimeout(() => { f(); S.listeners.forEach(x => x()); }, ms));
  const status = p => p.lost ? 'r' : p.leak ? 'r' : p.role === 'Checking' || p.shock > 2 ? 'y' : '';
  const roleTxt = p => p.lost ? t('Tether cut · surfaced', 'انقطع الحبل · على السطح') : p.leak ? t('Fault · needs repair', 'عطل · تحتاج صيانة') : ROLE(p.role);

  function spread(b) {
    const act = active(b).sort((p, q) => p.home - q.home), w = 2 * PI / act.length, s0 = act[0].home;
    act.forEach((p, i) => { p.home = act.length === 4 ? (p.n - 1) * PI / 2 : s0 + i * w; p.ta = p.home; p.tr = 26; p.lock = true; });
  }

  // movement loop: turtles drive to targets with their thrusters, otherwise stay in their sector
  setInterval(() => {
    S.pods.forEach(p => {
      if (p.ta != null) { const d = Math.atan2(Math.sin(p.ta - p.ang), Math.cos(p.ta - p.ang)); p.ang += d * .05; if (Math.abs(d) < .01) p.ta = null; }
      if (p.tr != null) { p.dist += (p.tr - p.dist) * .05; if (Math.abs(p.tr - p.dist) < .2) p.tr = null; }
      if (p.ta == null && p.tr == null && !p.lost) { p.lock = false; p.ang += Math.atan2(Math.sin(p.home - p.ang), Math.cos(p.home - p.ang)) * .004; p.dist = Math.min(p.dist, 35); }
    });
    if ($('#v-pods').classList.contains('active')) drawRadar();
  }, 50);

  function sector(r, a0, a1) { // math angles (radians, CCW from east)
    const P = a => [r * Math.cos(a), -r * Math.sin(a)], [x0, y0] = P(a0), [x1, y1] = P(a1);
    return `M0 0L${x0.toFixed(1)} ${y0.toFixed(1)}A${r} ${r} 0 ${a1 - a0 > PI ? 1 : 0} 0 ${x1.toFixed(1)} ${y1.toFixed(1)}Z`;
  }
  // shortcut: boat speed limits are not encoded yet; the alert points rangers to the official map instead of inventing a number
  const BOAT_RULE = { speed: t('~2 kn (idling)', '~2 عقدة (محرك في وضع الخمول)'), limit: t('max 10 kn in MPA core zones, passing through only (20 kn at night elsewhere)', 'بحد أقصى 10 عقد في المناطق الأساسية للمحميات البحرية، للعبور فقط (20 عقدة ليلاً في غيرها)'), src: t('Abu Dhabi Maritime Safety Map (2025)', 'خريطة السلامة البحرية لأبوظبي (2025)') };
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const RR = 112, D2R = PI / 180;
  const P = (bearing, r) => [Math.sin(bearing * D2R) * r, -Math.cos(bearing * D2R) * r]; // compass bearing, clockwise from north
  function glyph(p) {
    const [x, y] = xy(p), c = p.lost ? '#ff5c70' : p.leak ? '#ff9147' : '#3ee0c4', h = -(p.ta != null ? p.ta : p.ang) * 180 / PI;
    return `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)})" data-n="${p.n}"><circle r="16" fill="transparent"/>${p.n === selN ? `<circle r="15" fill="none" stroke="#f4f9fa" stroke-width="1.2" stroke-dasharray="3 2.4"/>` : ''}
      ${p.lost ? '<circle r="10" fill="none" stroke="#ff5c70" stroke-width="1.2"><animate attributeName="r" values="9;22" dur="1.6s" repeatCount="indefinite"/><animate attributeName="opacity" values="1;0" dur="1.6s" repeatCount="indefinite"/></circle>' : ''}
      <g transform="rotate(${h.toFixed(0)})"><g fill="#2a8f80"><ellipse cx="-4" cy="-5.5" rx="3.2" ry="1.7" transform="rotate(-35 -4 -5.5)"/><ellipse cx="-4" cy="5.5" rx="3.2" ry="1.7" transform="rotate(35 -4 5.5)"/><ellipse cx="4.5" cy="-6.5" rx="4.4" ry="1.8" transform="rotate(-25 4.5 -6.5)"/><ellipse cx="4.5" cy="6.5" rx="4.4" ry="1.8" transform="rotate(25 4.5 6.5)"/></g>
      <circle cx="9.5" r="2.6" fill="#cfe9e4"/><ellipse rx="7.8" ry="6" fill="#0f3b3f" stroke="${c}" stroke-width="1.5"/><path d="M-3.5 0h7M-1.8-3l3.6 6M1.8-3l-3.6 6" stroke="${c}" stroke-width=".7" opacity=".8"/></g>
      <text y="-11" font-size="10" font-weight="700" fill="#f4f9fa" text-anchor="middle" style="paint-order:stroke;stroke:#081c29;stroke-width:3.5px;font-family:Bricolage,sans-serif">${p.n}</text></g>`;
  }
  function drawRadar() {
    const svg = $('#radar2'); if (!svg) return;
    const act = active(selB), w = 2 * PI / act.length;
    let s = `<circle r="${RR}" fill="#081c29" stroke="rgba(140,200,220,.3)"/>`;
    act.forEach(p => s += `<path d="${sector(RR, p.home - w / 2, p.home + w / 2)}" fill="#3ee0c4" fill-opacity="${p.n === selN ? .16 : p.n % 2 ? .045 : .085}" stroke="#3ee0c4" stroke-opacity=".22" stroke-width=".6"/>`);
    [10, 20, 30, 40].forEach(m => s += `<circle r="${m * K}" fill="none" stroke="rgba(140,200,220,${m < 40 ? .13 : .22})" ${m < 40 ? 'stroke-dasharray="2 4"' : ''}/><text x="${m * K * .71 + 2}" y="${-m * K * .71 - 2}" fill="#7d97a3" font-size="7.5">${m} ${t('m', 'م')}</text>`);
    for (let d = 0; d < 360; d += 5) { const L = d % 30 ? (d % 10 ? 2 : 4) : 7, [x0, y0] = P(d, RR), [x1, y1] = P(d, RR + L); s += `<line x1="${x0.toFixed(1)}" y1="${y0.toFixed(1)}" x2="${x1.toFixed(1)}" y2="${y1.toFixed(1)}" stroke="rgba(140,200,220,${d % 30 ? .3 : .55})"/>`; }
    for (let d = 0; d < 360; d += 30) { const [x, y] = P(d, RR + 15), card = { 0: t('N', 'ش'), 90: t('E', 'ق'), 180: t('S', 'ج'), 270: t('W', 'غ') }[d];
      s += `<text x="${x.toFixed(1)}" y="${(y + 3).toFixed(1)}" text-anchor="middle" font-size="${card ? 9.5 : 7}" font-weight="${card ? 700 : 500}" fill="${card ? '#e8cf9c' : '#7d97a3'}">${card || String(d).padStart(3, '0')}</text>`; }
    if (!reduceMotion) { const b = (Date.now() / 6000 % 1) * 360, m = PI / 2 - b * D2R, st = 5 * D2R;
      for (let k = 0; k < 8; k++) s += `<path d="${sector(RR, m + k * st, m + (k + 1) * st)}" fill="#3ee0c4" fill-opacity="${(.11 * (1 - k / 8)).toFixed(3)}"/>`;
      const [lx, ly] = P(b, RR); s += `<line x1="0" y1="0" x2="${lx.toFixed(1)}" y2="${ly.toFixed(1)}" stroke="#3ee0c4" stroke-opacity=".55" stroke-width=".8"/>`; }
    buoyPods(selB).forEach(p => { const [x, y] = xy(p);
      s += p.lost ? `<path d="M0 0L${(x * .3).toFixed(1)} ${(y * .3).toFixed(1)}" stroke="#ff5c70" stroke-width="1.3" stroke-dasharray="2 2"/>`
        : `<path d="M0 0Q${(x * .5 + y * .12).toFixed(1)} ${(y * .5 - x * .12).toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)}" fill="none" stroke="#e8cf9c" stroke-width="1.1" opacity=".6"/>`; });
    const fr = team[selB].friend;
    if (fr) s += `<g transform="translate(${fr.x} ${fr.y})"><path d="M-8 2H8L6 6H-6ZM-3 2V-4H3V2Z" fill="#6cb6ff" stroke="#081c29" stroke-width=".8"/><text y="-8" font-size="8" font-weight="700" fill="#6cb6ff" text-anchor="middle" style="paint-order:stroke;stroke:#081c29;stroke-width:3px">${t('Coast Guard · AIS', 'خفر السواحل · AIS')}</text></g>`;
    const bt = team[selB].boat;
    if (bt) { bt.heard.forEach(n => { const [x, y] = xy(pod(selB, n)); s += `<line x1="${x.toFixed(1)}" y1="${y.toFixed(1)}" x2="${bt.x}" y2="${bt.y}" stroke="#f4c34f" stroke-width="1.2" stroke-dasharray="4 3"/>`; });
      s += `<g transform="translate(${bt.x} ${bt.y})"><path d="M-7 2H7L5 6H-5ZM-1 2V-6L5 1Z" fill="#f4c34f"/><text y="-10" font-size="8" font-weight="700" fill="#f4c34f" text-anchor="middle" style="paint-order:stroke;stroke:#081c29;stroke-width:3px">${t('Boat ~1.4 km', 'قارب ~1.4 كم')}</text></g>`; }
    const an = team[selB].animal;
    if (an) { const [x, y] = xy(pod(selB, an)); s += `<g transform="translate(${(x * .55).toFixed(1)} ${(y * .55 + 8).toFixed(1)})"><path d="M-10 0Q0-6 10 0Q0 5-10 0ZM10 0l5-4v8Z" fill="#93adb9"/><circle r="10" fill="none" stroke="#f4c34f" stroke-width="1"><animate attributeName="r" values="7;20" dur="1s" repeatCount="indefinite"/><animate attributeName="opacity" values="1;0" dur="1s" repeatCount="indefinite"/></circle></g>`; }
    s += `<circle r="13" fill="none" stroke="#e8cf9c" stroke-opacity=".3"/><circle r="8.5" fill="#e8cf9c" stroke="#081c29" stroke-width="2"/><circle r="3" fill="#081c29"/><text y="25" font-size="8" font-weight="700" letter-spacing=".8" fill="#e8cf9c" text-anchor="middle" style="paint-order:stroke;stroke:#081c29;stroke-width:3px">${t('BUOY', 'عوامة')} ${selB}</text>`;
    buoyPods(selB).forEach(p => s += glyph(p));
    svg.innerHTML = s;
  }

  const cell = (v, l, cls) => `<div class="${cls || ''}"><b>${v}</b><span>${l}</span></div>`;
  const ck = (l, st, txt) => `<li><span>${l}</span><span class="${st === 1 ? 'ck-ok' : st === 0 ? 'ck-bad' : 'ck-w'}">${txt}</span></li>`;
  function gps(p) { const [la, lo] = S.podLatLon(p); return `${la.toFixed(5)}° N, ${lo.toFixed(5)}° E`; }

  function render() {
    const b = S.buoys.find(x => x.id === selB), name = b.name.split(' · ')[1], act = active(selB).length;
    $('#buoySel').innerHTML = S.buoys.map(x => `<button class="btn ${x.id === selB ? 'p' : ''}" data-fb="${x.id}">${x.name}</button>`).join('');
    $('#nums').innerHTML = `<button class="numb wide ${!selN ? 'on' : ''}" data-fn="0">${t('Buoy', 'العوامة')} ${selB}</button>` + buoyPods(selB).map(p => `<button class="numb ${p.n === selN ? 'on' : ''}" data-fn="${p.n}" aria-label="${t('Turtle', 'السلحفاة')} ${p.n}">${p.n}<i class="${status(p)}"></i></button>`).join('');
    const bt = team[selB].boat, bn = $('#boatNote');
    bn.hidden = !bt; if (bt) bn.innerHTML = `<b>${t(`Boat heard by Turtle ${bt.heard.join(' and ')}`, `السلحفاة ${bt.heard.join(' و')} سمعت قارباً`)}</b><span>${t('~1.4 km SW · est. speed', '~1.4 كم جنوب غرب · السرعة التقديرية')} ${BOAT_RULE.speed} · ${t('speed limit', 'حد السرعة')}: ${BOAT_RULE.limit}</span><small>${t('Source', 'المصدر')}: ${BOAT_RULE.src}</small>`;
    $('#radTitle').textContent = t(`Buoy ${selB} team · ${name}`, `فريق العوامة ${selB} · ${name}`);
    $('#teamPill').textContent = act === 4 ? t('4 of 4 active · all sides covered', '4 من 4 نشطة · كل الجهات مغطاة') : t(`${act} of 4 active · sectors widened`, `${act} من 4 نشطة · القطاعات وُسّعت`); $('#teamPill').className = 'pill ' + (act === 4 ? 'ok' : 'bad');
    const el = $('#fdetail');
    if (!selN) {
      el.innerHTML = `<div class="fhead"><div><h2>${t('Buoy', 'العوامة')} ${selB}</h2><div class="muted">${t(`${name} reserve · leader of 4 turtles`, `محمية ${name} · تقود 4 سلاحف`)} · ${b.lat.toFixed(3)}° ${t('N', 'ش')}, ${b.lon.toFixed(3)}° ${t('E', 'ق')}</div></div><span class="pill ${act === 4 ? 'ok' : 'bad'}">${t(`${act} of 4 turtles active`, `${act} من 4 سلاحف نشطة`)}</span></div>
        <h3 class="sec" style="margin-top:0">${t('Battery · LiFePO4 1,000 Wh', 'البطارية · LiFePO4 بسعة 1,000 واط·ساعة')}</h3><div class="batt"><div class="f" style="width:${b.battery}%"></div></div>
        <div class="mx" style="margin-top:10px">${cell(Math.round(b.battery) + '%', t('battery', 'البطارية'))}${cell(Math.round(S.solarW || 0) + ' W', t('solar now', 'الشمسية الآن'))}${cell(b.wave + t(' m', ' م'), t('waves', 'الأمواج'))}${cell(S.mode === 'Storm' ? t('Storm', 'عاصفة') : t('Normal', 'عادي'), t('power mode', 'وضع الطاقة'), S.mode === 'Storm' ? 'warn' : '')}${cell(t('Good', 'جيد'), t('LoRa link', 'اتصال LoRa'))}${cell(t('Weak', 'ضعيف'), '4G')}${cell(t('Standby', 'احتياط'), t('satellite', 'القمر الصناعي'))}${cell(t('0.8 m', '0.8 م'), t('anchor drift', 'انجراف المرساة'))}</div>
        <h3 class="sec">${t('Its 4 turtles', 'سلاحفها الأربع')}</h3><div class="mini4">${buoyPods(selB).map(p => `<button class="pc" data-fn="${p.n}"><h4><span><b>${p.n}</b>${p.lost ? t('No sector', 'بلا قطاع') : DIR[p.n]}</span><span class="pill ${p.lost || p.leak ? 'bad' : status(p) ? 'warn' : 'ok'}">${roleTxt(p)}</span></h4><div class="muted small">${t('Battery', 'البطارية')} ${Math.round(p.battery)}% · ${t('depth', 'العمق')} ${p.depth.toFixed(1)} ${t('m', 'م')} · ${t(`${p.dist.toFixed(0)} m from buoy`, `${p.dist.toFixed(0)} م من العوامة`)}</div></button>`).join('')}</div>
        ${selB === 'B' ? `<h3 class="sec">${t('About Al Yasat', 'عن محمية الياسات')}</h3><p class="muted small">${t("Marine protected area in the far south-west of Abu Dhabi: 4 islands and surrounding waters, 2,256 km² (WDPA). Sea turtles, dolphins and dugongs live, breed and feed here; 18+ hard coral species; a large breeding colony of endangered Socotra cormorants and flamingos; about 7% of Abu Dhabi's biodiversity. Licensed line-and-rod fishing is allowed (AD Maritime map).", 'منطقة بحرية محمية في أقصى جنوب غرب أبوظبي: 4 جزر والمياه المحيطة بها، بمساحة 2,256 كم² (WDPA). تعيش فيها السلاحف البحرية والدلافين والأطوم وتتكاثر وتتغذى؛ وفيها أكثر من 18 نوعاً من المرجان الصلب؛ ومستعمرة تكاثر كبيرة لطائر غاق سقطرى المهدد بالانقراض والفلامنجو؛ ونحو 7% من التنوع البيولوجي في أبوظبي. يُسمح بالصيد بالخيط والسنارة بترخيص (خريطة أبوظبي البحرية).')}</p>` : ''}<h3 class="sec">${t('Team log', 'سجل الفريق')}</h3><div class="tlog">${team[selB].log.map(l => `<div><span>${l.t}</span>${l.msg}</div>`).join('') || `<div class="muted">${t('No team events yet.', 'لا أحداث للفريق بعد.')}</div>`}</div>`;
      return;
    }
    const p = pod(selB, selN);
    el.innerHTML = `<div class="fhead"><div><h2>${t('Turtle', 'السلحفاة')} ${p.n}</h2><div class="muted">${t('Buoy', 'العوامة')} ${selB} · ${name} · ${p.lost ? t('out of service', 'خارج الخدمة') : t('guards the ' + (act === 4 ? DIR[p.n] : 'wider ' + DIR[p.n]) + ' side', 'تحرس جهة ' + DIR[p.n] + (act === 4 ? '' : ' (قطاع أوسع)'))} · ${t(`${p.dist.toFixed(0)} m from buoy`, `${p.dist.toFixed(0)} م من العوامة`)}</div></div><span class="pill ${p.lost || p.leak ? 'bad' : status(p) ? 'warn' : 'ok'}">${roleTxt(p)}</span></div>
      ${p.lost ? `<div class="recover"><b>${t(`Send a boat to collect Turtle ${p.n}.`, `أرسل قارباً لاستعادة السلحفاة ${p.n}.`)}</b> ${t('It is floating at the surface at', 'إنها طافية على السطح عند')} <code dir="ltr">${gps(p)}</code>${t('. GPS tracker and light are on, sending every 30 s.', '. جهاز التتبع والضوء يعملان، ويرسلان كل 30 ثانية.')}</div>` : ''}
      <h3 class="sec">${t('Battery', 'البطارية')}</h3>
      <div class="blab"><span>${p.lost ? t('Reserve unlocked, used to surface', 'فُتح الاحتياطي واستُخدم للصعود') : t('Normal use stops at the locked reserve', 'الاستخدام العادي يتوقف عند الاحتياطي المقفل')}</span><b>${Math.round(p.battery)}%</b></div>
      <div class="batt ${p.battery < 35 ? 'low' : ''}"><div class="f" style="width:${p.battery}%"></div><div class="res"></div></div>
      <div class="resnote"><svg viewBox="0 0 16 16" aria-hidden="true"><rect x="3" y="7" width="10" height="7" rx="1.5"/><path d="M5.5 7V5a2.5 2.5 0 0 1 5 0v2"/></svg>${t('25% locked reserve, only to surface if the tether is cut', 'احتياطي مقفل 25%، فقط للصعود إذا انقطع الحبل')}</div>
      <h3 class="sec">${t('Health checks', 'فحوصات السلامة')}</h3><ul class="checks">${ck(t('Tether (power + data)', 'الحبل (طاقة + بيانات)'), p.tether ? 1 : 0, p.tether ? t('Connected', 'متصل') : t('CUT', 'مقطوع'))}${ck(t('Water leak sensor', 'حساس تسرب الماء'), p.leak ? 0 : 1, p.leak ? t('WET', 'مبتل') : t('Dry', 'جاف'))}${ck(t('Bump / bite (IMU)', 'صدمة / عضة (IMU)'), p.shock > 2 ? 2 : 1, p.shock.toFixed(1) + ' g')}${ck(t('Thrusters (4)', 'الدوافع (4)'), p.thr ? 1 : 0, p.thr ? t('All OK', 'كلها سليمة') : t('Fault', 'عطل'))}
        ${ck(t('Battery temperature', 'حرارة البطارية'), 1, p.btemp.toFixed(0) + ' °C')}${ck(t('Hydrophones (2)', 'الهيدروفونات (2)'), 1, t('OK', 'سليم'))}${ck(t('Water sensors (6)', 'حساسات الماء (6)'), 1, t('OK', 'سليم'))}${ck(t('Self-defence (sound + light)', 'الدفاع الذاتي (صوت + ضوء)'), team[selB].animal === p.n ? 2 : 1, team[selB].animal === p.n ? t('ACTIVE', 'مُفعّل') : t('Ready', 'جاهز'))}</ul>
      <h3 class="sec">${t('Position and tether', 'الموقع والحبل')}</h3><div class="mx">${cell(p.depth.toFixed(1) + t(' m', ' م'), t('depth', 'العمق'))}${cell(p.tension.toFixed(0) + ' N', t('tether pull', 'شدّ الحبل'), p.tether ? '' : 'bad')}${cell(p.dist.toFixed(0) + t(' m', ' م'), t('from buoy', 'من العوامة'))}${cell(p.lost ? t('ON', 'يعمل') : t('Armed', 'جاهز'), t('GPS tracker', 'جهاز تتبع GPS'), p.lost ? 'bad' : '')}</div>
      <h3 class="sec">${t('Water quality', 'جودة المياه')}</h3><div class="mx">${cell(p.temp.toFixed(1) + ' °C', t('temperature', 'الحرارة'))}${cell(p.sal.toFixed(1), t('salinity PSU', 'الملوحة PSU'))}${cell(p.do.toFixed(1), t('O₂ mg/L', 'الأكسجين ملغ/لتر'), p.do < 4.5 ? 'warn' : '')}${cell(p.ph.toFixed(2), t('pH', 'الحموضة pH'))}</div>
      <div class="mx" style="margin-top:8px">${cell(p.chl.toFixed(1), t('chlorophyll µg/L', 'الكلوروفيل ميكروغرام/لتر'), p.chl > 5 ? 'warn' : '')}${cell(p.turb.toFixed(1), t('turbidity NTU', 'العكارة NTU'))}${cell(p.ri.toFixed(3), t('refractive idx', 'معامل الانكسار'), p.ri > 1.4 ? 'warn' : '')}${cell(p.uv.toFixed(0), t('UV fluor. (oil)', 'تألّق UV (زيت)'), p.uv > 10 ? 'warn' : '')}</div>
      <h3 class="sec">${t('Sound', 'الصوت')}</h3><div class="mx">${cell(p.db.toFixed(0) + ' dB', t('sound level', 'مستوى الصوت'), p.db > 112 ? 'warn' : '')}${cell(ROLE(p.role), t('duty', 'المهمة'))}${cell(t('2 OK', '2 سليمان'), t('hydrophones', 'الهيدروفونات'))}${cell(DIR[p.n], t('sector', 'القطاع'))}</div>
      <h3 class="sec">${t('Water temperature, last 24 h', 'حرارة الماء، آخر 24 ساعة')}</h3><canvas id="t24"></canvas>
      ${window.TNPhotos ? TNPhotos.forPod(p.id) : ''}
      <button class="btn" data-zone="${p.id}">${t('Open water zone', 'افتح منطقة المياه')}</button>
      <button class="btn back" data-fn="0"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M10 3L5 8l5 5"/></svg>${t('Back to Buoy', 'العودة إلى العوامة')} ${selB}</button>`;
    drawT24(p);
  }
  function drawT24(p) {
    const c = $('#t24'); if (!c) return; const W = c.width = c.clientWidth, H = c.height = 120, g = c.getContext('2d'), m = 8, lo = 21.5, hi = 25;
    const X = i => m + i * (W - 2 * m) / 23, Y = v => H - 18 - (v - lo) / (hi - lo) * (H - 26);
    g.fillStyle = 'rgba(22,194,176,.14)'; g.fillRect(m, Y(24), W - 2 * m, Y(22) - Y(24));
    g.font = t('12px Instrument, sans-serif', '12px "IBM Plex Sans Arabic", Tahoma, sans-serif'); g.fillStyle = '#4f6680'; g.fillText(t('normal 22–24 °C', 'طبيعي 22–24 °م'), m + 4, Y(24) + 14); g.fillText(t('24 h ago', 'قبل 24 ساعة'), m, H - 2); g.textAlign = 'right'; g.fillText(t('now', 'الآن'), W - m, H - 2); g.textAlign = 'left';
    g.strokeStyle = '#08756b'; g.lineWidth = 2; g.beginPath(); p.t24.forEach((v, i) => i ? g.lineTo(X(i), Y(v)) : g.moveTo(X(i), Y(v))); g.stroke();
  }

  function go(b, n) { selB = b; selN = n; if (window.TNShow) TNShow('pods'); render(); drawRadar(); }
  document.addEventListener('click', e => {
    const t = e.target.closest('[data-fb],[data-fn],[data-n],[data-f],[data-go]'); if (!t) return;
    if (t.dataset.fb) return go(t.dataset.fb, 0);
    if (t.dataset.fn != null) return go(selB, +t.dataset.fn);
    if (t.dataset.n) return go(selB, +t.dataset.n);
    if (t.dataset.f) { F[t.dataset.f](); S.listeners.forEach(x => x()); return; }
    if (t.dataset.go) { const id = t.dataset.go.trim(); if (/^[AB][1-4]$/.test(id)) go(id[0], +id[1]); }
  });

  const F = {
    animal() { const p = pod(selB, 4); if (p.lost) return; team[selB].animal = 4; p.shock = 2.6;
      S.addAlert({ level: 'y', kind: 'fault', pod: p.id, title: t('Animal near Turtle 4 tether', 'حيوان قرب حبل السلحفاة 4'), detail: t(`Buoy ${selB} · large animal (~2 m) circling the tether, one bump on the shell (2.6 g) · self-defence ON: soft sound pulse + flashing light · no electric shock (protected species)`, `العوامة ${selB} · حيوان كبير (~2 م) يدور حول الحبل، صدمة واحدة على الدرع (2.6 g) · الدفاع الذاتي مُفعّل: نبضة صوتية خفيفة + ضوء وامض · بلا صعق كهربائي (أنواع محمية)`), conf: .8 });
      tl(selB, t('Turtle 4: animal near tether, self-defence on (sound pulse + light)', 'السلحفاة 4: حيوان قرب الحبل، الدفاع الذاتي مُفعّل (نبضة صوتية + ضوء)'));
      later(7000, () => { team[selB].animal = null; p.shock = .4; tl(selB, t('Turtle 4: animal moved away, self-defence off, tether OK', 'السلحفاة 4: ابتعد الحيوان، أُطفئ الدفاع الذاتي، الحبل سليم')); }); },
    cut() { const p = pod(selB, 3); if (p.lost) return; Object.assign(p, { lost: true, tether: false, tension: 0, role: 'Surfaced', lock: true, ta: p.ang + .35, tr: 47 });
      S.addAlert({ level: 'r', kind: 'fault', pod: p.id, title: t('URGENT: Turtle 3 tether cut', 'عاجل: انقطع حبل السلحفاة 3'), detail: t(`Buoy ${selB} · power and data lost at ${now()} · Turtle 3 used its 25% reserve to rise to the surface · GPS tracker + light ON at ${gps({ ...p, ang: p.ang + .35, dist: 47 })} · send a boat to collect it`, `العوامة ${selB} · انقطعت الطاقة والبيانات عند ${now()} · استخدمت السلحفاة 3 احتياطي 25% للصعود إلى السطح · جهاز التتبع + الضوء يعملان عند ${gps({ ...p, ang: p.ang + .35, dist: 47 })} · أرسل قارباً لاستعادتها`), conf: .97 });
      tl(selB, t('Turtle 3: tether cut, switching to 25% reserve, rising to the surface', 'السلحفاة 3: انقطع الحبل، التحويل إلى احتياطي 25%، تصعد إلى السطح'));
      later(1500, () => { p.depth = 0; tl(selB, t('Turtle 3: at the surface, GPS tracker sending every 30 s', 'السلحفاة 3: على السطح، جهاز التتبع يرسل كل 30 ثانية')); });
      later(2500, () => { spread(selB); tl(selB, t(`Buoy ${selB}: Turtles 1, 2 and 4 spread out to cover Turtle 3's area`, `العوامة ${selB}: السلاحف 1 و2 و4 تنتشر لتغطية منطقة السلحفاة 3`)); }); },
    leak() { const p = pod(selB, 1); if (p.leak || p.lost) return; Object.assign(p, { leak: true, depth: 3, thr: true });
      S.addAlert({ level: 'r', kind: 'fault', pod: p.id, title: t('Turtle 1: water leak', 'السلحفاة 1: تسرّب ماء'), detail: t(`Buoy ${selB} · leak sensor wet in the rear compartment · Turtle 1 moved up to 3 m and slowed its thrusters · "I am damaged, come and fix me"`, `العوامة ${selB} · حساس التسرب مبتل في الحجرة الخلفية · صعدت السلحفاة 1 إلى عمق 3 م وأبطأت دوافعها · «أنا متضررة، تعالوا أصلحوني»`), conf: .95 });
      tl(selB, t('Turtle 1: water leak detected, moving to 3 m, asking for repair', 'السلحفاة 1: رُصد تسرب ماء، تنتقل إلى عمق 3 م، وتطلب الصيانة'));
      later(2000, () => tl(selB, t(`Buoy ${selB}: Turtles 2 and 4 listen wider while Turtle 1 is weak`, `العوامة ${selB}: السلحفاتان 2 و4 توسّعان نطاق الاستماع بينما السلحفاة 1 ضعيفة`))); },
    reset() { timers.forEach(clearTimeout); timers = []; ['A', 'B'].forEach(b => { team[b].boat = null; team[b].animal = null; });
      S.pods.forEach(p => { const a = p.ang, d = Math.min(p.dist, 35); fresh(p); p.ang = a; p.dist = d; p.ta = p.home; p.tr = 26; p.lock = true; p.depth = R(4, 10); });
      tl(selB, t('Reset: all 8 turtles back to normal, each guarding its own side', 'إعادة ضبط: عادت السلاحف الثماني إلى وضعها الطبيعي، كل واحدة تحرس جهتها')); }
  };

  // boat scenario with teamwork: one turtle hears, the nearest one checks, 2 must agree before orange
  S.scenarios.boat = function () {
    const b = 'B', p3 = pod(b, 3), p4 = pod(b, 4);
    team[b].boat = { x: -110, y: 62, heard: [3] }; p3.role = 'Listening'; p3.db = 118;
    S.addAlert({ level: 'y', kind: 'boat', pod: 'B3', title: t('Engine noise inside protected core zone', 'صوت محرك داخل المنطقة المحمية الأساسية'), detail: t(`Al Yasat MPA · night · Turtle 3 hears an engine tone ~180 Hz, bearing 245° · nearest turtle sent to check · est. speed ${BOAT_RULE.speed} · speed limit: ${BOAT_RULE.limit} (${BOAT_RULE.src})`, `محمية الياسات · ليلاً · السلحفاة 3 تسمع نغمة محرك ~180 هرتز، الاتجاه 245° · أُرسلت أقرب سلحفاة للتحقق · السرعة التقديرية ${BOAT_RULE.speed} · حد السرعة: ${BOAT_RULE.limit} (${BOAT_RULE.src})`), conf: .62 });
    tl(b, t('Turtle 3 hears an engine, bearing 245°', 'السلحفاة 3 تسمع محركاً، الاتجاه 245°'));
    later(1500, () => { Object.assign(p4, { role: 'Checking', ta: 5 * PI / 4, tr: 34, lock: true }); tl(b, t('Buoy B: Turtle 4 is nearest, sent towards the south-west to check', 'العوامة B: السلحفاة 4 هي الأقرب، أُرسلت نحو الجنوب الغربي للتحقق')); });
    later(6500, () => { p4.role = 'Listening'; p4.db = 116; team[b].boat.heard = [3, 4];
      tl(b, t('Turtle 4 hears it too. Bearings cross at ~1.4 km south-west', 'السلحفاة 4 تسمعه أيضاً. يتقاطع الاتجاهان على بعد ~1.4 كم جنوب غرب'));
      S.addAlert({ level: 'o', kind: 'boat', pod: 'B3·B4', title: t('Possibly unauthorised vessel, confirmed by 2 turtles', 'سفينة يُحتمل أنها غير مصرّح لها، أكّدتها سلحفاتان'), detail: t(`Turtles 3 and 4 agree: engine boat ~1.4 km SW, idling for 18 min (stop-start like net hauling) · position from crossing bearings · a ranger must confirm · est. speed ${BOAT_RULE.speed} · speed limit: ${BOAT_RULE.limit} (${BOAT_RULE.src})`, `السلحفاتان 3 و4 متفقتان: قارب بمحرك على بعد ~1.4 كم جنوب غرب، متوقف ومحركه يعمل منذ 18 دقيقة (توقف وانطلاق كسحب الشباك) · الموقع من تقاطع الاتجاهين · يجب أن يؤكد حارس المحمية · السرعة التقديرية ${BOAT_RULE.speed} · حد السرعة: ${BOAT_RULE.limit} (${BOAT_RULE.src})`), conf: .86 }); });
  };

  tl('A', t('Buoy A: 4 of 4 turtles active, each guarding one side', 'العوامة A: 4 من 4 سلاحف نشطة، كل واحدة تحرس جهة'));
  tl('A', t('Turtle 3 sleeping to save energy, Turtle 1 on listening duty', 'السلحفاة 3 نائمة لتوفير الطاقة، والسلحفاة 1 في مهمة الاستماع'));
  tl('B', t('Buoy B: night sound sweep done, no engines heard', 'العوامة B: اكتمل المسح الصوتي الليلي، لم تُسمع محركات'));
  window.TNFleet = { render, team, drawRadar };
})();

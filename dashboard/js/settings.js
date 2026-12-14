// Settings: saved in this browser (localStorage), applied live.
(function () {
  const $ = s => document.querySelector(s);
  const esc = v => String(v).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const DEF = {
    volume: 60, autonomy: 'supervised', escMin: 2, speedDay: 10, speedNight: 20, sampleMin: 10, sleepBelow: 30, link: 'lora', photo: 'alerts', openData: false, role: 'ranger',
    ranges: { temp: [22, 26], sal: [40, 43], do: [5, 7.5], ph: [8, 8.25], chl: [.5, 2], turb: [0, 5], db: [90, 112] },
    routing: [
      { id: 'ranger', name: t('Ranger on duty', 'الحارس المناوب'), phone: '+971 50 000 0001', y: true, o: true, r: true },
      { id: 'sup', name: t('Supervisor on duty', 'المشرف المناوب'), phone: '+971 50 000 0002', y: false, o: true, r: true },
      { id: 'ead', name: t('EAD marine team', 'الفريق البحري في هيئة البيئة'), phone: 'marine-team@example.ae', y: false, o: false, r: true },
      { id: 'cg', name: t('Coast Guard', 'خفر السواحل'), phone: '+971 50 000 0004', y: false, o: false, r: true },
    ],
  };
  let st; try { st = Object.assign(JSON.parse(JSON.stringify(DEF)), JSON.parse(localStorage.getItem('tn_settings') || '{}')); } catch (e) { st = JSON.parse(JSON.stringify(DEF)); }
  const save = () => { try { localStorage.setItem('tn_settings', JSON.stringify(st)); } catch (e) {} };
  const changed = () => { save(); (window.TNSim ? TNSim.listeners : []).forEach(f => f()); };
  window.TNSet = { get: k => st[k], set: (k, v) => { st[k] = v; changed(); } };

  const PN = { temp: [t('Water temperature', 'حرارة الماء'), '°C'], sal: [t('Salinity', 'الملوحة'), 'PSU'], do: [t('Dissolved oxygen', 'الأكسجين المذاب'), t('mg/L', 'ملغ/لتر')], ph: ['pH', ''], chl: [t('Chlorophyll', 'الكلوروفيل'), t('µg/L', 'ميكروغرام/لتر')], turb: [t('Turbidity', 'العكارة'), 'NTU'], db: [t('Underwater noise', 'الضجيج تحت الماء'), 'dB'] };
  const radio = (k, opts) => `<div class="radios" role="radiogroup">${opts.map(([v, l, d]) => `<label class="${st[k] === v ? 'on' : ''}"><input type="radio" name="${k}" value="${v}" data-set="${k}" ${st[k] === v ? 'checked' : ''}><b>${l}</b>${d ? `<small>${d}</small>` : ''}</label>`).join('')}</div>`;
  const num = (k, min, max, step, unit) => `<span class="numin"><input type="number" data-setn="${k}" value="${st[k]}" min="${min}" max="${max}" step="${step || 1}" aria-label="${k}"> ${unit || ''}</span>`;

  function render() {
    const el = $('#setBody'); if (!el) return;
    const photosToday = window.TNPhotos ? TNPhotos.count() : 0;
    el.innerHTML = `
    <div class="setgrid">
      <section class="card"><h3>${t('Language', 'اللغة')}</h3><div class="btns"><button class="btn ${TN_LANG === 'en' ? 'p' : ''}" data-lang2="en">English</button><button class="btn ${TN_LANG === 'ar' ? 'p' : ''}" data-lang2="ar">العربية</button></div></section>
      <section class="card"><h3>${t('Sound', 'الصوت')}</h3>
        <label class="tog"><input type="checkbox" data-mute ${window.TNAgent && TNAgent.muted() ? '' : 'checked'}> ${t('Alarm sound on', 'صوت الإنذار يعمل')}</label>
        <label class="rng">${t('Alarm volume', 'مستوى صوت الإنذار')} <input type="range" min="10" max="100" value="${st.volume}" data-setn="volume"> <b>${st.volume}%</b></label>
        <button class="btn" data-testalarm>${t('Test alarm (2 s)', 'اختبار الإنذار (ثانيتان)')}</button></section>
      <section class="card wide"><h3>${t('Agent autonomy', 'استقلالية الوكلاء')}</h3>
        ${radio('autonomy', [['advisory', t('Advisory', 'استشاري'), t('Only suggests. Every action waits for a person.', 'يقترح فقط. كل إجراء ينتظر شخصاً.')], ['supervised', t('Supervised (default)', 'تحت الإشراف (افتراضي)'), t('Acts inside the reserve (checks, sampling, turtle moves). Asks before anything external.', 'يتصرف داخل المحمية (تحقق، عينات، تحريك السلاحف). يسأل قبل أي شيء خارجي.')], ['autonomous', t('Autonomous within guardrails', 'ذاتي ضمن الضوابط'), t('Also closes low-risk Watch alerts by itself.', 'يغلق أيضاً إنذارات المراقبة منخفضة الخطر بنفسه.')]])}
        <div class="guard"><b>${t('Guardrails, always on', 'ضوابط تعمل دائماً')}</b><ul><li>${t('Never contacts the Coast Guard or EAD without a person approving.', 'لا يتواصل أبداً مع خفر السواحل أو هيئة البيئة دون موافقة شخص.')}</li><li>${t('Never shares data outside the dashboard.', 'لا يشارك البيانات خارج اللوحة أبداً.')}</li><li>${t('Never harms or chases animals; self-defence is sound and light only.', 'لا يؤذي الحيوانات ولا يطاردها أبداً؛ الدفاع الذاتي صوت وضوء فقط.')}</li><li>${t('Never unlocks the 25% emergency battery reserve except when a tether is cut.', 'لا يفتح احتياطي البطارية 25% إلا عند انقطاع الحبل.')}</li></ul></div></section>
      <section class="card wide"><h3>${t('Alert routing', 'توجيه الإنذارات')} <span class="pill">${t('demo contacts', 'جهات اتصال تجريبية')}</span></h3>
        <div class="tblwrap"><table class="tbl rtbl"><tr><th>${t('Who', 'الجهة')}</th><th>${t('Contact (demo placeholder)', 'وسيلة الاتصال (مثال تجريبي)')}</th><th>${t('Watch', 'مراقبة')}</th><th>${t('Likely', 'مرجّح')}</th><th>${t('Confirmed', 'مؤكَّد')}</th></tr>
        ${st.routing.map((r, i) => `<tr><td><input data-rt="${i}" data-f="name" value="${esc(r.name)}" aria-label="${t('Name', 'الاسم')}"></td><td><input dir="ltr" data-rt="${i}" data-f="phone" value="${esc(r.phone)}" aria-label="${t('Contact', 'الاتصال')}"></td>${['y', 'o', 'r'].map(l => `<td><input type="checkbox" data-rt="${i}" data-f="${l}" ${r[l] ? 'checked' : ''} aria-label="${l}"></td>`).join('')}</tr>`).join('')}</table></div>
        <p class="muted small">${t('Nothing is really sent in the demo. Messages to the Coast Guard and EAD always need your approval.', 'لا يُرسل شيء فعلياً في العرض. الرسائل إلى خفر السواحل وهيئة البيئة تحتاج موافقتك دائماً.')}</p>
        <label class="row">${t('Escalate a confirmed alert if nobody answers within', 'صعّد الإنذار المؤكَّد إذا لم يرد أحد خلال')} ${num('escMin', 1, 30, 1, t('min', 'دقيقة'))}<small class="muted">${t('demo clock: 1 min = 15 s', 'ساعة العرض: الدقيقة = 15 ثانية')}</small></label></section>
      <section class="card wide"><h3>${t('Normal ranges used by the zone pages', 'النطاقات الطبيعية المستخدمة في صفحات المناطق')}</h3>
        <div class="tblwrap"><table class="tbl"><tr><th>${t('Reading', 'القراءة')}</th><th>${t('Low', 'الأدنى')}</th><th>${t('High', 'الأعلى')}</th></tr>${Object.keys(PN).map(k => `<tr><td>${PN[k][0]} <small class="muted">${PN[k][1]}</small></td><td><input type="number" step="0.05" data-rg="${k}" data-i="0" value="${st.ranges[k][0]}" aria-label="${PN[k][0]} min"></td><td><input type="number" step="0.05" data-rg="${k}" data-i="1" value="${st.ranges[k][1]}" aria-label="${PN[k][0]} max"></td></tr>`).join('')}</table></div>
        <button class="btn" data-rgreset>${t('Back to Arabian Gulf defaults', 'العودة لقيم الخليج العربي الافتراضية')}</button></section>
      <section class="card"><h3>${t('Speed rule', 'قاعدة السرعة')}</h3><label class="row">${t('MPA core zone', 'المنطقة الأساسية للمحمية')} ${num('speedDay', 3, 30, 1, t('kn', 'عقدة'))}</label><label class="row">${t('Elsewhere at night', 'خارجها ليلاً')} ${num('speedNight', 5, 40, 1, t('kn', 'عقدة'))}</label><p class="muted small">${t('Defaults from the Abu Dhabi Maritime Safety Map (2025).', 'القيم الافتراضية من خريطة السلامة البحرية لأبوظبي (2025).')}</p></section>
      <section class="card"><h3>${t('Turtles', 'السلاحف')}</h3><label class="row">${t('Water sample every', 'عينة ماء كل')} ${num('sampleMin', 1, 60, 1, t('min', 'دقيقة'))}</label><label class="row">${t('Sleep below battery', 'النوم تحت بطارية')} ${num('sleepBelow', 10, 60, 1, '%')}</label><label class="row lock">${t('Emergency reserve', 'الاحتياطي الطارئ')} <b>25% 🔒</b><small class="muted">${t('locked, only used to surface if the tether is cut', 'مقفل، يُستخدم فقط للصعود إذا انقطع الحبل')}</small></label></section>
      <section class="card"><h3>${t('Buoy communication', 'اتصال العوامة')}</h3>${radio('link', [['lora', t('LoRa first', 'LoRa أولاً'), t('then 4G, then satellite', 'ثم 4G، ثم القمر الصناعي')], ['4g', t('4G first', '4G أولاً'), t('then LoRa, then satellite', 'ثم LoRa، ثم القمر الصناعي')], ['sat', t('Satellite first', 'القمر الصناعي أولاً'), t('most reliable, uses most energy', 'الأكثر موثوقية، الأكثر استهلاكاً للطاقة')]])}</section>
      <section class="card"><h3>${t('Photo policy', 'سياسة الصور')}</h3>${radio('photo', [['alerts', t('Alerts only (default)', 'الإنذارات فقط (افتراضي)'), t('camera wakes for intruders, oil, tether cut, animals near the tether, new species', 'تستيقظ الكاميرا للمتسللين والزيت وانقطاع الحبل والحيوانات قرب الحبل والكائنات الجديدة')], ['red', t('Confirmed (red) alerts only', 'الإنذارات المؤكدة (الحمراء) فقط'), ''], ['off', t('Off', 'متوقفة'), t('numbers only', 'أرقام فقط')]])}<p class="muted small">${t(`Photos sent today: ${photosToday}. Routine data is numbers only, to save energy and bandwidth.`, `الصور المرسلة اليوم: ${photosToday}. البيانات الروتينية أرقام فقط لتوفير الطاقة والسعة.`)}</p></section>
      <section class="card"><h3>${t('Data sharing', 'مشاركة البيانات')}</h3><label class="tog"><input type="checkbox" data-setb="openData" ${st.openData ? 'checked' : ''}> ${t('Open data for researchers (anonymised water and sound data, no boat positions)', 'بيانات مفتوحة للباحثين (بيانات مياه وصوت مجهولة المصدر، بلا مواقع قوارب)')}</label></section>
      <section class="card"><h3>${t('Demo', 'العرض التجريبي')}</h3>${radio('role', [['ranger', t('Ranger', 'حارس'), ''], ['supervisor', t('Supervisor', 'مشرف'), ''], ['researcher', t('Researcher', 'باحث'), t('can read everything, cannot approve messages', 'يقرأ كل شيء، ولا يوافق على الرسائل')]])}<button class="btn" data-resetdemo>${t('Reset demo data and settings', 'إعادة ضبط بيانات العرض والإعدادات')}</button></section>
    </div>`;
  }
  document.addEventListener('change', e => {
    const el = e.target, d = el.dataset;
    if (d.set) { st[d.set] = el.value; if (d.set === 'role') paintRole(); }
    else if (d.setn) st[d.setn] = +el.value;
    else if (d.setb) st[d.setb] = el.checked;
    else if (d.rt) st.routing[+d.rt][d.f] = el.type === 'checkbox' ? el.checked : el.value;
    else if (d.rg) { const v = +el.value; if (!isNaN(v)) st.ranges[d.rg][+d.i] = v; }
    else if ('mute' in d) { window.TNAgent && TNAgent.setMuted(!el.checked); return; }
    else return;
    changed(); render();
  });
  document.addEventListener('input', e => { if (e.target.dataset.setn === 'volume') { st.volume = +e.target.value; e.target.nextElementSibling.textContent = st.volume + '%'; save(); } });
  document.addEventListener('click', e => {
    const el = e.target.closest('[data-lang2],[data-testalarm],[data-rgreset],[data-resetdemo]'); if (!el) return;
    if (el.dataset.lang2) { try { localStorage.setItem('tn_lang', el.dataset.lang2); } catch (x) {} location.reload(); }
    else if ('testalarm' in el.dataset) { window.TNAgent && TNAgent.sound(true); setTimeout(() => TNAgent.stopSound(), 2000); }
    else if ('rgreset' in el.dataset) { st.ranges = JSON.parse(JSON.stringify(DEF.ranges)); changed(); render(); }
    else if ('resetdemo' in el.dataset) { try { localStorage.removeItem('tn_settings'); localStorage.removeItem('tn_mute'); } catch (x) {} location.reload(); }
  });
  function paintRole() { const r = $('#roleTag'); if (r) r.textContent = { ranger: t('Ranger', 'حارس'), supervisor: t('Supervisor', 'مشرف'), researcher: t('Researcher', 'باحث') }[st.role]; }
  window.TNSettings = { render };
  document.addEventListener('DOMContentLoaded', paintRole); paintRole();
})();

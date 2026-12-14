// Site-wide simple look: a subtitle under each page title, and a line icon on every card title.
(function () {
  const $ = s => document.querySelector(s);
  const ic = d => `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const I = Object.assign(window.TNI || {}, {
    chart: ic('<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>'),
    pin: ic('<path d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>'),
    ship: ic('<path d="M4 15 3 11h18l-1 4M6 11V7h12v4M12 7V3"/><path d="M2 19c2-1.5 4-1.5 6 0s4 1.5 6 0 4-1.5 6 0"/>'),
    clock: ic('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'),
    file: ic('<path d="M14 3H6v18h12V7l-4-4z"/><path d="M14 3v4h4M9 13h6M9 17h6"/>'),
    list: ic('<path d="M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01"/>'),
    bot: ic('<rect x="4" y="8" width="16" height="11" rx="3"/><path d="M12 4v4M9 13h.01M15 13h.01M2 13v2M22 13v2"/>'),
    bolt: ic('<path d="M13 2 4 14h7l-1 8 9-12h-7l1-8z"/>'),
    grid: ic('<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>'),
    target: ic('<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>'),
    gear: ic('<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>'),
    check: ic('<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>'),
    info: ic('<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/>'),
    chat: ic('<path d="M21 12a8 8 0 0 1-11.8 7L4 20l1.2-4.4A8 8 0 1 1 21 12z"/>'),
    drop: ic('<path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z"/>'),
  });
  // first match wins; English and Arabic titles
  const RULES = [
    [/report|تقرير/i, 'file'], [/source|مصادر/i, 'list'], [/finding|نتائج/i, 'target'],
    [/alert|إنذار|تنبيه|risk|خطر/i, 'alert'], [/map|خريطة|reserves$|محميتا/i, 'pin'],
    [/ship|boat|vessel|AIS|سفن|قوارب|سفينة/i, 'ship'], [/health|صحة/i, 'shield'],
    [/sea state|temperature|حالة البحر|حرارة/i, 'temp'], [/water|reading|جودة|مياه|القراءات/i, 'drop'],
    [/marine life|dolphin|species|turtle|wildlife|حياة|كائن|سلاحف|السلحفاة|دلافين/i, 'life'],
    [/energy|battery|solar|power|طاقة|بطارية/i, 'bolt'], [/sound|spectrogram|hydrophone|AI hears|صوت|الطيفي|الذكاء/i, 'db'],
    [/agent|mission|room|وكيل|وكلاء|مهام|الغرفة/i, 'bot'], [/ask|chat|اسأل/i, 'chat'],
    [/hour|time|log|thinking|سجل|ساعة|الوقت/i, 'clock'], [/coverage|sector|zone|تغطية|قطاع|منطقة|مناطق/i, 'grid'],
    [/setting|autonomy|rule|إعدادات|استقلالية|ضوابط/i, 'gear'], [/test|task|اختبار|مهمة/i, 'check'],
    [/what is|about|why|ما هو|عن/i, 'info'],
  ];
  function icons(root) {
    root.querySelectorAll('.card > .ch > b:first-child, .card > h3').forEach(b => {
      if (b.querySelector('.hi') || b.closest('.ocard')) return;
      const r = RULES.find(([re]) => re.test(b.textContent)), k = r ? r[1] : 'chart';
      if (I[k]) b.insertAdjacentHTML('afterbegin', `<i class="hi">${I[k]}</i>`);
    });
  }
  const SUB = {
    overview: t('Live picture of both reserves: water, alerts and the map', 'صورة مباشرة للمحميتين: المياه والإنذارات والخريطة'),
    zones: t('Water quality and readings for each turtle zone', 'جودة المياه والقراءات لكل منطقة سلحفاة'),
    analytics: t('Trends for the whole reserve over 7 or 30 days', 'اتجاهات المحمية كلها خلال 7 أو 30 يوماً'),
    agent: t('Six AI agents working together, a human approves', 'ستة وكلاء ذكاء اصطناعي يعملون معاً، والإنسان يوافق'),
    sound: t('Real audio analysis in your browser', 'تحليل صوت حقيقي داخل متصفحك'),
    pods: t('Each turtle pod and buoy, live', 'كل سلحفاة وعوامة، مباشرة'),
    energy: t('Solar power and battery for each buoy', 'الطاقة الشمسية والبطارية لكل عوامة'),
    test: t('What rangers told us after trying it', 'ما قاله الحراس بعد التجربة'),
    about: t('The idea, the reserves and our data sources', 'الفكرة والمحميات ومصادر البيانات'),
    settings: t('Saved in this browser only', 'محفوظة في هذا المتصفح فقط'),
  };
  function sub() {
    const h = $('#vtitle'); if (!h) return;
    let p = $('#vsub'); if (!p) { p = document.createElement('p'); p.id = 'vsub'; h.after(p); }
    const v = window.TNView ? TNView() : 'overview', s = SUB[v] || (v.startsWith('ag-') ? SUB.agent : '');
    if (p.textContent !== s) p.textContent = s;
  }
  // Simple by default: the extra cards of each page fold behind one "Show more" button.
  const MORE = {
    overview: /live event log|سجل الأحداث/i,
    zones: /export readings|تصدير القراءات/i,
    analytics: /busiest hours|أكثر الساعات|activity map|خريطة النشاط|real sea temperature|حرارة البحر الحقيقية/i,
    energy: /per pod budget|استهلاك كل سلحفاة/i,
    settings: /normal ranges|النطاقات الطبيعية|speed rule|قاعدة السرعة|^turtles$|^السلاحف$|buoy communication|اتصال العوامة|photo policy|سياسة الصور|data sharing|مشاركة البيانات|^demo$|العرض التجريبي/i,
  };
  const MORE_SEL = { agent: '#v-agent .agintro, #v-agent .aggrid' };
  function fold() {
    for (const v of new Set([...Object.keys(MORE), ...Object.keys(MORE_SEL)])) {
      const sec = document.getElementById('v-' + v); if (!sec) continue;
      let n = 0;
      if (MORE[v]) sec.querySelectorAll('.card > .ch > b:first-child, .card > h3').forEach(b => { if (MORE[v].test(b.textContent.trim())) { const c = b.closest('.card'); if (!c.hasAttribute('data-more')) c.setAttribute('data-more', ''); n++; } });
      if (MORE_SEL[v]) sec.querySelectorAll(MORE_SEL[v]).forEach(c => { if (!c.hasAttribute('data-more')) c.setAttribute('data-more', ''); n++; });
      let btn = sec.querySelector(':scope > .morebtn');
      if (!n) { if (btn) btn.remove(); continue; }
      if (!btn) { btn = document.createElement('button'); btn.className = 'btn morebtn'; btn.type = 'button'; btn.onclick = () => { sec.classList.toggle('showmore'); lab(); }; sec.append(btn); }
      else if (btn !== sec.lastElementChild) sec.append(btn);
      const lab = () => { const o = sec.classList.contains('showmore'); const s = o ? t('Show less', 'عرض أقل') : t('Show more details', 'عرض تفاصيل أكثر'); if (btn.textContent !== s) btn.textContent = s; btn.setAttribute('aria-expanded', o); };
      lab();
    }
  }
  // Demo scenarios: one button opens them, so every page starts with less on top.
  function scen() {
    const sc = document.querySelector('.scen'); if (!sc || sc.querySelector('.scentog')) return;
    sc.classList.add('closed');
    const b = document.createElement('button'); b.type = 'button'; b.className = 'scentog';
    const lab = () => { const c = sc.classList.contains('closed'); b.textContent = (c ? t('Scenarios', 'السيناريوهات') + ' ▾' : t('Hide scenarios', 'إخفاء السيناريوهات') + ' ▴'); b.setAttribute('aria-expanded', !c); };
    b.onclick = () => { sc.classList.toggle('closed'); lab(); }; lab();
    const d = sc.querySelector('.demobtn'); d ? d.after(b) : sc.prepend(b);
  }
  // runs before paint, so re-rendered cards never flash without their icon
  new MutationObserver(() => { icons(document); sub(); fold(); }).observe(document.querySelector('main'), { childList: true, subtree: true, characterData: true });
  scen(); icons(document); sub(); fold();
})();

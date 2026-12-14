// Demo mode: a fixed 5-step path for a 3-minute pitch. Each step moves the page; the presenter reads the caption and presses Next.
(function () {
  const $ = s => document.querySelector(s), S = window.TNSim;
  const go = (v, sel) => { TNShow(v); setTimeout(() => { const el = $(sel); if (!el) return; const sec = el.closest('[data-more]') && el.closest('.view'); if (sec && !sec.classList.contains('showmore')) { const mb = sec.querySelector(':scope > .morebtn'); if (mb) mb.click(); } el.scrollIntoView({ block: 'start' }); }, 400); };
  const layer = (k, on) => { const c = $(`[data-lay="${k}"]`); if (c && c.checked !== on) c.click(); };
  const STEPS = [
    { tag: 'real', run: () => { go('overview', '#map'); layer('ships', true); },
      txt: () => t('The map is real: official reserve outlines and coastline (OpenStreetMap), water depth (GEBCO), and 12 months of real ship radar detections (Global Fishing Watch). Darker red means more ships; many of them sent no AIS identity.', 'الخريطة حقيقية: حدود المحميات الرسمية وخط الساحل (OpenStreetMap)، والأعماق (GEBCO)، ورصد رادار حقيقي للسفن لمدة 12 شهراً (Global Fishing Watch). الأحمر الأغمق يعني سفناً أكثر، وكثير منها لم يرسل هوية AIS.') },
    { tag: 'sim', run: () => { layer('ships', false); S.scenarios.boat(); go('overview', '#alerts, .alerts'); },
      txt: () => t('Simulated event: at night, turtle B3 hears an engine inside the protected core zone. The alert starts at level 1 (Watch) and rises only if the evidence grows.', 'حدث محاكى: ليلاً، تسمع السلحفاة B3 صوت محرك داخل المنطقة المحمية الأساسية. يبدأ الإنذار بالمستوى 1 (مراقبة) ولا يرتفع إلا إذا زادت الأدلة.') },
    { tag: 'sim', run: () => go('agent', '#incList'),
      txt: () => t('The Watch agent checks AIS, reasons it through and drafts a message to EAD and the Coast Guard. It never sends alone: a ranger presses Approve. Then "Report (PDF)" prints the full incident report.', 'وكيل المراقبة يتحقق من AIS ويفكّر في الحدث ويكتب مسودة رسالة لهيئة البيئة وخفر السواحل. لا يرسل وحده أبداً: الحارس يضغط موافقة. ثم "تقرير (PDF)" يطبع تقرير الحادثة كاملاً.') },
    { tag: 'real', run: () => go('analytics', '.shipcard'),
      txt: () => { const g = window.TN_REAL && TN_REAL.gfw, p = k => { const m = g.reserves[k].months, a = m.reduce((s, x) => s + x[1], 0), d = m.reduce((s, x) => s + x[2], 0); return Math.round(d / (a + d) * 100); };
        return g ? t(`The real gap: satellites saw ${p('marawah')}% of ships in Marawah and ${p('yasat')}% in Al Yasat with no AIS, and public records hold 0 dolphin sightings in either reserve. Radar passes every few days; TurtleNet listens every day and night.`, `الفجوة الحقيقية: رصدت الأقمار الصناعية ${p('marawah')}% من السفن في مروّح و${p('yasat')}% في الياسات بدون AIS، والسجلات العامة فيها 0 مشاهدة دلافين في المحميتين. الرادار يمر كل بضعة أيام، وTurtleNet يسمع كل يوم وكل ليلة.`) : ''; } },
    { tag: 'model', run: () => go('overview', '#seaCard'),
      txt: () => t('Sea state now comes from a live ocean model (Open-Meteo), and every number on the dashboard is tagged Real, Ocean model or Simulated. Sources are listed on the About page.', 'حالة البحر الآن من نموذج محيطات مباشر (Open-Meteo)، وكل رقم في الداشبورد عليه علامة: حقيقي أو نموذج محيطات أو محاكاة. المصادر في صفحة "عن المشروع".') },
  ];
  const TAG = { real: () => t('Real data', 'بيانات حقيقية'), model: () => t('Ocean model', 'نموذج محيطات'), sim: () => t('Simulated', 'محاكاة') };
  let i = -1; const box = document.createElement('div'); box.id = 'demoBox'; box.setAttribute('role', 'dialog'); box.hidden = true; document.body.appendChild(box);
  function paint() {
    const s = STEPS[i];
    box.innerHTML = `<div class="dh"><b>${t('Demo mode', 'وضع العرض')} · ${i + 1}/${STEPS.length}</b><span class="dtag ${s.tag}">${TAG[s.tag]()}</span><button class="x" data-dx aria-label="${t('Close', 'إغلاق')}">×</button></div>
      <p>${s.txt()}</p><div class="btns"><button class="btn ghost sm" data-dp ${i ? '' : 'disabled'}>${t('Back', 'السابق')}</button><button class="btn p sm" data-dn>${i < STEPS.length - 1 ? t('Next', 'التالي') : t('Finish', 'إنهاء')}</button></div>`;
  }
  function step(n) { if (n < 0) return; if (n >= STEPS.length) return stop(); i = n; box.hidden = false; STEPS[i].run(); paint(); }
  function stop() { i = -1; box.hidden = true; }
  box.onclick = e => { if (e.target.closest('[data-dx]')) stop(); else if (e.target.closest('[data-dn]')) step(i + 1); else if (e.target.closest('[data-dp]')) step(i - 1); };
  const scen = $('.scen'); if (scen) { const b = document.createElement('button'); b.className = 'demobtn'; b.textContent = '▶ ' + t('Demo mode', 'وضع العرض'); b.onclick = () => step(0); scen.prepend(b); }
})();

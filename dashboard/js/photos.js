// Event-triggered snapshots: routine data is numbers only. A small low-power camera on the turtle wakes
// only for alert-level events and sends one compressed photo with the alert. Pictures here are AI-generated
// illustrations (ChatGPT image generation), not real camera frames: no device is at sea yet.
(function () {
  const S = window.TNSim;
  // solid layers, not gradients: a gradient id inside a hidden view would blank every copy of the picture
  const sea = (top, bot) => `<rect width="240" height="135" fill="${top}"/><rect y="55" width="240" height="80" fill="${bot}" opacity=".7"/>`;
  const ART = {
    boat: `${sea('#0d2a44', '#041320')}<circle cx="200" cy="24" r="9" fill="#d9e6f2" opacity=".8"/><path d="M60 70h110l-14 16H74z" fill="#1b2633"/><path d="M95 70V52h30v18" fill="#243445"/><circle cx="112" cy="60" r="2.5" fill="#ffd34d"/><path d="M40 92c30-4 140-4 170 0" stroke="#7aa6c9" stroke-width="1.5" opacity=".5" fill="none"/><path d="M84 86l-10 30M150 86l12 32" stroke="#9fb7c9" stroke-width="1" stroke-dasharray="3 3" opacity=".6"/>`,
    oil: `${sea('#1b6aa0', '#0b3c63')}<ellipse cx="120" cy="66" rx="88" ry="30" fill="#2a2f3a" opacity=".55"/><ellipse cx="112" cy="62" rx="60" ry="17" fill="none" stroke="#c17cf0" stroke-width="3" opacity=".6"/><ellipse cx="124" cy="68" rx="70" ry="22" fill="none" stroke="#58d1c1" stroke-width="2.5" opacity=".55"/><ellipse cx="118" cy="66" rx="40" ry="10" fill="none" stroke="#ffd34d" stroke-width="2.5" opacity=".6"/>`,
    cut: `${sea('#0e4f7c', '#06263f')}<path d="M120 0v52" stroke="#e8e1c8" stroke-width="6"/><path d="M114 52l-4 10M120 52l1 12M126 52l5 9" stroke="#e8e1c8" stroke-width="2"/><path d="M118 92l-3 12M122 92l2 14" stroke="#e8e1c8" stroke-width="2"/><path d="M120 104v31" stroke="#e8e1c8" stroke-width="6"/><circle cx="168" cy="80" r="3" fill="#cfe9ff" opacity=".6"/><circle cx="80" cy="40" r="2" fill="#cfe9ff" opacity=".6"/>`,
    animal: `${sea('#11608f', '#06263f')}<path d="M196 0v135" stroke="#e8e1c8" stroke-width="4" opacity=".8"/><path d="M30 76c26-16 80-22 120-8 8 3 14 1 22-6l10-12c2 10 0 18-6 24 8 4 14 12 14 12-10-2-18-2-24 2-30 14-90 14-136-12z" fill="#5b6f82"/><path d="M96 58l10-20 6 22z" fill="#4d6073"/><circle cx="52" cy="74" r="2.5" fill="#0b1220"/>`,
    whale: `${sea('#0b5c93', '#072a4c')}<path d="M24 74c26-22 94-28 146-18 18 4 34 10 44 5l18-18c4 8 2 20-6 27 8 5 18 5 26 3-8 10-26 14-40 8-18 12-52 18-94 17-42-2-78-8-94-24z" fill="#2c3e57"/><path d="M42 86c34 10 94 10 136 0-26 15-102 17-136 0z" fill="#c9d6e3"/><circle cx="50" cy="72" r="2.5" fill="#0b1220"/>`,
  };
  // AI-generated illustrations, one is picked at random per alert (assets/alerts/)
  const IMG = { boat: ['boat-1', 'boat-2', 'boat-3'], oil: ['oil-1', 'oil-2'], cut: ['tether-1', 'tether-2'], animal: ['animal-1', 'animal-2'],
    whale: ['species-2'], dolphin: ['species-1'], algae: ['algae-1', 'algae-2'] };
  const base = (document.currentScript && document.currentScript.src) ? new URL('../assets/alerts/', document.currentScript.src).href : 'assets/alerts/';
  const photos = [];
  function kindOf(a) {
    if (a.kind === 'boat' && a.level !== 'y') return 'boat';
    if (a.kind === 'oil' && a.level !== 'y') return 'oil';
    if (a.kind === 'fault' && /cut|انقطع/.test(a.title)) return 'cut';
    if (a.kind === 'fault' && /Animal|حيوان/.test(a.title)) return 'animal';
    if (a.kind === 'newspecies') return 'whale';
    if (a.kind === 'water' && /algal|red tide|الطحالب|المد الأحمر|تكاثر/i.test(a.title)) return 'algae';
    if (a.kind === 'species' && /dolphin|دلافين/i.test(a.title)) return 'dolphin';
    return null;
  }
  function attach(a) {
    const pol = window.TNSet ? TNSet.get('photo') : 'alerts', k = kindOf(a);
    if (!k || pol === 'off' || (pol === 'red' && a.level !== 'r')) return;
    const pod = a.pod.split('·')[0], p = S.podById(pod) || S.pods[0], kb = 34 + Math.floor(Math.random() * 12);
    const night = (h => h >= 18 || h < 6)(new Date().getHours()) || /night|ليل/i.test(a.detail || '');
    const list = k === 'boat' ? (night ? ['boat-1', 'boat-2'] : ['boat-3', 'boat-2']) : IMG[k], img = list[Math.floor(Math.random() * list.length)];
    const meta = { pod, time: new Date().toTimeString().slice(0, 5), depth: p.depth.toFixed(1), kb, k, img };
    photos.unshift(meta);
    a.photoHtml = html(meta);
    if (a.kind !== 'newspecies') a.extra = (a.extra || '') + a.photoHtml; // new species card already has its own picture
    S.log_(t(`${pod} camera woke for the alert, sent 1 snapshot (${kb} KB), camera off again`, `استيقظت كاميرا ${pod} للإنذار، أرسلت لقطة واحدة (${kb} كيلوبايت)، ثم أُطفئت`));
  }
  const html = m => `<figure class="snap"><div class="ph"><img src="${base}${m.img}.jpg" alt="${t('AI-generated illustration of the snapshot', 'رسم توضيحي للقطة مولَّد بالذكاء الاصطناعي')}" loading="lazy" width="960" height="540"><span class="ts">${m.pod} ${m.time} · ${m.depth} m</span></div><figcaption><b>${t('Emergency snapshot', 'لقطة طوارئ')}</b> · ${t(`Turtle ${m.pod} · ${m.time} · depth ${m.depth} m · ${m.kb} KB · camera off again`, `السلحفاة ${m.pod} · ${m.time} · العمق ${m.depth} م · ${m.kb} كيلوبايت · أُطفئت الكاميرا`)} · <i>${t('AI-generated illustration, not a real photo', 'رسم توضيحي بالذكاء الاصطناعي وليس صورة حقيقية')}</i></figcaption></figure>`;
  window.TNPhotos = { attach, img: k => base + IMG[k][0] + '.jpg', count: () => photos.length, forPod: id => { const m = photos.find(x => x.pod === id); return m ? html(m) : ''; } };
})();

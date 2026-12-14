// Overview redesign: icon KPI cards on top, then map + alerts, then three summary cards (marine life, buoys, reserve health).
(function () {
  const S = window.TNSim, $ = s => document.querySelector(s);
  const ic = d => `<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  // line icons shared with Water & zones
  const I = window.TNI = {
    temp: ic('<path d="M10 14.5V5a2 2 0 1 1 4 0v9.5a4 4 0 1 1-4 0z"/><path d="M12 11v6"/>'),
    sal: ic('<path d="M3 8c2-1.5 4-1.5 6 0s4 1.5 6 0 4-1.5 6 0M3 13c2-1.5 4-1.5 6 0s4 1.5 6 0 4-1.5 6 0M3 18c2-1.5 4-1.5 6 0s4 1.5 6 0 4-1.5 6 0"/>'),
    do: ic('<circle cx="9" cy="12" r="5.5"/><path d="M16.5 14.5c0-1 2.5-1.2 2.5.3 0 1-2.6 2.2-2.6 3.7H19"/>'),
    ph: ic('<path d="M9 3h6M10 3v6l-5 9a2 2 0 0 0 1.8 3h10.4a2 2 0 0 0 1.8-3l-5-9V3"/><path d="M7.5 15h9"/>'),
    chl: ic('<path d="M5 19c0-9 6-14 15-14 0 9-5 15-14 15"/><path d="M5 19 13 11"/>'),
    turb: ic('<path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z"/><path d="M9 15h6M10 18h4"/>'),
    uv: ic('<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>'),
    db: ic('<path d="M3 12h2M7 8v8M11 5v14M15 9v6M19 7v10M21 12h0"/>'),
    alert: ic('<path d="M12 3 2 20h20L12 3z"/><path d="M12 10v4M12 17v.5"/>'),
    batt: ic('<rect x="2.5" y="7" width="17" height="10" rx="2"/><path d="M21.5 10.5v3M5.5 10v4M9 10v4M12.5 10v4"/>'),
    life: ic('<path d="M4 13c3-5 9-6 14-3l3-2-1 4 1 4-3-2c-5 3-11 2-14-1z"/><circle cx="16" cy="11.5" r=".5"/>'),
    buoy: ic('<path d="M12 3v4M8 7h8l-1.5 7h-5L8 7z"/><path d="M3 18c2-1.5 4-1.5 6 0s4 1.5 6 0 4-1.5 6 0"/>'),
    shield: ic('<path d="M12 3 4 6v6c0 4.5 3.4 8 8 9 4.6-1 8-4.5 8-9V6l-8-3z"/><path d="m8.5 12 2.5 2.5 4.5-5"/>'),
  };
  const avg = k => S.pods.reduce((s, p) => s + p[k], 0) / S.pods.length;
  const RG = { temp: [22, 26, 1, '°C'], sal: [40, 43, 1, 'PSU'], do: [5, 7.5, 1, t('mg/L', 'ملغ/لتر')], ph: [8, 8.25, 2, ''] };
  const ring = (pct, col) => `<svg width="96" height="96" viewBox="0 0 96 96" aria-hidden="true"><circle cx="48" cy="48" r="40" fill="none" stroke="#dbeee9" stroke-width="10"/><circle cx="48" cy="48" r="40" fill="none" stroke="${col}" stroke-width="10" stroke-linecap="round" stroke-dasharray="${pct * 2.513} 999" transform="rotate(-90 48 48)"/><text x="48" y="55" text-anchor="middle" font-size="21" font-weight="700" fill="currentColor">${pct}%</text></svg>`;
  function render() {
    if (!window.TNView || TNView() !== 'overview') return;
    const top = $('#ovTop'); if (!top) return;
    const rgs = window.TNSet && TNSet.get('ranges');
    const wq = ['temp', 'sal', 'do', 'ph'].map(k => { const [lo0, hi0, d, u] = RG[k], [lo, hi] = rgs && rgs[k] ? rgs[k] : [lo0, hi0], v = avg(k);
      const n = { temp: t('Sea temperature', 'حرارة البحر'), sal: t('Salinity', 'الملوحة'), do: t('Dissolved oxygen', 'الأكسجين المذاب'), ph: 'pH' }[k];
      return `<div class="okpi ${v < lo || v > hi ? 'warn' : ''}"><i class="oi">${I[k]}</i><div><span>${n}</span><b>${v.toFixed(d)} <em>${u}</em></b><small>${t('normal', 'الطبيعي')} <bdi dir="ltr">${(+lo).toFixed(d)}–${(+hi).toFixed(d)}</bdi></small></div></div>`; });
    const open = S.alerts.filter(a => a.status === 'open').length, all = S.alerts.filter(a => !a.copy).length;
    const bat = Math.round(S.buoys.reduce((s, b) => s + b.battery, 0) / S.buoys.length);
    top.innerHTML = wq.join('') +
      `<div class="okpi ${open ? 'hot' : ''}"><i class="oi">${I.alert}</i><div><span>${t('Alerts waiting', 'إنذارات بانتظار المراجعة')}</span><b>${open}</b><small>${all} ${t('today in total', 'إجمالي اليوم')}</small></div></div>
       <div class="okpi"><i class="oi">${I.batt}</i><div><span>${t('Buoy battery (avg)', 'بطارية العوامات (متوسط)')}</span><b>${bat}%</b><small>${S.pods.length}/${S.pods.length} ${t('turtles online', 'سلاحف متصلة')}</small></div></div>`;
    // summary cards
    const L = window.TNZones && TNZones.life, H = window.TNZonesHealth;
    const per = id => S.pods.filter(p => p.buoy === id);
    const lifeSum = (pods, i) => L ? pods.reduce((s, p) => s + L(p)[i][1], 0) : 0;
    const rn = b => b.name.split(' · ')[1] || b.name;
    const hs = H ? Math.round(S.pods.reduce((s, p) => s + H(p).score, 0) / S.pods.length) : 100;
    const worst = H ? S.pods.map(p => [p, H(p)]).sort((a, b) => a[1].score - b[1].score)[0] : null;
    const verdict = hs >= 90 ? [t('Good', 'جيدة'), 'ok'] : hs >= 70 ? [t('Watch', 'مراقبة'), 'warn'] : [t('Act now', 'تحرّك الآن'), 'bad'];
    $('#ovCards').innerHTML = `
      <div class="card ocard"><div class="ch"><b><i class="oi sm">${I.life}</i>${t('Marine life today', 'الحياة البحرية اليوم')}</b><span class="dtag sim">${t('Simulated', 'محاكاة')}</span></div>
        <div class="osplit"><div><b>${lifeSum(S.pods, 0)}</b><span>${t('dolphin whistles', 'صفير دلافين')}</span></div>${S.buoys.map(b => `<div><b>${lifeSum(per(b.id), 1)}</b><span>${t('turtle / dugong sightings', 'رصد سلاحف / أبقار بحر')} · ${rn(b)}</span></div>`).join('')}</div></div>
      <div class="card ocard"><div class="ch"><b><i class="oi sm">${I.buoy}</i>${t('Buoys & sensors', 'العوامات والحساسات')}</b><span class="pill">${S.pods.length}/${S.pods.length} ${t('online', 'متصلة')}</span></div>
        <div class="osplit">${S.buoys.map(b => `<div><span>${t('Buoy', 'العوامة')} ${b.id} · ${rn(b)}</span><b>${Math.round(b.battery)}%</b><i class="obar"><i style="width:${Math.round(b.battery)}%"></i></i></div>`).join('')}</div></div>
      <div class="card ocard"><div class="ch"><b><i class="oi sm">${I.shield}</i>${t('Reserve health', 'صحة المحمية')}</b></div>
        <div class="ohealth">${ring(hs, verdict[1] === 'ok' ? '#1f9d63' : verdict[1] === 'warn' ? '#e0a100' : '#e0344f')}<div><span class="opill ${verdict[1]}">${verdict[0]}</span>
        <p class="small muted">${worst && worst[1].worst ? t(`Lowest: ${worst[0].id}, ${worst[1].worst.n}`, `الأضعف: ${worst[0].id}، ${worst[1].worst.n}`) : t('All 8 zones inside the normal range.', 'المناطق الثماني كلها ضمن النطاق الطبيعي.')}</p>
        <button class="linkb" data-view-go="zones">${t('Open Water & zones', 'افتح المياه والمناطق')} →</button></div></div></div>`;
  }
  S.on(render); setTimeout(render, 0);
  document.addEventListener('click', e => { if (e.target.closest('.nv[data-view="overview"]')) setTimeout(render, 0); });
})();

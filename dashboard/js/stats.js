// "Today at a glance": simulated history since 06:00 (and yesterday) plus the live demo alerts.
(function () {
  const S = window.TNSim, $ = s => document.querySelector(s);
  const H = 3600e3, KINDS = ['boat', 'oil', 'water', 'species', 'fault'];
  const KN = { boat: t('Boats', 'قوارب'), oil: t('Oil', 'زيت'), water: t('Water / red tide', 'المياه / المد الأحمر'), species: t('New species', 'كائنات جديدة'), fault: t('Equipment fault', 'أعطال المعدات') };
  const KC = { boat: '#338ced', oil: '#e76624', water: '#00a888', species: '#d28e05', fault: '#e24d8b' }; // validated vs #0a3a66 (dataviz validator)
  const BY = [['auto', t('Closed by agent automatically', 'أغلقها الوكيل تلقائياً')], ['ranger', t('Confirmed by ranger', 'أكّدها الحارس')], ['false', t('False alarm', 'إنذار كاذب')], ['open', t('Still open', 'ما زالت مفتوحة')]];
  const PODS = ['A1', 'A2', 'A3', 'A4', 'B1', 'B2', 'B3', 'B4'];
  const kindOf = k => k === 'newspecies' ? 'species' : k === 'maint' ? 'fault' : k;

  // window starts at the last 06:00
  const W = (() => { const d = new Date(); d.setHours(6, 0, 0, 0); if (d > Date.now()) d.setDate(d.getDate() - 1); return +d; })();
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const pickW = (arr, w) => { let r = rnd() * w.reduce((a, b) => a + b, 0); for (let i = 0; i < arr.length; i++) if ((r -= w[i]) < 0) return arr[i]; return arr[0]; };
  function history(from, to) {
    const out = [];
    for (let h = from; h < to; h += H) {
      const hr = new Date(h).getHours(), night = hr < 6 || hr >= 19, n = Math.floor(rnd() * (night ? 3.2 : 2.2) + (hr === 7 || hr === 21 ? 1 : 0));
      for (let i = 0; i < n; i++) {
        const at = h + rnd() * H; if (at > to) continue;
        const kind = pickW(KINDS, night ? [.5, .05, .15, .1, .2] : [.3, .1, .25, .12, .23]), age = (Date.now() - at) / H;
        const by = age < .7 ? pickW(['open', 'auto', 'ranger'], [.6, .2, .2]) : pickW(['auto', 'ranger', 'false', 'open'], [.38, .34, .2, .08]);
        out.push({ kind, pod: PODS[Math.floor(rnd() * 8)], at, by, resp: by === 'open' ? null : by === 'auto' ? .5 + rnd() * 1.5 : 3 + rnd() * 20, vessel: kind === 'boat' ? (by === 'auto' ? 'friend' : by === 'ranger' ? 'intruder' : null) : null });
      }
    }
    return out;
  }
  const today = history(W, Date.now() - 6e4), yest = history(W - 24 * H, W);

  function live() {
    return S.alerts.filter(a => !a.copy).map(a => ({ kind: kindOf(a.kind), pod: a.pod.split('·')[0], at: a.t0 || Date.now(), by: a.by || (a.status === 'open' ? 'open' : 'ranger'), resp: a.t1 && a.t0 ? (a.t1 - a.t0) / 6e4 : null }));
  }

  // ---------- small SVG helpers ----------
  const esc = v => String(v).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  function smooth(pts) { // Catmull-Rom to cubic Bezier
    if (pts.length < 2) return pts.length ? `M${pts[0][0]} ${pts[0][1]}` : '';
    let d = `M${pts[0][0]} ${pts[0][1]}`;
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
      d += ` C${p1[0] + (p2[0] - p0[0]) / 6} ${p1[1] + (p2[1] - p0[1]) / 6} ${p2[0] - (p3[0] - p1[0]) / 6} ${p2[1] - (p3[1] - p1[1]) / 6} ${p2[0]} ${p2[1]}`;
    }
    return d;
  }
  const size = el => [Math.max(10, el.clientWidth), Math.max(10, el.clientHeight)];

  function lineChart(el, a, b, hours) {
    const [w, h] = size(el), L = 30, R = 10, T = 10, B = 24, max = Math.max(3, ...a, ...b), n = hours.length;
    const x = i => L + i * (w - L - R) / (n - 1), y = v => T + (h - T - B) * (1 - v / max);
    const grid = [0, Math.ceil(max / 2), max].map(v => `<line x1="${L}" x2="${w - R}" y1="${y(v)}" y2="${y(v)}" stroke="rgba(160,210,255,.14)"/><text x="${L - 6}" y="${y(v) + 4}" text-anchor="end">${v}</text>`).join('');
    const xl = hours.map((hh, i) => i % (w < 420 ? 4 : 2) ? '' : `<text x="${x(i)}" y="${h - 6}" text-anchor="middle">${hh}</text>`).join('');
    const avg = v => v.map((_, i) => { const w3 = v.slice(Math.max(0, i - 1), i + 2); return w3.reduce((s, q) => s + q, 0) / w3.length; }); // 3-hour average so the line reads as a trend
    const path = (v, c) => `<path d="${smooth(avg(v).map((q, i) => [x(i), y(q)]))}" stroke="${c}" stroke-width="2" fill="none" filter="url(#glow)" stroke-linecap="round"/>`;
    const last = a.length - 1, aS = avg(a);
    el.innerHTML = `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><defs><filter id="glow" x="-10%" y="-30%" width="120%" height="160%"><feGaussianBlur stdDeviation="3" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>
      <g class="ax">${grid}${xl}</g>${path(b, '#338ced')}${path(a, '#e76624')}<circle cx="${x(last)}" cy="${y(aS[last])}" r="4.5" fill="#e76624" style="stroke:var(--panel)" stroke-width="2"/>
      <line class="xh" y1="${T}" y2="${h - B}" style="stroke:var(--line2)" visibility="hidden"/></svg><div class="gtip" hidden></div>`;
    const svg = el.querySelector('svg'), xh = el.querySelector('.xh'), tip = el.querySelector('.gtip');
    svg.onpointermove = e => {
      const r = svg.getBoundingClientRect(), i = Math.max(0, Math.min(n - 1, Math.round((e.clientX - r.left - L) / ((w - L - R) / (n - 1)))));
      xh.setAttribute('x1', x(i)); xh.setAttribute('x2', x(i)); xh.setAttribute('visibility', 'visible');
      tip.hidden = false; tip.style.left = Math.min(w - 150, Math.max(0, x(i) + 10)) + 'px';
      tip.innerHTML = `<b>${hours[i]}:00</b><span><i style="background:#e76624"></i>${t('Today', 'اليوم')} ${i <= last ? a[i] : '–'}</span><span><i style="background:#338ced"></i>${t('Yesterday', 'أمس')} ${b[i]}</span>`;
    };
    svg.onpointerleave = () => { xh.setAttribute('visibility', 'hidden'); tip.hidden = true; };
  }

  function donut(el, counts, total) {
    const [w] = size(el), s = Math.min(170, w * .45), r = s / 2 - 12, C = 2 * Math.PI * r; let off = 0;
    const segs = KINDS.filter(k => counts[k]).map(k => { const len = C * counts[k] / total, gap = Math.min(3, len / 3); const sv = `<circle r="${r}" cx="${s / 2}" cy="${s / 2}" fill="none" stroke="${KC[k]}" stroke-width="20" stroke-dasharray="${len - gap} ${C - len + gap}" stroke-dashoffset="${-off}" transform="rotate(-90 ${s / 2} ${s / 2})"><title>${KN[k]}: ${counts[k]}</title></circle>`; off += len; return sv; }).join('');
    el.innerHTML = `<svg width="${s}" height="${s}" viewBox="0 0 ${s} ${s}" role="img" aria-label="${t('Alerts by type', 'الإنذارات حسب النوع')}">${segs}<text x="${s / 2}" y="${s / 2 + 2}" text-anchor="middle" class="dv">${total}</text><text x="${s / 2}" y="${s / 2 + 20}" text-anchor="middle" class="dl">${t('alerts', 'إنذار')}</text></svg>
      <ul class="dleg">${KINDS.map(k => `<li><i style="background:${KC[k]}"></i>${KN[k]}<b>${counts[k] || 0}</b></li>`).join('')}</ul>`;
  }

  function hbars(el, rows) {
    const max = Math.max(1, ...rows.map(r => r[1]));
    el.innerHTML = rows.map(([lab, v, c]) => `<div class="hb"><span>${lab}</span><div class="hbt"><div style="width:${v / max * 100}%;background:${c || '#00a888'}"></div></div><b>${v}</b></div>`).join('');
  }

  function vbars(el, counts) {
    const [w, h] = size(el), L = 22, B = 22, T = 16, max = Math.max(2, ...PODS.map(p => counts[p] || 0)), bw = (w - L) / 8;
    const bars = PODS.map((p, i) => { const v = counts[p] || 0, bh = (h - T - B) * v / max, x = L + i * bw + bw * .2, c = p[0] === 'A' ? '#338ced' : '#00a888';
      return `<g><title>${p}: ${v}</title><path d="M${x} ${h - B}V${h - B - bh + 4}q0 -4 4 -4h${bw * .6 - 8}q4 0 4 4V${h - B}z" fill="${c}"/><text x="${x + bw * .3}" y="${h - B - bh - 4}" text-anchor="middle" class="bv">${v}</text><text x="${x + bw * .3}" y="${h - 6}" text-anchor="middle">${p}</text></g>`; }).join('');
    el.innerHTML = `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><line x1="${L}" x2="${w}" y1="${h - B}" y2="${h - B}" stroke="rgba(160,210,255,.25)"/><g class="ax">${bars}</g></svg>`;
  }

  // ---------- render ----------
  function render() {
    const root = $('#glance'); if (!root || !root.offsetWidth) return;
    const lv = live(), all = today.concat(lv), now = Date.now();
    const nH = 24, hours = [...Array(nH)].map((_, i) => String(new Date(W + i * H).getHours()).padStart(2, '0'));
    const perH = (list, base) => { const c = Array(nH).fill(0); list.forEach(r => { const i = Math.floor((r.at - base) / H); if (i >= 0 && i < nH) c[i]++; }); return c; };
    const tc = perH(all, W).slice(0, Math.floor((now - W) / H) + 1), yc = perH(yest, W - 24 * H);
    const ySame = yest.filter(r => r.at - (W - 24 * H) <= now - W).length, diff = all.length - ySame;
    const closed = all.filter(r => r.by !== 'open'), rate = all.length ? Math.round(closed.length / all.length * 100) : 0;
    const rs = closed.filter(r => r.resp != null), resp = rs.length ? rs.reduce((s, r) => s + r.resp, 0) / rs.length : 0;
    const A = window.TNAgent || {}, pend = A.pending ? A.pending() : 0, vs = A.vessels ? A.vessels() : [];
    const fr = today.filter(r => r.vessel === 'friend').length + vs.filter(v => v.ais).length, intr = today.filter(r => r.vessel === 'intruder').length + vs.filter(v => !v.ais).length;
    const rr = 26, RC = 2 * Math.PI * rr;
    $('#gk').innerHTML = `
      <div class="gkpi"><span>${t('Alerts since 06:00', 'الإنذارات منذ 06:00')}</span><b>${all.length}</b><small class="${diff > 0 ? 'up' : 'dn'}">${diff > 0 ? '▲ +' : diff < 0 ? '▼ ' : ''}${diff} ${t('vs yesterday at this time', 'مقارنة بأمس في نفس الوقت')}</small></div>
      <div class="gkpi ring"><svg width="64" height="64" viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="${rr}" fill="none" stroke="#d6e8e4" stroke-width="7"/><circle cx="32" cy="32" r="${rr}" fill="none" stroke="#08756b" stroke-width="7" stroke-linecap="round" stroke-dasharray="${RC * rate / 100} ${RC}" transform="rotate(-90 32 32)"/></svg><div><span>${t('Resolution rate', 'نسبة الإنجاز')}</span><b>${rate}%</b><small>${t(`${closed.length} of ${all.length} closed`, `${closed.length} من ${all.length} مغلقة`)}</small></div></div>
      <div class="gkpi"><span>${t('Average response time', 'متوسط زمن الاستجابة')}</span><b>${resp.toFixed(1)} <em>${t('min', 'دقيقة')}</em></b><small>${t('from alert to agent or ranger decision', 'من الإنذار حتى قرار الوكيل أو الحارس')}</small></div>
      <div class="gkpi ${pend ? 'hot' : ''}"><span>${t('Waiting for your approval', 'بانتظار موافقتك')}</span><b>${pend}</b><button class="btn ${pend ? 'p' : ''}" data-view-go="agent">${t('Open AI Agent', 'افتح الوكيل الذكي')}</button></div>
      <div class="gkpi"><span>${t('Vessels today', 'السفن اليوم')}</span><b>${fr + intr}</b><small><i class="vdot cg"></i>${fr} ${t('friendly (AIS)', 'صديقة (AIS)')} · <i class="vdot x"></i>${intr} ${t('intruders', 'متسللة')}</small></div>`;
    const pc0 = $('#photoCount'); if (pc0) pc0.textContent = t(`Photos sent today: ${window.TNPhotos ? TNPhotos.count() : 0} (alerts only)`, `الصور المرسلة اليوم: ${window.TNPhotos ? TNPhotos.count() : 0} (للإنذارات فقط)`);
    lineChart($('#gLine'), tc, yc, hours);
    const kc = {}; all.forEach(r => kc[r.kind] = (kc[r.kind] || 0) + 1); donut($('#gDonut'), kc, all.length);
    hbars($('#gBy'), BY.map(([k, lab]) => [lab, all.filter(r => r.by === k).length, k === 'open' ? '#e76624' : '#00a888']));
    const pc = {}; all.forEach(r => pc[r.pod] = (pc[r.pod] || 0) + 1); vbars($('#gPods'), pc);
  }
  S.on(render);
  let lastW = 0; new ResizeObserver(e => { const w = Math.round(e[0].contentRect.width); if (w !== lastW) { lastW = w; requestAnimationFrame(render); } }).observe($('#glance'));
  window.TNStats = { render };
})();

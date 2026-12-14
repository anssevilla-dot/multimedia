/* Weekly recap, notifications, pace stats, and the shareable recap card. */
const wkRange = (p) => {
  const t = today(),
    e = p === 'prevweek' ? dAdd(t, -7) : t;
  return [dAdd(e, -6), e];
};
const wkShort = (p) => {
  const [a, b] = wkRange(p),
    f = (x) =>
      new Date(x + 'T12:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  return f(a) + ' – ' + f(b);
};
const isWk = (p) => p === 'week' || p === 'prevweek';
const inWeek = (r, p) => {
  const [a, b] = wkRange(p);
  return !!r.date && r.status !== 'planned' && r.date >= a && r.date <= b && !!ITEM[r.itemId];
};
function weekData(p) {
  const rs = S.records.filter((r) => inWeek(r, p));
  return { rs, done: rs.filter((r) => r.status === 'done') };
}
function weekDue() {
  const n = S.notif || {},
    day = n.day == null ? 0 : +n.day,
    [h, m] = (n.time || '18:00').split(':').map(Number),
    now = new Date(),
    d = new Date(now.getFullYear(), now.getMonth(), now.getDate(), h || 0, m || 0);
  d.setDate(d.getDate() - ((d.getDay() - day + 7) % 7));
  if (d > now) d.setDate(d.getDate() - 7);
  return d;
}
function weekSummaryText() {
  const { rs, done } = weekData('week');
  if (!rs.length) return null;
  const top = rs.filter((r) => r.rating != null).sort((a, b) => b.rating - a.rating)[0];
  return (
    done.length +
    ' title' +
    (done.length === 1 ? '' : 's') +
    ' finished in the last 7 days' +
    (top ? '. Top rated: ' + ITEM[top.itemId].title + ' ★' + top.rating : '')
  );
}
function vWeekNotice() {
  if (!S.session || (S.notif && S.notif.weekly === false)) return '';
  const key = ymd(weekDue());
  if (S.weekSeen === key) return '';
  const t = weekSummaryText();
  if (!t) return '';
  return `<section class="panel wnote" role="status"><div class="row between"><b>Your weekly summary is ready</b><button class="btn sm ghost" data-act="wkdismiss" aria-label="Dismiss the weekly summary notice">✕</button></div><p style="margin:0">${esc(t)}.</p><div class="row"><button class="btn sm" data-act="wkopen">See my weekly card</button></div><p class="note" style="margin:0">Simulated notification: it shows here because this prototype cannot send real alerts to a phone.</p></section>`;
}
function vNotif() {
  const n = S.notif || {},
    DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  return `<h3>Notifications</h3><label class="inline"><input type="checkbox" id="nwk" ${n.weekly === false ? '' : 'checked'}> <span>Weekly summary: a notice that your last 7 days are ready, with a shareable card. It is only sent if you logged something that week.</span></label>
 <div class="row"><label>Day<select id="nday">${DAYS.map((d, i) => `<option value="${i}" ${(n.day == null ? 0 : +n.day) === i ? 'selected' : ''}>${d}</option>`).join('')}</select></label><label>Time<input type="time" id="ntime" value="${esc(n.time || '18:00')}"></label></div>
 <p class="note">Simulated in this prototype: the notice appears on Home, not on your phone. A real version needs accounts, your permission, and a push service (Apple and Google notifications, or web push).</p>
 <div class="row"><button class="btn sm ghost" data-act="ntest" aria-expanded="${!!ui.ntest}">${ui.ntest ? 'Hide sample notification' : 'Show a sample notification'}</button></div>${ui.ntest ? vNotifSample() : ''}`;
}
function vNotifSample() {
  const t = weekSummaryText();
  return `<div class="pnote" role="img" aria-label="Sample phone notification"><div class="pn-app">THROUGHLINE · now</div><b>Your weekly summary</b><div>${esc(t || 'Nothing logged in the last 7 days, so a real build would not send a notification this week.')}</div></div>`;
}
function periodRecs() {
  if (isWk(ui.period)) return S.records.filter((r) => inWeek(r, ui.period));
  return S.records.filter(
    (r) =>
      r.date &&
      r.status !== 'planned' &&
      (ui.period === 'year' ? r.date.startsWith('2026') : r.date.startsWith(ui.period)),
  );
}
function celebrate() {
  if (S.celebrate === false) return;
  let rm = false;
  try {
    rm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  } catch (e) {}
  const el = document.createElement('div');
  el.className = 'celeb';
  el.setAttribute('aria-hidden', 'true');
  if (rm) el.innerHTML = '<div class="cmsg">Finished ✓</div>';
  else {
    const cs = ['--accent', '--c-book', '--c-film', '--c-tv', '--c-music', '--c-pod'];
    el.innerHTML =
      Array.from(
        { length: 44 },
        (_, i) =>
          `<i style="left:${(Math.random() * 100).toFixed(1)}%;background:var(${cs[i % 6]});animation-delay:${(Math.random() * 0.45).toFixed(2)}s;--dx:${(Math.random() * 160 - 80) | 0}px;--r:${(Math.random() * 720 - 360) | 0}deg"></i>`,
      ).join('') + '<div class="cmsg">Finished! 🎉</div>';
  }
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 2500);
}
function vOwnList() {
  const t = ui.ovList,
    L = S.records
      .filter((r) => r.status === 'done' && ITEM[r.itemId].type === t)
      .sort((a, b) => (b.date || '').localeCompare(a.date || ''));
  return `<section class="panel"><div class="row"><button class="btn sm ghost" data-act="ovback">← Back to overview</button></div><div><h2>${TYPES[t].l} finished</h2><p class="muted">All time · ${L.length} title${L.length === 1 ? '' : 's'}</p></div>${
    L.length
      ? `<div class="feed-list">${L.map((r) => {
          const c = ITEM[r.itemId];
          return `<div class="card"><div class="frow">${coverEl(c, { open: 1, mini: 1 })}<div style="display:grid;gap:4px;min-width:0"><h3><button class="linkbtn" data-act="open" data-v="${c.id}">${esc(c.title)}</button></h3><div class="muted">${esc(c.by)}${r.date ? ' · ' + esc(fd(r.date)) : ''}</div>${r.rating != null ? `<div><span style="color:var(--star)">★</span> <b>${r.rating}</b> <span class="muted">/ 5</span></div>` : ''}${consN(r) > 1 ? `<div class="note">${consTxt(r)}</div>` : ''}${hasRev(r) ? `<div>“${esc(r.note)}”</div>` : ''}</div></div></div>`;
        }).join('')}</div>`
      : '<p class="muted">Nothing finished yet.</p>'
  }</section>`;
}
function vRecapList(rs, xt) {
  const t = ui.rcList,
    L = rs
      .filter((r) => r.status === 'done' && ITEM[r.itemId].type === t)
      .sort((a, b) => (b.date || '').localeCompare(a.date || '')),
    lbl = {
      book: 'Books finished',
      film: 'Films watched',
      tv: 'TV series finished',
      music: 'Albums listened',
      pod: 'Podcasts finished',
    }[t],
    label =
      ui.period === 'year'
        ? '2026 so far'
        : new Date(ui.period + '-15').toLocaleString('en-US', { month: 'long', year: 'numeric' });
  return `<section class="panel rclist" style="max-height:52vh;overflow-y:auto;overscroll-behavior:contain"><div><h2>${lbl}</h2><p class="muted">${label} · ${L.length} title${L.length === 1 ? '' : 's'}${xt ? ' · ' + xt : ''}</p></div>${
    L.length
      ? `<div class="feed-list">${L.map((r) => {
          const c = ITEM[r.itemId];
          return `<div class="card"><div class="frow">${coverEl(c, { open: 1, mini: 1 })}<div style="display:grid;gap:4px;min-width:0"><h3><button class="linkbtn" data-act="open" data-v="${c.id}">${esc(c.title)}</button></h3><div class="muted">${esc(c.by)}${r.date ? ' · ' + esc(fd(r.date)) : ''}</div>${r.rating != null ? `<div><span style="color:var(--star)">★</span> <b>${r.rating}</b> <span class="muted">/ 5</span></div>` : ''}${consN(r) > 1 ? `<div class="note">${consTxt(r)}</div>` : ''}${hasRev(r) ? `<div>“${esc(r.note)}”</div>` : ''}</div></div></div>`;
        }).join('')}</div>`
      : '<p class="muted">Nothing finished in this period.</p>'
  }</section>`;
}
/* Pace: how long books and series took, only from passes where a start date was entered. Never combined across formats. */
function vPace(done) {
  const pre = ui.period === 'year' ? '2026' : ui.period;
  const all = S.records
    .filter(
      (r) => ITEM[r.itemId] && (ITEM[r.itemId].type === 'book' || ITEM[r.itemId].type === 'tv'),
    )
    .flatMap((r) => passTimes(r).map((p) => Object.assign({ r, t: ITEM[r.itemId].type }, p)));
  const med = (a) => {
    const x = a.slice().sort((m, n) => m - n),
      k = x.length >> 1;
    return x.length % 2 ? x[k] : (x[k - 1] + x[k]) / 2;
  };
  const SEA = (m) =>
    m === 12 || m <= 2 ? 'Winter' : m <= 5 ? 'Spring' : m <= 8 ? 'Summer' : 'Fall';
  const card = (t, noun, unit) => {
    const A = all.filter((p) => p.t === t),
      P = A.filter((p) => p.f.startsWith(pre)),
      fin = done.filter((r) => ITEM[r.itemId].type === t).length;
    let h = `<div class="card"><h3>${noun}</h3>`;
    if (!P.length)
      h += `<span class="muted">No timed ${unit} in this period. Add a start date when you log one.</span>`;
    else {
      const mn = P.reduce((a, b) => (b.n < a.n ? b : a)),
        mx = P.reduce((a, b) => (b.n > a.n ? b : a));
      h += `<div class="row between"><span>Typical</span><b>${durTxt(Math.round(med(P.map((p) => p.n))))}</b></div><div class="row between"><span>Quickest</span><b>${durTxt(mn.n)}</b></div><span class="note">${esc(ITEM[mn.r.itemId].title)}</span><div class="row between"><span>Longest</span><b>${durTxt(mx.n)}</b></div><span class="note">${esc(ITEM[mx.r.itemId].title)}</span><span class="note">Based on ${P.length} timed of ${fin} finished${fin !== 1 ? ' in this period' : ''}.</span>`;
    }
    const by = {};
    A.forEach((p) => (by[p.r.itemId] = by[p.r.itemId] || []).push(p));
    const rr = Object.values(by)
      .filter((l) => l.length >= 2)
      .map((l) => l.sort((a, b) => a.f.localeCompare(b.f)));
    if (rr.length)
      h += `<div style="display:grid;gap:3px"><b style="font-size:13px">Second time around</b>${rr.map((l) => `<span class="note">${esc(ITEM[l[0].r.itemId].title)}: ${l.map((x) => durTxt(x.n)).join(' → ')}</span>`).join('')}</div>`;
    if (A.length >= 6) {
      const g = {};
      A.forEach((p) => {
        const k = SEA(+p.f.slice(5, 7));
        (g[k] = g[k] || []).push(p.n);
      });
      const rows = ['Winter', 'Spring', 'Summer', 'Fall'].filter((k) => (g[k] || []).length >= 2);
      if (rows.length >= 2)
        h += `<div style="display:grid;gap:3px"><b style="font-size:13px">By season finished (all time)</b>${rows.map((k) => `<span class="row between"><span>${k}</span><span>${durTxt(Math.round(med(g[k])))} <span class="note">(${g[k].length})</span></span></span>`).join('')}<span class="note">Small samples. Treat as a hint, not a rule.</span></div>`;
    }
    return h + '</div>';
  };
  return `<section class="panel"><h3>Pace</h3><p class="muted">How long each took, only for ones where you entered a start date. Books and series are kept separate because they are not comparable.</p><div class="grid">${card('book', 'Books', 'books')}${card('tv', 'TV series', 'series')}</div></section>`;
}
function vShareCard(label, done, rs, tiles, topTags) {
  const short = isWk(ui.period) ? wkShort(ui.period) : label.replace(' so far', '');
  const covs = done
    .slice()
    .sort(
      (a, b) =>
        (b.rating == null ? -1 : b.rating) - (a.rating == null ? -1 : a.rating) ||
        (b.date || '').localeCompare(a.date || ''),
    )
    .slice(0, 4);
  const top = rs
    .filter((r) => r.rating != null)
    .sort((a, b) => b.rating - a.rating || (b.date || '').localeCompare(a.date || ''))[0];
  let cmp = '';
  if (ui.period === 'week') {
    const pw = weekData('prevweek');
    if (pw.rs.length) {
      const d = done.length - pw.done.length;
      cmp =
        d === 0
          ? 'Same as the 7 days before (' + pw.done.length + ')'
          : (d > 0 ? '+' : '−') + Math.abs(d) + ' vs the 7 days before (' + pw.done.length + ')';
    }
  }
  const lines = tiles.filter((t) => t[2]);
  const sample = S.records.some((r) => r.source === 'sample');
  ui.wc = {
    short,
    n: done.length,
    cmp,
    covers: covs.map((r) => r.itemId),
    lines: lines.map((t) => [t[0], t[1], t[2]]),
    top: top ? [ITEM[top.itemId].title, top.rating] : null,
    tags: topTags.slice(0, 3).map((t) => tn(t[0])),
    sample,
  };
  return `<div class="wcard" id="wcard"><div class="wtop"><span>THROUGHLINE</span><span>${esc(short)}</span></div>
 <div class="wbig">${done.length}</div><div class="wsub">title${done.length === 1 ? '' : 's'} finished</div>${cmp ? `<div class="wcmp">${esc(cmp)}</div>` : ''}
 ${covs.length ? `<div class="wcovs">${covs.map((r) => coverEl(ITEM[r.itemId], { mini: 1 })).join('')}</div>` : ''}
 <div class="wlines">${lines.map((t) => `<div>${dot(t[0])}${esc(t[1])} <b>${t[2]}</b></div>`).join('') || '<div>Nothing finished in this period.</div>'}</div>
 ${top ? `<div class="wtopr">Top rated: <b>${esc(ITEM[top.itemId].title)}</b> ★ ${top.rating}</div>` : ''}
 ${
   topTags.length
     ? `<div>Leaned toward: <b>${esc(
         topTags
           .slice(0, 3)
           .map((t) => tn(t[0]))
           .join(', '),
       )}</b></div>`
     : ''
 }
 ${sample ? '<div class="badge sample" style="justify-self:start">Includes sample activity</div>' : ''}</div>`;
}
async function wcImage() {
  const w = ui.wc,
    box = document.getElementById('sharebox');
  if (!w || !box) return;
  box.innerHTML = '<p class="note">Making your image…</p>';
  try {
    const W = 1080,
      H = 1350,
      c = document.createElement('canvas');
    c.width = W;
    c.height = H;
    const x = c.getContext('2d'),
      cs = getComputedStyle(document.documentElement),
      acc = cs.getPropertyValue('--accent').trim() || '#5B3DF5',
      fg = cs.getPropertyValue('--accent-fg').trim() || '#fff';
    x.fillStyle = acc;
    x.fillRect(0, 0, W, H);
    const g = x.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, 'rgba(0,0,0,0)');
    g.addColorStop(1, 'rgba(0,0,0,.3)');
    x.fillStyle = g;
    x.fillRect(0, 0, W, H);
    x.fillStyle = fg;
    x.textBaseline = 'alphabetic';
    const F = 'system-ui,-apple-system,Segoe UI,Roboto,sans-serif';
    x.font = '700 34px ' + F;
    x.fillText('THROUGHLINE', 80, 110);
    x.textAlign = 'right';
    x.fillText(w.short.toUpperCase(), W - 80, 110);
    x.textAlign = 'left';
    x.font = '800 300px ' + F;
    x.fillText(String(w.n), 72, 400);
    x.font = '600 56px ' + F;
    x.fillText('title' + (w.n === 1 ? '' : 's') + ' finished', 80, 480);
    if (w.cmp) {
      x.globalAlpha = 0.85;
      x.font = '500 38px ' + F;
      x.fillText(w.cmp, 80, 540);
      x.globalAlpha = 1;
    }
    let y = 600;
    const imgs = [];
    for (const id of w.covers) {
      const u = S.covers[id] || BUILTIN[id] || '';
      if (!/^(data:image|covers\/)/.test(u)) continue;
      try {
        const im = new Image();
        im.src = u;
        await im.decode();
        imgs.push(im);
      } catch (e) {}
    }
    if (imgs.length) {
      const sz = 215,
        gap = 22;
      imgs.forEach((im, i) => {
        const px = 80 + i * (sz + gap);
        x.save();
        x.beginPath();
        x.roundRect ? x.roundRect(px, y, sz, sz, 28) : x.rect(px, y, sz, sz);
        x.clip();
        const sc = Math.max(sz / im.width, sz / im.height),
          dw = im.width * sc,
          dh = im.height * sc;
        x.drawImage(im, px + (sz - dw) / 2, y + (sz - dh) * 0.3, dw, dh);
        x.restore();
      });
      y += sz + 70;
    }
    x.font = '500 44px ' + F;
    const rows = w.lines.slice(0, 5);
    rows.forEach((l) => {
      x.fillText(l[1] + ':  ' + l[2], 80, y);
      y += 64;
    });
    if (!rows.length) {
      x.fillText('Nothing finished in this period.', 80, y);
      y += 64;
    }
    y += 10;
    if (w.top) {
      x.font = '600 44px ' + F;
      let t = 'Top rated: ' + w.top[0] + '  ★ ' + w.top[1];
      while (x.measureText(t).width > W - 160 && t.length > 12) t = t.slice(0, -2);
      x.fillText(t, 80, y);
      y += 64;
    }
    if (w.tags.length) {
      x.font = '500 40px ' + F;
      let t = 'Leaned toward: ' + w.tags.join(', ');
      while (x.measureText(t).width > W - 160 && t.length > 12) t = t.slice(0, -2);
      x.fillText(t, 80, y);
      y += 60;
    }
    x.globalAlpha = 0.8;
    x.font = '500 30px ' + F;
    x.fillText(
      (w.sample ? 'Includes sample activity · ' : '') + 'Throughline prototype',
      80,
      H - 70,
    );
    x.globalAlpha = 1;
    const url = c.toDataURL('image/png');
    box.innerHTML =
      '<img src="' +
      url +
      '" alt="Your recap card as an image" style="max-width:100%;border-radius:14px;display:block"><p class="note">Press and hold the image (phone) or right-click it (computer) to save or share. Some covers are left off if they are not stored in the app.</p>';
  } catch (e) {
    box.innerHTML =
      '<p class="note">Could not make the image here. Use “Copy as text” instead.</p>';
  }
}
function vRecap() {
  const rs = periodRecs(),
    done = rs.filter((r) => r.status === 'done');
  const cnt = (t) => done.filter((r) => ITEM[r.itemId].type === t).length;
  const sum = (t, k) => {
    const x = rs.filter((r) => ITEM[r.itemId].type === t && r.detail && r.detail[k] != null);
    return x.length ? x.reduce((a, r) => a + Number(r.detail[k]), 0) : null;
  };
  const label = isWk(ui.period)
    ? (ui.period === 'week' ? 'Last 7 days' : 'Previous 7 days') + ' (' + wkShort(ui.period) + ')'
    : ui.period === 'year'
      ? '2026 so far'
      : new Date(ui.period + '-15').toLocaleString('en-US', { month: 'long', year: 'numeric' });
  const months = [
    ...new Set(
      S.records
        .filter((r) => r.date && r.status !== 'planned' && r.date.startsWith('2026'))
        .map((r) => r.date.slice(0, 7)),
    ),
  ].sort();
  const liked = rs.filter((r) => r.rating >= 4),
    tagc = {};
  liked.forEach((r) =>
    ITEM[r.itemId].tags
      .filter((t) => grp(t) === 'theme' || grp(t) === 'setting')
      .forEach((t) => (tagc[t] = (tagc[t] || 0) + 1)),
  );
  const topTags = Object.entries(tagc)
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, 5);
  const topRated = rs
    .filter((r) => r.rating != null)
    .sort((a, b) => b.rating - a.rating || (b.date || '').localeCompare(a.date || ''))
    .slice(0, 5);
  const mostCons = TK.map(
    (t) => rs.filter((r) => consOk(r) && ITEM[r.itemId].type === t).sort(byCons)[0],
  ).filter(Boolean);
  const pf = ui.patFmt || 'all',
    rsf = pf === 'all' ? rs : rs.filter((r) => ITEM[r.itemId].type === pf),
    tagcF = {};
  rsf
    .filter((r) => r.rating >= 4)
    .forEach((r) =>
      ITEM[r.itemId].tags
        .filter((t) => grp(t) === 'theme' || grp(t) === 'setting')
        .forEach((t) => (tagcF[t] = (tagcF[t] || 0) + 1)),
    );
  const topTagsF = Object.entries(tagcF)
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, 5);
  const topRatedF = rsf
    .filter((r) => r.rating != null)
    .sort((a, b) => b.rating - a.rating || (b.date || '').localeCompare(a.date || ''))
    .slice(0, 5);
  const mostConsF = pf === 'all' ? mostCons : rsf.filter(consOk).sort(byCons).slice(0, 5);
  const tiles = [
    ['book', 'Books finished', cnt('book'), null],
    ['film', 'Films watched', cnt('film'), null],
    [
      'tv',
      'TV series finished',
      cnt('tv'),
      sum('tv', 'eps') != null ? sum('tv', 'eps') + ' episodes logged or imported' : null,
    ],
    [
      'music',
      'Albums listened',
      cnt('music'),
      sum('music', 'plays') != null
        ? sum('music', 'plays') + ' plays logged or imported (not a measure of time)'
        : null,
    ],
    [
      'pod',
      'Podcasts finished',
      cnt('pod'),
      sum('pod', 'eps') != null ? sum('pod', 'eps') + ' episodes logged or imported' : null,
    ],
  ];
  // monthly chart
  let chart = '',
    rings = '';
  if (ui.period === 'year') {
    const M = Array.from({ length: 12 }, (_, i) => {
      const k = '2026-' + String(i + 1).padStart(2, '0');
      const o = {};
      TK.forEach(
        (t) =>
          (o[t] = done.filter((r) => r.date.startsWith(k) && ITEM[r.itemId].type === t).length),
      );
      return o;
    });
    const mx = Math.max(1, ...M.map((o) => TK.reduce((a, t) => a + o[t], 0))),
      H = 130;
    let g = '';
    M.forEach((o, i) => {
      let y = 150,
        x = 34 + i * 50;
      TK.forEach((t) => {
        const h = (o[t] / mx) * H;
        if (h > 0) {
          y -= h;
          g += `<rect class="f-${t}" x="${x}" y="${y}" width="34" height="${h}"/>`;
        }
      });
      const tot = TK.reduce((a, t) => a + o[t], 0);
      if (tot) g += `<text x="${x + 17}" y="${y - 5}" text-anchor="middle">${tot}</text>`;
      g += `<text x="${x + 17}" y="168" text-anchor="middle">${['J', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D'][i]}</text>`;
    });
    {
      const goal = S.monthGoal || 10,
        rf = ui.ringFmt || 'all',
        MN = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
      const cell = (i) => {
        const k = '2026-' + String(i + 1).padStart(2, '0'),
          n = done.filter(
            (r) => r.date && r.date.startsWith(k) && (rf === 'all' || ITEM[r.itemId].type === rf),
          ).length,
          R = 34,
          C = 2 * Math.PI * R,
          l1 = Math.min(n, goal) / goal,
          l2 = n > goal ? Math.min(n - goal, goal) / goal : 0;
        const tip = (f) => {
          if (!f) return '';
          const a = -Math.PI / 2 + f * 2 * Math.PI,
            x = 42 + R * Math.cos(a) + -Math.sin(a) * 4.5,
            y = 42 + R * Math.sin(a) + Math.cos(a) * 4.5;
          return `<defs><filter id="rb${i}" x="-150%" y="-150%" width="400%" height="400%"><feGaussianBlur stdDeviation="2.4"/></filter><mask id="rm${i}" maskUnits="userSpaceOnUse" x="0" y="0" width="84" height="84"><circle cx="42" cy="42" r="${R}" fill="none" stroke="#fff" stroke-width="10"/></mask></defs><g mask="url(#rm${i})"><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="6.5" fill="#000" fill-opacity=".38" filter="url(#rb${i})"/></g>`;
        };
        const arc = (f, cl, col) =>
          f
            ? `<circle class="${cl}" cx="42" cy="42" r="${R}" fill="none" stroke="${col}" stroke-width="10" stroke-linecap="round" stroke-dasharray="${(f * C).toFixed(1)} ${C.toFixed(1)}" transform="rotate(-90 42 42)"/>`
            : '';
        const svg = `<svg viewBox="0 0 84 84" width="84" height="84" role="img" aria-label="${MN[i]}: ${n} finished${n > goal ? ', past the goal of ' + goal : ''}"><circle cx="42" cy="42" r="${R}" fill="none" stroke="var(--line)" stroke-width="10"/>${arc(l1, 'ring1', 'var(--accent)')}${tip(l2)}${arc(l2, 'ring2', 'var(--accent)')}<text x="42" y="48" text-anchor="middle" font-size="20" font-weight="700" fill="currentColor">${n}</text></svg>`;
        return months.includes(k)
          ? `<button class="ringcell" data-act="ringmonth" data-v="${k}" aria-label="${MN[i]}: ${n} finished. Open that month">${svg}<span>${MN[i]}</span></button>`
          : `<div class="ringcell">${svg}<span>${MN[i]}</span></div>`;
      };
      rings = `<div style="display:grid;gap:10px"><h3>Month by month</h3>${typeChips(rf, 'ringfmt')}<label>A full ring is <input type="number" id="mgoal" min="1" max="99" value="${goal}" style="width:76px"> titles finished in a month</label><div class="rings">${Array.from({ length: 12 }, (_, i) => cell(i)).join('')}</div><p class="note">A second lap with a shadow means you went past your goal. Each title counts once, in the month you last finished it.</p></div>`;
    }
    chart = `<div class="scroll"><svg viewBox="0 0 650 178" width="650" role="img" aria-label="Titles finished per month, stacked by format"><line x1="30" x2="640" y1="150" y2="150" stroke="var(--line)"/><text x="26" y="154" text-anchor="end">0</text><text x="26" y="${150 - H + 4}" text-anchor="end">${mx}</text>${g}</svg></div><div class="row">${TK.map((t) => `<span class="row" style="font-size:12px">${dot(t)}${TYPES[t].l}</span>`).join('')}</div><p class="note">Each bar counts titles finished in a month, one per title in any format. Plays and episodes are never added in.</p>`;
  }
  // taste change
  let change = '';
  if (ui.period === 'year') {
    const half = (a, b) => {
      const c = {};
      S.records
        .filter((r) => r.rating >= 4 && r.date && r.date >= a && r.date <= b)
        .forEach((r) =>
          ITEM[r.itemId].tags
            .filter((t) => grp(t) === 'theme')
            .forEach((t) => (c[t] = (c[t] || 0) + 1)),
        );
      return c;
    };
    const h1 = half('2026-01-01', '2026-06-30'),
      h2 = half('2026-07-01', '2026-12-31');
    const n1 = S.records.filter(
        (r) => r.rating >= 4 && r.date && r.date <= '2026-06-30' && r.date >= '2026-01-01',
      ).length,
      n2 = S.records.filter(
        (r) => r.rating >= 4 && r.date && r.date >= '2026-07-01' && r.date <= '2026-12-31',
      ).length;
    if (n1 >= 3 && n2 >= 3) {
      const d = Object.keys({ ...h1, ...h2 })
        .map((t) => [t, (h2[t] || 0) / n2 - (h1[t] || 0) / n1])
        .sort((a, b) => b[1] - a[1]);
      const up = d[0],
        dn = d[d.length - 1];
      change = `<p><b>Shift from Jan–Jun to Jul–Dec:</b> more <b>${tn(up[0])}</b>${dn[1] < 0 ? `, less <b>${tn(dn[0])}</b>` : ''} among titles you rated 4 or higher (${n1} then, ${n2} now).</p>`;
    } else
      change = `<p class="muted">Changes over time need at least 3 well-rated, dated titles in each half of the year. Not enough yet.</p>`;
  }
  const lines = [
    `My ${label} in entertainment (Throughline prototype)`,
    ...tiles.filter((t) => t[2]).map((t) => `${t[1]}: ${t[2]}`),
    topTags.length ? 'Themes I rated highest: ' + topTags.map((t) => tn(t[0])).join(', ') : '',
    topRated[0] ? `Top rated: ${ITEM[topRated[0].itemId].title} (${topRated[0].rating}/5)` : '',
    S.records.some((r) => r.source === 'sample') ? 'Includes sample activity.' : '',
  ].filter(Boolean);
  ui.share = lines.join('\n');
  return `<section class="panel"><div class="row between"><div><h2>Recap</h2><p class="muted">Only numbers your entries can support. Each format keeps its own unit.</p></div>
 <label>Period<select id="period"><option value="week" ${ui.period === 'week' ? 'selected' : ''}>Last 7 days</option><option value="prevweek" ${ui.period === 'prevweek' ? 'selected' : ''}>Previous 7 days</option><option value="year" ${ui.period === 'year' ? 'selected' : ''}>2026 so far</option>${months.map((m) => `<option value="${m}" ${ui.period === m ? 'selected' : ''}>${new Date(m + '-15').toLocaleString('en-US', { month: 'long', year: 'numeric' })}</option>`).join('')}</select></label></div>
 <div class="tiles tiles5">${tiles.map(([t, l, n]) => `<button class="tile tilesm ${t}" data-act="rclist" data-v="${t}" aria-pressed="${ui.rcList === t}" aria-label="${l}: ${n}. ${ui.rcList === t ? 'Hide' : 'Show'} the list"><span class="note">${{ book: 'Books', film: 'Films', tv: 'TV', music: 'Albums', pod: 'Podcasts' }[t]}</span><span class="num">${n}</span><span class="seeall" aria-hidden="true">${ui.rcList === t ? '▴' : '▾'}</span></button>`).join('')}</div>
 ${ui.rcList ? vRecapList(rs, (tiles.find((q) => q[0] === ui.rcList) || [])[3]) : ''}${rings}${chart}</section>
 <section class="panel"><div class="row between"><h3>Patterns</h3><label class="row" style="flex-wrap:nowrap">Show <select id="pat-fmt" style="width:auto"><option value="all" ${pf === 'all' ? 'selected' : ''}>All formats</option>${TK.map((t) => `<option value="${t}" ${pf === t ? 'selected' : ''}>${TYPES[t].l}</option>`).join('')}</select></label></div>
 <div class="grid"><div class="card"><h3>Top rated</h3>${topRatedF.length ? topRatedF.map((r) => `<div class="row between"><span>${dot(ITEM[r.itemId].type)}${esc(ITEM[r.itemId].title)}</span><b>★ ${r.rating}</b></div>`).join('') : '<span class="muted">No ratings in this period.</span>'}</div>
 <div class="card"><h3>Most consumed</h3>${mostConsF.length ? mostConsF.map((r) => `<div class="row between"><span>${dot(ITEM[r.itemId].type)}${esc(ITEM[r.itemId].title)}</span><b>${consTxt(r)}</b></div>`).join('') : '<span class="muted">No repeat or play counts logged in this period.</span>'}<span class="note">${pf === 'all' ? 'One per format, because times finished and plays are different things.' : 'Within one format, so the counts are comparable.'} Counts only what you logged: press “Watch again” or “Read again”, or enter earlier times in the entry.</span></div></div>
 <p><b>Themes and settings among titles you rated 4+:</b> ${topTagsF.length ? topTagsF.map(([t, n]) => `${tn(t)} (${n})`).join(', ') : '<span class="muted">none yet</span>'}</p>${change}</section>
 ${vPace(done, label)}
 <section class="panel"><h3>Shareable card</h3>${vShareCard(label, done, rs, tiles, topTags)}
 <div class="row"><button class="btn" data-act="wcimg">Save as image</button><button class="btn ghost" data-act="copyshare">Copy as text</button></div><div id="sharebox"></div></section>`;
}

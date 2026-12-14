/* Taste profile, bridges (why a pick links to something you logged), recommendations, and the taste profile page. */
function recW(r) {
  if (r.rating != null) return (r.rating - 3) / 2;
  if (r.status === 'done') return 0.15;
  if (r.status === 'stopped') return -0.3;
  if (r.status === 'progress') return 0.1;
  return 0;
}
function compute() {
  const all = {},
    byType = {};
  TK.forEach((t) => (byType[t] = {}));
  const add = (m, t, w, ev) => {
    const o = m[t] || (m[t] = { score: 0, ev: [] });
    o.score += w;
    if (ev) o.ev.push(ev);
  };
  S.records.forEach((r) => {
    const it = ITEM[r.itemId];
    if (!it) return;
    const w = recW(r);
    if (!w) return;
    it.tags.forEach((t) => {
      const ev = { itemId: it.id, w, rating: r.rating };
      add(all, t, w, ev);
      add(byType[it.type], t, w, ev);
    });
    (r.stood || []).forEach((t) => {
      if (it.tags.includes(t) && w > 0) {
        add(all, t, 0.3);
        add(byType[it.type], t, 0.3);
      }
    });
  });

  (S.prefs.picks || []).forEach((id) => {
    const it = ITEM[id];
    if (!it || rec(id)) return;
    it.tags.forEach((t) => {
      add(all, t, 0.3);
      add(byType[it.type], t, 0.3);
    });
  });
  (S.notFor || []).forEach((n) => {
    const it = ITEM[n.id];
    if (!it) return;
    (n.tags || []).forEach((t) => {
      add(all, t, -0.8);
      add(byType[it.type], t, -0.8);
    });
  });
  const expAll = {},
    expType = {};
  (S.prefs.tags || []).forEach((t) => (expAll[t] = 1));
  TK.forEach((ty) => {
    expType[ty] = {};
    ((S.prefs.moodByType || {})[ty] || []).forEach((t) => (expType[ty][t] = 1));
  });
  return { all, byType, expAll, expType };
}
const ov = (t) => S.over[t] || {};
function profRows(P, ty) {
  const tags = new Set([
    ...Object.keys(P.all),
    ...Object.keys(P.expAll),
    ...(ty === 'all' ? TK.flatMap((x) => Object.keys(P.expType[x])) : Object.keys(P.expType[ty])),
  ]);
  const rows = [];
  tags.forEach((t) => {
    if (ov(t).blocked) return;
    const m = ty === 'all' ? P.all[t] : P.byType[ty][t];
    const ev = (m ? m.ev : []).filter((e) => e.w > 0);
    let exp =
      !!P.expAll[t] || (ty === 'all' ? TK.some((x) => P.expType[x][t]) : !!P.expType[ty][t]);
    const score =
      (m ? m.score : 0) +
      (P.expAll[t] ? (ty === 'all' ? 1.5 : 0.75) : 0) +
      (ty === 'all' ? (TK.some((x) => P.expType[x][t]) ? 0.5 : 0) : P.expType[ty][t] ? 1.5 : 0) +
      (ov(t).pinned ? 1 : 0);
    const types = [...new Set(ev.map((e) => ITEM[e.itemId].type))];
    rows.push({ t, score, ev, exp, types, all: m ? m.ev : [] });
  });
  return rows;
}
function basis(r, ty) {
  const n = r.ev.length,
    m = r.types.length;
  if (n >= 3 && m >= 2) return ['pattern', `Pattern · ${n} titles across ${m} formats`];
  if (n >= 3)
    return ['pattern', `Pattern · ${n} titles${ty === 'all' ? ' in ' + TYPES[r.types[0]].l : ''}`];
  if (n >= 1) return ['early', `Early signal · ${n} title${n > 1 ? 's' : ''}`];
  return ['explicit', 'You told us'];
}
function bridges(c, from) {
  const out = [];
  S.records.forEach((r) => {
    const it = ITEM[r.itemId];
    if (!it || it.id === c.id || it.id === c.album) return;
    if (from && it.id !== from) return;
    const w = recW(r);
    if (!from && w <= 0) return;
    const cross = it.type !== c.type;
    const sh = it.tags.filter(
      (t) =>
        c.tags.includes(t) && !ov(t).blocked && !(cross && (grp(t) === 'mood' || ov(t).noTransfer)),
    );
    if (!sh.length) return;
    out.push({ it, r, sh, cross, w });
  });
  return out
    .sort((a, b) => b.cross - a.cross || b.sh.length - a.sh.length || b.w - a.w)
    .slice(0, 3);
}
function bridgeHtml(c, from) {
  const L = bridges(c, from);
  if (!L.length) return '';
  const x = L.some((b) => b.cross);
  return `<div class="note"><b>${x ? 'Bridge from another format' : 'Why it fits'}</b></div><div class="bridges" role="list" aria-label="Why this fits you">${L.map((b) => `<div class="bridge" role="listitem"><div class="bsrc">${dot(b.it.type)}<b>${esc(b.it.title)}</b><span class="note">${TYPES[b.it.type].s.toLowerCase()}${b.r.rating != null ? ', ★' + b.r.rating : b.r.status === 'done' ? ', finished' : ''}</span></div><div class="bto"><span aria-hidden="true">→</span><span class="note">${b.cross ? 'carries over' : 'shares'}</span>${b.sh.map((t) => `<span class="tag">${tn(t)}</span>`).join('')}</div></div>`).join('')}</div>`;
}
function recs() {
  const P = compute(),
    out = [];
  const counts = Object.fromEntries(
    TK.map((t) => [
      t,
      S.records.filter((r) => ITEM[r.itemId].type === t && r.status !== 'planned').length,
    ]),
  );
  const avg = Object.values(counts).reduce((a, b) => a + b, 0) / 5;
  CATALOG.forEach((c) => {
    if (rec(c.id) || S.dismissed.includes(c.id) || (S.prefs.picks || []).includes(c.id)) return;
    let score = 0,
      contrib = [],
      novel = 0,
      n = 0;
    c.tags.forEach((t) => {
      const o = ov(t);
      if (o.blocked) return;
      n++;
      const own = (P.byType[c.type][t] || { score: 0 }).score,
        tot = (P.all[t] || { score: 0 }).score,
        other = tot - own;
      const tr = o.noTransfer
        ? 0
        : grp(t) === 'mood'
          ? 0.35
          : grp(t) === 'genre'
            ? isMG(t)
              ? 0
              : 0.6
            : 0.8;
      const ex = (P.expAll[t] ? 1 : 0) + (P.expType[c.type][t] ? 1 : 0) + (o.pinned ? 1 : 0);
      const v = own + other * tr + ex;
      contrib.push({ t, v, own, cross: other * tr, ex });
      score += v;
      if (Math.abs(tot) < 0.2 && !ex) novel++;
    });
    if (!n) return;
    score /= Math.sqrt(n);
    const nov = novel / n;
    const f =
      S.fam === 'familiar'
        ? -0.6 * nov
        : S.fam === 'different'
          ? 0.8 * nov + (counts[c.type] < avg ? 0.3 : 0)
          : 0;
    score += f;
    if (score <= 0.35) return;
    const top = contrib
      .filter((x) => x.v > 0)
      .sort((a, b) => b.v - a.v)
      .slice(0, 3);
    const evMap = {};
    top.forEach((x) =>
      (P.all[x.t] || { ev: [] }).ev.forEach((e) => {
        if (e.w > 0 && e.itemId !== c.id && (!evMap[e.itemId] || evMap[e.itemId].w < e.w))
          evMap[e.itemId] = e;
      }),
    );
    const evs = Object.values(evMap)
      .sort(
        (a, b) => (ITEM[b.itemId].type !== c.type) - (ITEM[a.itemId].type !== c.type) || b.w - a.w,
      )
      .slice(0, 3);
    const evTypes = new Set(evs.map((e) => ITEM[e.itemId].type));
    let conf = 'uncertain';
    if (!evs.length && top.some((x) => x.ex)) conf = 'explicit';
    else if (
      evs.length >= 3 &&
      evTypes.size >= 2 &&
      score >= 4.5 &&
      top.filter((x) => grp(x.t) !== 'mood').length >= 2
    )
      conf = 'strong';
    else if (evs.length >= 2 && score >= 2) conf = 'moderate';
    const moodCross = top.some((x) => grp(x.t) === 'mood' && x.cross > x.own && x.cross > 0);
    out.push({
      c,
      score,
      top,
      evs,
      conf,
      moodCross,
      crossOnly: evs.length > 0 && evs.every((e) => ITEM[e.itemId].type !== c.type),
    });
  });
  return out.sort((a, b) => b.score - a.score);
}
const CONF = {
  strong: ['pattern', 'Strong · 3+ titles, 2+ formats'],
  moderate: ['pattern', 'Moderate · 2 titles'],
  uncertain: ['uncertain', 'Uncertain · limited information'],
  explicit: ['explicit', 'Based on what you told us'],
};
let tmax = 1;
const tcols = (a) =>
  `<div class="tgrid">${[0, 1].map((c) => `<div class="tcol">${a.filter((_, i) => i % 2 === c).join('')}</div>`).join('')}</div>`;
function whyTagRow(r, ty) {
  const [cl, txt] = basis(r, ty),
    o = ov(r.t),
    open = ui.tagOpen === r.t,
    SH = {
      explicit: 'You told us',
      pattern: 'Pattern',
      early: 'Early signal',
      uncertain: 'Uncertain',
    };
  const ev = r.ev.slice().sort((a, b) => b.w - a.w),
    n = ev.length;
  const head = `<button class="tbtn" data-act="tagopen" data-v="${r.t}" aria-expanded="${open}"><span class="row between" style="flex-wrap:wrap;gap:4px 6px"><b style="font-size:16px">${tn(r.t)}</b><span class="pill p-${cl}">${open ? txt : SH[cl] || txt}</span></span><span class="note">${grp(r.t)}</span><span class="bar" aria-hidden="true"><i style="width:${Math.max(8, Math.min(100, (Math.abs(r.score) / (tmax || 1)) * 100))}%"></i></span><span class="note">${n ? `Based on ${n} title${n > 1 ? 's' : ''} ${open ? '▴' : '›'}` : `You told us ${open ? '▴' : '›'}`}</span></button>`;
  if (!open) return `<div class="card tcell">${head}</div>`;
  return `<div class="card tcell">${head}<div class="more">${r.exp && n ? '<div class="note">Also something you told us.</div>' : ''}${
    n
      ? `<div style="display:grid;gap:4px">${ev
          .map((e) => {
            const it = ITEM[e.itemId];
            return `<span>${dot(it.type)}<button class="linkbtn" data-act="open" data-v="${e.itemId}">${esc(it.title)}</button> <span class="note">${TYPES[it.type].s.toLowerCase()}${e.rating != null ? ', ★' + e.rating : ''}</span></span>`;
          })
          .join('')}</div>`
      : ''
  }
 ${grp(r.t) === 'mood' && r.types.length > 1 ? '<div class="note">Mood shown across formats. It may not apply to all of them.</div>' : ''}
 <div class="row"><button class="btn sm ghost" data-act="pin" data-v="${r.t}">${o.pinned ? 'Confirmed ✓' : 'That’s right'}</button><button class="btn sm ghost" data-act="block" data-v="${r.t}">Not me</button><button class="btn sm ghost" data-act="notransfer" data-v="${r.t}" aria-pressed="${!!o.noTransfer}">${o.noTransfer ? 'Stays in its format ✓' : 'Doesn’t transfer'}</button></div></div></div>`;
}
function vProfile0() {
  const P = compute(),
    ty = ui.profType;
  let rows = profRows(P, ty);
  const pos = rows
      .filter((r) => r.score > 0.3)
      .sort((a, b) => b.score - a.score)
      .slice(0, 10),
    neg = rows
      .filter((r) => r.score < -0.5)
      .sort((a, b) => a.score - b.score)
      .slice(0, 5);
  const rated = S.records.filter(
    (r) => r.rating != null && (ty === 'all' || ITEM[r.itemId].type === ty),
  );
  const blocked = Object.keys(S.over).filter((t) => S.over[t].blocked);
  const moodBy = TK.map((t) => {
    const m = Object.entries(P.byType[t])
      .filter(([k, v]) => grp(k) === 'mood' && v.score > 0.3 && !ov(k).blocked)
      .sort((a, b) => b[1].score - a[1].score)[0];
    const ex = Object.keys(P.expType[t]),
      ev = m ? m[1].ev.filter((e) => e.w > 0).sort((a, b) => b.w - a.w) : [],
      open = ui.moodOpen === t;
    return `<div class="card tcell"><button class="tbtn" data-act="moodopen" data-v="${t}" aria-expanded="${open}"><span>${dot(t)} <b>${TYPES[t].l}</b></span>${m ? `<span style="font-size:16px">${tn(m[0])}</span><span class="note">${ev.length} liked title${ev.length === 1 ? '' : 's'} ${open ? '▴' : '›'}</span>` : ex.length ? `<span>${ex.map(tn).join(', ')}</span><span class="note">You told us ${open ? '▴' : '›'}</span>` : '<span class="muted">Not enough rated titles</span>'}</button>${
      open && ev.length
        ? `<div class="more">${ev
            .map((e) => {
              const it = ITEM[e.itemId];
              return `<span>${dot(it.type)}<button class="linkbtn" data-act="open" data-v="${e.itemId}">${esc(it.title)}</button>${e.rating != null ? ' <span class="note">★' + e.rating + '</span>' : ''}</span>`;
            })
            .join('')}</div>`
        : open
          ? '<div class="more note">This came from what you picked in the intro.</div>'
          : ''
    }</div>`;
  });
  return `<section class="panel"><div class="row between"><div><h2>Your taste</h2><p class="muted">Built from what you told us, what you rated, and what you said stood out. Three kinds of conclusion are kept apart.</p></div><button class="btn ghost" data-act="editprefs">Edit what I told you</button></div>
 <div class="row"><span class="pill p-explicit">You told us</span><span class="pill p-pattern">Pattern · 3+ titles</span><span class="pill p-early">Early signal · 1–2 titles, treat as a guess</span></div>
 ${rated.length < 5 ? `<p class="note"><b>Sparse history.</b> Only ${rated.length} rated title${rated.length === 1 ? '' : 's'}${ty === 'all' ? '' : ' in ' + TYPES[ty].l}. Read this as a first draft.</p>` : ''}
 ${typeChips(ty, 'proftype')}</section>
 <section class="panel"><h3>Leaning toward</h3><p class="note">Longer bar means a stronger lean, based on your ratings. Bars are relative to your strongest tag, not a percentage.</p>${pos.length ? `${((tmax = Math.max(0.01, ...pos.map((r) => r.score))), '')}${tcols(pos.map((r) => whyTagRow(r, ty, P)))}` : '<p class="muted">Nothing yet. Rate a few titles you loved.</p>'}</section>
 ${neg.length ? `<section class="panel"><h3>Leaning away</h3><p class="note">Longer bar means a stronger lean away, relative to your strongest one.</p>${((tmax = Math.max(0.01, ...neg.map((r) => -r.score))), '')}${tcols(neg.map((r) => whyTagRow(r, ty, P)))}</section>` : ''}
 <section class="panel"><h3>Mood by format</h3><p class="note">Kept separate on purpose: what you want from music may differ from what you want from films.</p>${tcols(moodBy)}</section>
 ${blocked.length ? `<section class="panel"><h3>Corrected by you</h3><div class="row">${blocked.map((t) => `<span class="row">${tn(t)} <button class="btn sm ghost" data-act="unblock" data-v="${t}">Undo</button></span>`).join('')}</div></section>` : ''}`;
}
function vNotFor() {
  const L = (S.notFor || []).filter((n) => ITEM[n.id]);
  if (!L.length) return '';
  return `<section class="panel"><h3>Things you said are not for you</h3><p class="note">Each one lowers those tags for that format only. Undo any of them.</p><div class="grid">${L.map((n) => `<div class="card"><div class="row between">${chipT(ITEM[n.id].type)}<span class="note">${n.date || ''}</span></div><b>${esc(ITEM[n.id].title)}</b><div class="row">${n.tags.map((t) => `<span class="tag">${tn(t)}</span>`).join('')}</div><div class="row"><button class="btn sm ghost" data-act="nfmremove" data-v="${n.id}">Undo</button></div></div>`).join('')}</div></section>`;
}
const vProfile = () => vProfile0() + vNotFor();

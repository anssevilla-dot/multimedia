/* Discovery pages: Genres, Generate, Seasonal, If you like… and what to watch next. */
const BR_GROUPS = [
  ['genre', 'Genres'],
  ['mood', 'Moods'],
  ['theme', 'Themes'],
  ['setting', 'Settings'],
  ['style', 'Styles'],
  ['adapt', 'Adaptations'],
];
const brItems = (grpKey, cat) =>
  grpKey === 'adapt'
    ? CATALOG.filter((c) => SAME.some((g) => g.length > 1 && g.includes(c.id)))
    : CATALOG.filter((c) => c.tags.includes(cat));
function brCats(grpKey) {
  if (grpKey === 'adapt')
    return [['adapt', 'Adaptations and other versions', brItems('adapt').length]];
  const o = {};
  CATALOG.forEach((c) =>
    c.tags.filter((t) => t.indexOf(grpKey + ':') === 0).forEach((t) => (o[t] = (o[t] || 0) + 1)),
  );
  return Object.entries(o)
    .sort((a, b) => b[1] - a[1] || tn(a[0]).localeCompare(tn(b[0])))
    .map(([t, n]) => [t, tn(t), n]);
}
function vBrowse() {
  const b = ui.br,
    cats = brCats(b.grp);
  if (!cats.some((c) => c[0] === b.cat)) b.cat = cats[0][0];
  const cur = cats.find((c) => c[0] === b.cat),
    all = brItems(b.grp, b.cat),
    rx = RX();
  const sorted = (a) =>
    a
      .slice()
      .sort(
        b.sort === 'new'
          ? (x, y) => y.year - x.year
          : b.sort === 'az'
            ? (x, y) => x.title.localeCompare(y.title)
            : (x, y) =>
                (rx[y.id] ? rx[y.id].score : -99) - (rx[x.id] ? rx[x.id].score : -99) ||
                y.year - x.year,
      );
  const types = TK.filter((t) => all.some((c) => c.type === t));
  if (b.fmt !== 'all' && !types.includes(b.fmt)) b.fmt = 'all';
  const rails = types
    .filter((t) => b.fmt === 'all' || b.fmt === t)
    .map((t) =>
      railSec(
        'br-' + t + '-' + b.cat,
        TYPES[t].l +
          ' <span class="muted" style="font-size:14px">(' +
          all.filter((c) => c.type === t).length +
          ')</span>',
        '',
        sorted(all.filter((c) => c.type === t)).map((c) =>
          poster(
            c,
            rx[c.id] && b.sort === 'taste'
              ? 'Matches ' +
                  esc(
                    rx[c.id].top
                      .slice(0, 2)
                      .map((t) => tn(t.t))
                      .join(', '),
                  )
              : c.year + '',
          ),
        ),
      ),
    );
  return `<section class="panel"><h2>Browse by category</h2><p class="muted">Pick a kind of story or mood and see everything in the sample catalog that fits, across books, films, TV, music and podcasts. Categories are my demo tags, not a service's.</p>
 <div class="row">${BR_GROUPS.map(([k, l]) => `<button class="chip" aria-pressed="${b.grp === k}" data-act="brgrp" data-v="${k}">${l}</button>`).join('')}</div>
 <div class="row">${cats.map(([k, l, n]) => `<button class="chip" aria-pressed="${b.cat === k}" data-act="brcat" data-v="${k}">${esc(l)} <span class="muted">${n}</span></button>`).join('')}</div></section>
 <section class="panel"><div class="row between"><h2>${esc(cur[1])} <span class="muted" style="font-size:15px">${all.length} ${all.length === 1 ? 'title' : 'titles'}</span></h2><label class="inline">Sort <select id="br-sort"><option value="taste" ${b.sort === 'taste' ? 'selected' : ''}>Best match to my taste</option><option value="new" ${b.sort === 'new' ? 'selected' : ''}>Newest first</option><option value="az" ${b.sort === 'az' ? 'selected' : ''}>A to Z</option></select></label></div>
 <div class="row"><button class="chip" aria-pressed="${b.fmt === 'all'}" data-act="brfmt" data-v="all">All formats</button>${types.map((t) => `<button class="chip" aria-pressed="${b.fmt === t}" data-act="brfmt" data-v="${t}">${dot(t)}${TYPES[t].l}</button>`).join('')}</div></section>
 ${rails.join('') || '<p class="muted">Nothing in this category yet.</p>'}`;
}
function genPool() {
  const g = ui.gen;
  return CATALOG.filter(
    (c) =>
      (!g.fmts.length || g.fmts.includes(c.type)) &&
      (!g.genres.length || c.tags.some((t) => g.genres.includes(t))) &&
      !S.dismissed.includes(c.id) &&
      (!g.skip || !rec(c.id)),
  );
}
function genRun() {
  const g = ui.gen;
  let pool = genPool();
  g.n = pool.length;
  g.none = !pool.length;
  if (!pool.length) {
    g.res = null;
    return;
  }
  let fresh = pool.filter((c) => !g.seen.includes(c.id));
  if (!fresh.length) {
    g.seen = [];
    fresh = pool;
  }
  const rx = RX();
  let pick;
  if (g.mode === 'taste') {
    const w = fresh.map((c) => Math.max(0.2, (rx[c.id] ? rx[c.id].score : 0) + 1)),
      tot = w.reduce((a, b) => a + b, 0);
    let r = Math.random() * tot,
      i = 0;
    for (; i < w.length - 1 && r > w[i]; i++) r -= w[i];
    pick = fresh[i];
  } else pick = fresh[Math.floor(Math.random() * fresh.length)];
  g.res = pick.id;
  g.seen.push(pick.id);
  const x = rx[pick.id];
  g.why =
    g.mode === 'taste' && x
      ? 'Matches your taste: ' +
        x.top
          .slice(0, 3)
          .map((t) => tn(t.t))
          .join(', ') +
        ' (' +
        CONF[x.conf][1].toLowerCase() +
        ').'
      : g.mode === 'taste'
        ? 'Your profile has too little to score this one, so it is a plain pick from the matches.'
        : 'Picked at random from the matches.';
}
function vGen() {
  const g = ui.gen,
    genres = Object.entries(
      CATALOG.flatMap((c) => c.tags.filter((t) => grp(t) === 'genre')).reduce(
        (o, t) => ((o[t] = (o[t] || 0) + 1), o),
        {},
      ),
    ).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
  const c = g.res && ITEM[g.res],
    r = c && rec(c.id),
    sv = c && isSaved(c.id);
  const result = c
    ? `<section class="panel" aria-live="polite"><div class="note">${g.n} ${g.n === 1 ? 'title matches' : 'titles match'} your choices</div><div class="frow">${coverEl(c, { open: 1, style: 'width:130px;flex:none' })}<div style="display:grid;gap:8px;min-width:0"><h2><button class="linkbtn" data-act="open" data-v="${c.id}">${esc(c.title)}</button></h2><div class="muted">${TYPES[c.type].s} · ${creatorLinks(c.by)} · ${c.year}</div><div class="row">${c.tags
        .filter((t) => grp(t) === 'genre')
        .map((t) => `<span class="tag">${tn(t)}</span>`)
        .join(
          '',
        )}</div><div class="note">${esc(g.why)} Tags are my demo labels.</div>${bridgeHtml(c)}
  <div class="row">${r ? `<span class="badge">In your library: ${STATUS[c.type][r.status]}</span>` : `<button class="btn sm" data-act="logthis" data-v="${c.id}">Log it</button>`}<button class="btn sm ${sv ? '' : 'ghost'}" data-act="pick" data-v="${c.id}">${sv ? 'Saved ✓' : 'Save to list'}</button><a class="btn sm ghost" style="text-decoration:none" target="_blank" rel="noopener" href="https://www.google.com/search?q=${encodeURIComponent(c.title + ' ' + c.by + ' ' + TYPES[c.type].s)}">Find it</a>${c.type === 'music' ? musicLinks(c.title + ' ' + c.by) : ''}</div>
  <div class="row"><button class="btn" data-act="gendo">Not this one, generate another</button></div></div></div></section>`
    : g.none
      ? `<section class="panel"><p><b>Nothing matches those choices.</b></p><p class="muted">${g.skip ? 'Try turning off “Skip things I have already logged”, picking more genres or formats, or choosing Any.' : 'Try more genres or formats, or choose Any. Genres are only tagged on some formats in this small catalog.'}</p></section>`
      : '';
  return `<section class="panel"><h2>Generate something</h2><p class="muted">Bored and not sure what to pick? Choose what you are in the mood for, or leave everything on Any, and press Generate. It picks from the sample catalog only.</p>
 <div style="display:grid;gap:12px"><div><div class="note">Media</div><div class="row"><button class="chip" aria-pressed="${!g.fmts.length}" data-act="genfmt" data-v="any">Any media</button>${TK.map((t) => `<button class="chip" aria-pressed="${g.fmts.includes(t)}" data-act="genfmt" data-v="${t}">${dot(t)}${TYPES[t].l}</button>`).join('')}</div></div>
 <div><div class="note">Genre (pick one or several)</div><div class="row"><button class="chip" aria-pressed="${!g.genres.length}" data-act="gengenre" data-v="any">Any genre</button>${genres.map(([t]) => `<button class="chip" aria-pressed="${g.genres.includes(t)}" data-act="gengenre" data-v="${t}">${tn(t)}</button>`).join('')}</div></div>
 <div class="row"><button class="chip" aria-pressed="${g.mode === 'taste'}" data-act="genmode" data-v="taste">Lean toward my taste</button><button class="chip" aria-pressed="${g.mode === 'random'}" data-act="genmode" data-v="random">Totally random</button><label class="inline"><input type="checkbox" id="gen-skip" ${g.skip ? 'checked' : ''}> Skip things I have already logged</label></div>
 <div class="row"><button class="btn" data-act="gendo">${c ? 'Generate again' : 'Generate'}</button><span class="note">${genPool().length} ${genPool().length === 1 ? 'title' : 'titles'} match right now</span></div></div></section>${result}${vSongMood()}`;
}
function vSeason() {
  const sn = seasonNow(),
    cur = VIBES.find((v) => v.id === ui.vibe) || VIBES.find((v) => v.season === sn) || VIBES[0];
  const rx = {};
  recs().forEach((x) => (rx[x.c.id] = x));
  const rows = cur.items
    .filter(([id]) => !S.dismissed.includes(id))
    .map(([id, why]) => ({ c: ITEM[id], why, x: rx[id], r: rec(id) }));
  rows.sort((a, b) => !!a.r - !!b.r || (b.x ? b.x.score : -1) - (a.x ? a.x.score : -1));
  const card = (o) => {
    const names = o.x && o.x.top ? o.x.top.slice(0, 3).map((t) => tn(t.t)) : [];
    return matchCard(
      o.c,
      null,
      `<b>Why it fits ${cur.season.toLowerCase()} ${cur.label.toLowerCase()}:</b> ${esc(o.why)}.`,
      o.x
        ? `<p class="note">Also matches your taste: ${esc(names.join(', '))} (${CONF[o.x.conf][1].toLowerCase()}).</p>`
        : o.r
          ? ''
          : `<p class="note">No profile match yet; this pick is based on the vibe only.</p>`,
    );
  };
  return `<section class="panel"><div><h2>Seasonal picks</h2><p class="muted">Pick a season and a mood. The picks come from the sample catalog and are ordered by how well they match your taste. Season labels are my own demo choices (northern hemisphere), not data from any service. Today, that suggests <b>${sn}</b>.</p></div>
 <div class="row">${VIBES.map((v) => `<button class="chip" aria-pressed="${v.id === cur.id}" data-act="vibe" data-v="${v.id}">${v.season} · ${v.label}${v.season === sn ? ' (now)' : ''}</button>`).join('')}</div>
 <p>${esc(cur.blurb)}</p>
 <div class="grid">${rows.map(card).join('')}</div></section>`;
}
function simil(a, b) {
  const base = (t) =>
    grp(t) === 'mood'
      ? 0.5
      : grp(t) === 'genre'
        ? isMG(t)
          ? 0.8
          : 0.7
        : grp(t) === 'style'
          ? 0.8
          : 1;
  const W = (t) => (grp(t) === 'mood' && a.type !== b.type ? 0.25 : base(t));
  const na = a.tags.reduce((x, t) => x + base(t) ** 2, 0),
    nb = b.tags.reduce((x, t) => x + base(t) ** 2, 0);
  const sh = a.tags.filter((t) => b.tags.includes(t));
  return {
    score: sh.reduce((x, t) => x + W(t) ** 2, 0) / Math.sqrt(na * nb),
    shared: sh,
    nonMood: sh.filter((t) => grp(t) !== 'mood'),
  };
}
function vPairs() {
  const rated = S.records.filter((r) => r.rating != null).sort((a, b) => b.rating - a.rating);
  const from = ITEM[ui.pairFrom || (rated[0] ? rated[0].itemId : 'f3')];
  const mine = rec(from.id);
  const list = CATALOG.filter((c) => c.id !== from.id)
    .map((c) => Object.assign({ c }, simil(from, c)))
    .filter((x) => x.nonMood.length >= 1 && x.score >= 0.18)
    .filter(
      (x) =>
        (ui.pairType === 'all' || x.c.type === ui.pairType) &&
        (!ui.pairCross || x.c.type !== from.type),
    )
    .sort((a, b) => b.score - a.score)
    .slice(0, 10);
  const strength = (n) =>
    n >= 3
      ? ['pattern', 'Strong link · 3+ shared tags']
      : n === 2
        ? ['pattern', 'Moderate link · 2 shared tags']
        : ['early', 'Weak link · 1 shared tag'];
  const row = (x) => {
    const c = x.c,
      [cl, tx] = strength(x.nonMood.length),
      r = rec(c.id),
      saved = isSaved(c.id);
    return `<div class="card"><div class="row between">${chipT(c.type)}<span class="pill p-${cl}">${tx}</span></div>
  <p>If you like <button class="linkbtn" data-act="open" data-v="${from.id}"><b>${esc(from.title)}</b></button> <span class="muted">(${TYPES[from.type].s.toLowerCase()})</span>, try <button class="linkbtn" data-act="open" data-v="${c.id}"><b>${esc(c.title)}</b></button> <span class="muted">(${TYPES[c.type].s.toLowerCase()}${c.type !== from.type ? ', a different format' : ''})</span>.</p>
  <div class="note">${creatorLinks(c.by)} · ${c.year}</div>
  <div class="row"><span class="note">Shared:</span>${x.shared.map((t) => `<span class="tag">${tn(t)}</span>`).join('')}</div>
  ${x.shared.some((t) => grp(t) === 'mood') && c.type !== from.type ? '<div class="note">Mood overlap counts for less across formats.</div>' : ''}
  <div class="row">${r ? `<span class="badge">In your library: ${STATUS[c.type][r.status]}</span>` : `<button class="btn sm ghost" data-act="logthis" data-v="${c.id}">Log it</button>`}<button class="btn sm" data-act="pick" data-v="${c.id}">${saved ? 'Saved ✓' : 'Save to list'}</button><button class="btn sm ghost" data-act="pairpick" data-v="${c.id}">Start from this</button></div></div>`;
  };
  return `<section class="panel"><div><h2>If you like…</h2><p class="muted">Pick any title and see what is closest to it, across all formats. These links come from shared tags in the sample catalog, not from what other people liked.</p></div>
 <label>If you like<select id="pairfrom">${TK.map(
   (t) =>
     `<optgroup label="${TYPES[t].l}">${CATALOG.filter((c) => c.type === t)
       .map(
         (c) =>
           `<option value="${c.id}" ${c.id === from.id ? 'selected' : ''}>${esc(c.title)}</option>`,
       )
       .join('')}</optgroup>`,
 ).join('')}</select></label>
 ${
   rated.length
     ? `<div class="row"><span class="note">Your top rated:</span>${rated
         .slice(0, 5)
         .map(
           (r) =>
             `<button class="chip" aria-pressed="${r.itemId === from.id}" data-act="pairpick" data-v="${r.itemId}">${esc(ITEM[r.itemId].title)}</button>`,
         )
         .join('')}</div>`
     : ''
 }
 ${mine && mine.rating != null ? `<p class="note">You rated <button class="linkbtn" data-act="open" data-v="${from.id}">${esc(from.title)}</button> ★${mine.rating}.</p>` : ''}
 ${typeChips(ui.pairType, 'pairtype')}
 <label class="inline"><input type="checkbox" id="pairCross" ${ui.pairCross ? 'checked' : ''}> Only other formats (for example, a show that leads to a book)</label>
 ${list.length ? `<div class="grid">${list.map(row).join('')}</div>` : '<p class="muted">Nothing shares enough with this title under those filters.</p>'}</section>`;
}
function nextPicks(id) {
  const from = ITEM[id];
  if (!from) return [];
  const rx = RX(),
    used = new Set(),
    out = [];
  const add = (c, kind, why) => {
    if (!c || c.id === id || used.has(c.id) || rec(c.id) || S.dismissed.includes(c.id)) return;
    used.add(c.id);
    out.push({ c, kind, why });
  };
  const ser = SERIES.find((g) => g.ids.includes(id));
  if (ser) {
    const i = ser.ids.indexOf(id);
    add(ITEM[ser.ids[i + 1]], 'story', 'Next in ' + ser.n + '.');
  }
  SAME.filter((g) => g.includes(id)).forEach((g) =>
    g.forEach((o) => add(ITEM[o], 'story', 'Another version of the same story.')),
  );
  CATALOG.filter((c) => c.type !== from.type && bridges(c, id).length)
    .map((c) => ({ c, n: bridges(c, id)[0].sh.length, s: rx[c.id] ? rx[c.id].score : 0 }))
    .sort((a, b) => b.n - a.n || b.s - a.s)
    .slice(0, 3)
    .forEach((x) => add(x.c, 'cross', 'Crosses formats.'));
  CATALOG.filter((c) => c.type === from.type && bridges(c, id).length)
    .map((c) => ({ c, n: bridges(c, id)[0].sh.length, s: rx[c.id] ? rx[c.id].score : 0 }))
    .sort((a, b) => b.n - a.n || b.s - a.s)
    .slice(0, 2)
    .forEach((x) => add(x.c, 'same', 'Same format.'));
  return out.slice(0, 3);
}
function vNext() {
  const id = ui.next,
    from = ITEM[id];
  if (!from) {
    ui.next = null;
    return '';
  }
  const L = nextPicks(id);
  if (!L.length) {
    ui.next = null;
    return '';
  }
  return `<div class="sheet-bg" data-act="cancel"></div><div class="sheet" style="max-height:88vh" role="dialog" aria-label="What next after ${esc(from.title)}"><div class="row between"><h3>What next after ${esc(from.title)}?</h3><button class="btn sm ghost" data-act="cancel">Close</button></div>
 <p class="muted">Up to three picks tied to what you just finished. Tags are this prototype’s own labels.</p>
 <div style="display:grid;gap:10px">${L.map((p) => {
   const c = p.c,
     sv = isSaved(c.id);
   return `<div class="card"><div class="row between">${chipT(c.type)}<span class="note">${p.kind === 'story' ? 'Continue the story' : p.kind === 'cross' ? 'Try another format' : 'More of the same'}</span></div>
  <h3><button class="linkbtn" data-act="open" data-v="${c.id}">${esc(c.title)}</button></h3><div class="muted">${esc(c.by)} · ${c.year}</div>
  ${p.kind === 'story' ? `<p>${esc(p.why)}</p>` : ''}${bridgeHtml(c, id)}
  <div class="row"><button class="btn sm" data-act="pick" data-v="${c.id}">${sv ? 'Saved ✓' : 'Save to list'}</button><button class="btn sm ghost" data-act="logthis" data-v="${c.id}">Log it</button><button class="btn sm ghost" data-act="dismiss" data-v="${c.id}">Not for me</button></div></div>`;
 }).join('')}</div></div>`;
}

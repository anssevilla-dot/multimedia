/* My profile: top picks, history, favorites and links. */
const LINKS = [
  ['instagram', 'Instagram'],
  ['spotify', 'Spotify'],
  ['letterboxd', 'Letterboxd'],
  ['goodreads', 'Goodreads'],
  ['other', 'Website'],
];
const PTABS = [
  ['overview', 'Overview'],
  ['history', 'Timeline'],
  ['film', 'Films'],
  ['tv', 'TV'],
  ['music', 'Music'],
  ['pod', 'Podcasts'],
  ['book', 'Books'],
  ['reviews', 'My reviews'],
  ['lists', 'Lists'],
  ['friends', 'Friends'],
];
function autoTop(tab) {
  return S.records
    .filter(
      (r) =>
        r.rating != null && ITEM[r.itemId] && (tab === 'overview' || ITEM[r.itemId].type === tab),
    )
    .sort((a, b) => b.rating - a.rating || (b.date || '').localeCompare(a.date || ''))
    .map((r) => r.itemId)
    .slice(0, 5);
}
function topFour(tab) {
  const f = (S.profile.favs[tab] || []).filter((id) => ITEM[id] && rec(id));
  if (!f.length) return { ids: autoTop(tab), auto: true };
  const fill = autoTop(tab)
    .concat(
      S.records
        .filter((r) => ITEM[r.itemId] && (tab === 'overview' || ITEM[r.itemId].type === tab))
        .map((r) => r.itemId),
    )
    .filter((id) => !f.includes(id));
  return { ids: [...new Set(f.concat(fill))].slice(0, 5), auto: false };
}
const consN = (r) =>
  ITEM[r.itemId].type === 'music' ? Number((r.detail && r.detail.plays) || 0) : passes(r);
const consTxt = (r) => {
  const n = consN(r);
  return ITEM[r.itemId].type === 'music'
    ? n + (n === 1 ? ' play' : ' plays')
    : n + (n === 1 ? ' time' : ' times');
};
const pmode = () => ui.pmode || 'picks';
const byCons = (a, b) => consN(b) - consN(a) || (b.rating || 0) - (a.rating || 0);
const consOk = (r) => ITEM[r.itemId] && r.status !== 'planned' && consN(r) >= 1;
function autoCons(tab) {
  if (tab !== 'overview')
    return S.records
      .filter((r) => consOk(r) && ITEM[r.itemId].type === tab)
      .sort(byCons)
      .slice(0, 5)
      .map((r) => r.itemId);
  return TK.map(
    (t) => S.records.filter((r) => consOk(r) && ITEM[r.itemId].type === t).sort(byCons)[0],
  )
    .filter(Boolean)
    .map((r) => r.itemId);
}
const picksOnly = (tab) =>
  ((S.profile.favs || {})[tab] || []).filter((id) => ITEM[id] && rec(id)).slice(0, 5);
function favCard(id, mode) {
  const c = ITEM[id],
    r = rec(id);
  const cap =
    mode === 'consumed' && r
      ? consTxt(r) + (r.rating != null ? ' · ★ ' + r.rating : '')
      : r && r.rating != null
        ? '★ ' + r.rating
        : '';
  return `<div class="poster" style="flex:none">${coverEl(c, { open: 1 })}<div class="pwhy">${cap}</div></div>`;
}
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
function histMeta(r, by) {
  const it = ITEM[r.itemId],
    d = r.date || '';
  if (by === 'type') return { k: it.type, label: TYPES[it.type].l, ord: TK.indexOf(it.type) };
  if (!d) return { k: 'none', label: 'No date', ord: -1 };
  if (by === 'year') return { k: d.slice(0, 4), label: d.slice(0, 4), ord: Number(d.slice(0, 4)) };
  const y = d.slice(0, 4),
    m = Number(d.slice(5, 7));
  return { k: d.slice(0, 7), label: MONTHS[m - 1] + ' ' + y, ord: Number(y) * 12 + m };
}
function vHistory() {
  const h = ui.hist,
    by = h.by;
  const items = S.records
    .filter((r) => ITEM[r.itemId] && r.status !== 'planned')
    .sort((a, b) => (b.date || '').localeCompare(a.date || ''));
  const groups = {};
  items.forEach((r) => {
    const m = histMeta(r, by);
    (groups[m.k] = groups[m.k] || { k: m.k, label: m.label, ord: m.ord, rs: [] }).rs.push(r);
  });
  const L = Object.values(groups).sort((a, b) => (by === 'type' ? a.ord - b.ord : b.ord - a.ord));
  const line = (r) => {
    const it = ITEM[r.itemId];
    return `<button class="linkbtn" data-act="open" data-v="${it.id}" style="font-weight:600;text-align:left">${esc(it.title)}</button><div class="muted">${esc(it.by)}</div><div class="note">${STATUS[it.type][r.status]}${r.date ? ' · ' + fd(r.date) : ''}${r.rating != null ? ' · ★ ' + r.rating : ''}</div>`;
  };
  const grp = (g) => {
    const open = !!h.open[g.k],
      n = g.rs.length,
      top = g.rs[0],
      d = Math.min(n, 3) - 1;
    return `<div class="hgroup" style="display:grid;gap:8px"><div class="row between"><span class="big">${esc(g.label)}</span><button class="btn sm ghost" data-act="histopen" data-v="${g.k}" aria-expanded="${open}">${open ? 'Show less' : 'See all (' + n + ')'}</button></div>
  ${
    open
      ? `<div>${g.rs.map((r) => `<div class="hrow">${coverEl(ITEM[r.itemId], { mini: 1, open: 1 })}<div style="min-width:0">${line(r)}</div></div>`).join('')}</div>`
      : `<div class="stackwrap d${d}" data-act="histopen" data-v="${g.k}">${n > 1 ? '<div class="stk-g g1"></div>' : ''}${n > 2 ? '<div class="stk-g g2"></div>' : ''}<div class="stk-top">${coverEl(ITEM[top.itemId], { mini: 1, open: 1 })}<div style="min-width:0">${line(top)}${n > 1 ? `<div class="note">+ ${n - 1} more</div>` : ''}</div></div></div>`
  }</div>`;
  };
  return `<p class="note">Everything in your library that has a status other than planned, grouped by when you logged it or by media type. Newest sits on top of each stack. Sample entries come with sample dates.</p>
 <div class="row">${[
   ['year', 'Year'],
   ['month', 'Month'],
   ['type', 'Media type'],
 ]
   .map(
     ([k, l]) =>
       `<button class="chip" aria-pressed="${by === k}" data-act="histby" data-v="${k}">${l}</button>`,
   )
   .join('')}</div>
 ${L.length ? `<div style="display:grid;gap:18px">${L.map(grp).join('')}</div>` : '<p class="muted">Nothing logged yet. Use + Add to log something.</p>'}`;
}
function vReviews() {
  const f = (ui.rvf = ui.rvf || { fmt: 'all', only: 'all' }),
    v = revVis();
  const o = (k, t, d) =>
    `<label class="inline"><input type="radio" name="rvp" value="${k}" data-act="rvpriv" ${v.rp === k ? 'checked' : ''}> <span><b>${t}</b> <span class="note">${d}</span></span></label>`;
  const L = myReviewed(f.fmt, f.only);
  return `<div style="display:grid;gap:10px"><h3>Who can see your reviews</h3>${o('private', 'Only me', '')}${o('friends', 'Friends only', '')}${o('public', 'Public', 'Like Goodreads reviews.')}
 <p class="note">${v.locked ? 'Your account is private, so your reviews stay private no matter what is chosen here. Change that under Settings, Account.' : 'Reviews are shown to: <b>' + v.txt + '</b>.'} Saved in this browser only. Nobody else can see anything yet because accounts, friends and public pages are not built.</p></div>
 <div class="row"><button class="chip" aria-pressed="${f.fmt === 'all'}" data-act="rvfmt" data-v="all">All formats</button>${TK.map((t) => `<button class="chip" aria-pressed="${f.fmt === t}" data-act="rvfmt" data-v="${t}">${dot(t)}${TYPES[t].l}</button>`).join('')}</div>
 <div class="row">${[
   ['all', 'Rated and reviewed'],
   ['rev', 'Reviewed only'],
   ['rate', 'Rated only'],
 ]
   .map(
     ([k, l]) =>
       `<button class="chip" aria-pressed="${f.only === k}" data-act="rvonly" data-v="${k}">${l}</button>`,
   )
   .join('')}</div>
 ${
   L.length
     ? `<div class="feed-list">${L.map((r) => {
         const c = ITEM[r.itemId];
         return `<div class="card"><div class="frow">${coverEl(c, { open: 1, mini: 1 })}<div style="display:grid;gap:4px;min-width:0"><h3><button class="linkbtn" data-act="open" data-v="${c.id}">${esc(c.title)}</button></h3><div class="muted">${esc(c.by)} · ${TYPES[c.type].s}${r.date ? ' · ' + esc(fd(r.date)) : ''}</div>${r.rating != null ? `<div style="font-size:18px"><span style="color:var(--star)">★</span> <b>${r.rating}</b> <span class="muted" style="font-size:13px">/ 5</span></div>` : '<div class="note">Not rated</div>'}${hasRev(r) ? `<div>“${esc(r.note)}”</div>` : ''}${vlBtn(r)}<div class="row"><button class="btn sm ghost" data-act="edit" data-v="${c.id}">Edit</button></div></div></div></div>`;
       }).join('')}</div>`
     : '<p class="muted">Nothing here yet. Rate a title, or write a review when you log it, and it shows up here.</p>'
 }
 <p class="note">Ratings and written reviews on whole titles. Notes on single songs or episodes are not included yet.</p>`;
}
function vMe() {
  const P = S.profile,
    tab = ui.ptab;
  const links = LINKS.filter(([k]) => P.links[k])
    .map(
      ([k, l]) =>
        `<a class="chip" style="text-decoration:none" target="_blank" rel="noopener noreferrer nofollow" href="${esc(P.links[k])}">${l} ↗</a>`,
    )
    .join('');
  const head = ui.editProf
    ? `<div class="form"><label>Display name<input id="pf-name" maxlength="40" value="${esc(P.name)}"></label><label class="full">Bio<textarea id="pf-bio" maxlength="300">${esc(P.bio)}</textarea></label>${LINKS.map(([k, l]) => `<label>${l} link<input id="pf-${k}" value="${esc(P.links[k] || '')}" placeholder="https://"></label>`).join('')}</div><div class="row"><button class="btn sm" data-act="saveprof">Save profile</button><button class="btn sm ghost" data-act="editprof">Cancel</button></div><p class="note">Links must be web addresses (https). Anything else is dropped.</p>`
    : `<div class="row between"><div><h2>${esc(P.name || 'Your name')}</h2>${P.bio ? `<p class="muted">${esc(P.bio)}</p>` : '<p class="muted">Add a short bio.</p>'}</div><button class="btn sm ghost" data-act="editprof">Edit profile</button></div>${links ? `<div class="row">${links}</div>` : '<p class="note">No links yet. Add Instagram, Spotify, Letterboxd or Goodreads so people can find you.</p>'}`;
  const counts = TK.map((t) => ({
    t,
    n: S.records.filter((r) => r.status === 'done' && ITEM[r.itemId].type === t).length,
  }));
  let body;
  const pm = pmode(),
    MODES = [
      ['picks', 'My picks'],
      ['consumed', 'Most consumed'],
      ['rated', 'Top rated'],
    ];
  const modeRow = `<div class="row" role="group" aria-label="Rank my favorites by">${MODES.map(([k, l]) => `<button class="chip" aria-pressed="${pm === k}" data-act="pmode" data-v="${k}">${l}</button>`).join('')}</div>`;
  const lab = (base) =>
    pm === 'picks'
      ? 'My top five' + base
      : pm === 'rated'
        ? 'Top rated' + base
        : 'Most consumed' + base;
  const topBlock = (key, base) => {
    const ids = pm === 'rated' ? autoTop(key) : pm === 'consumed' ? autoCons(key) : picksOnly(key);
    const empty =
      pm === 'picks'
        ? `<p class="muted">No picks yet. Tap Choose to pick your favorites.</p>${autoTop(key).length ? `<div class="row"><button class="btn sm" data-act="picksseed" data-v="${key}">Start from my top rated</button></div>` : ''}`
        : pm === 'consumed'
          ? '<p class="muted">Nothing counted yet. Most consumed uses times finished (books, films, TV, podcasts) and plays (albums) that you logged or imported.</p>'
          : '<p class="muted">Rate a few titles and your top five fills in here.</p>';
    const note =
      pm === 'rated'
        ? 'Ranked by your star ratings.'
        : pm === 'consumed'
          ? key === 'overview'
            ? 'The most consumed title in each format, because times finished and plays are different things.'
            : 'Ranked by times finished, or plays for albums, that you logged or imported.'
          : 'Chosen by you. A pick can be something you rated low or watched once.';
    return `<div style="display:grid;gap:8px">${modeRow}<div class="row between"><h3>${lab(base)}</h3>${pm === 'picks' ? `<button class="btn sm ghost" data-act="editfavs">${ui.editFavs ? 'Done' : 'Choose'}</button>` : ''}</div>${ui.editFavs && pm === 'picks' ? favEditor(key) : ''}${ids.length ? `<div class="row" style="flex-wrap:nowrap;gap:10px;overflow-x:auto">${ids.map((id) => favCard(id, pm)).join('')}</div>` : empty}<p class="note">${note}</p></div>`;
  };
  if (tab === 'history') {
    body = vHistory();
  } else if (tab === 'overview') {
    const recent = S.records
      .filter((r) => r.rating != null)
      .sort((a, b) => (b.date || '').localeCompare(a.date || ''))
      .slice(0, 6);
    const W = {
      summary: () => {
        const dn = S.records.filter((r) => r.status === 'done' && ITEM[r.itemId]),
          yr = dn.filter((r) => (r.date || '').startsWith('2026')),
          rt = S.records.filter((r) => r.rating != null && ITEM[r.itemId]),
          av = rt.length
            ? Math.round((rt.reduce((a, r) => a + r.rating, 0) / rt.length) * 100) / 100
            : null,
          mn = dn.filter((r) => (r.date || '').startsWith(today().slice(0, 7))).length,
          gl = S.monthGoal || 10;
        return `<div style="display:grid;gap:8px"><h3>Summary</h3><div class="tiles"><div class="tile"><div class="num">${yr.length}</div><div class="muted">finished in 2026</div></div><div class="tile"><div class="num">${av != null ? '★ ' + av : '—'}</div><div class="muted">average rating${rt.length ? ' (' + rt.length + ' rated)' : ''}</div></div><div class="tile"><div class="num">${mn}/${gl}</div><div class="muted">this month’s goal</div></div></div><p class="note">Counts only what you logged or imported. Change the monthly goal in Recap.</p></div>`;
      },
      creators: () => {
        const by = {};
        S.records
          .filter((r) => r.status === 'done' && ITEM[r.itemId])
          .forEach((r) => {
            const c = ITEM[r.itemId];
            if (!c.by || c.by === 'Unknown') return;
            const o = by[c.type] || (by[c.type] = {});
            o[c.by] = (o[c.by] || 0) + 1;
          });
        const LB = {
          book: 'Authors',
          film: 'Directors',
          tv: 'Creators',
          music: 'Artists',
          pod: 'Hosts',
        };
        const rows = TK.map((t) => {
          const e = Object.entries(by[t] || {})
            .filter((x) => x[1] >= 2)
            .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
            .slice(0, 3);
          return e.length
            ? `<div class="row"><span class="note" style="min-width:84px">${dot(t)}${LB[t]}</span>${e.map(([n, k]) => `<button class="chip" data-act="creator" data-v="${esc(n)}">${esc(n)} · ${k}</button>`).join('')}</div>`
            : '';
        }).join('');
        return `<div style="display:grid;gap:8px"><h3>Most-finished creators</h3>${rows || '<p class="muted">Finish two or more titles by the same person and they show up here.</p>'}<p class="note">Counts finished titles by exact name, like a most-streamed artists list.</p></div>`;
      },
      lyrics: () => vLyrics(),
      top: () => topBlock('overview', ''),
      tiles: () =>
        `<div class="tiles">${counts.map((c) => `<button class="tile ${c.t}" data-act="ovlist" data-v="${c.t}" aria-label="${TYPES[c.t].l} finished: ${c.n}. See the list"><div class="num">${c.n}</div><div class="muted">${TYPES[c.t].l} finished ›</div></button>`).join('')}</div>`,
      recent: () =>
        `<div style="display:grid;gap:8px"><h3>Recently rated</h3>${recent.length ? recent.map((r) => `<div class="row between"><span>${dot(ITEM[r.itemId].type)}<button class="linkbtn" data-act="open" data-v="${r.itemId}">${esc(ITEM[r.itemId].title)}</button></span><span>★ ${r.rating}</span></div>`).join('') : '<p class="muted">Nothing rated yet.</p>'}</div>`,
    };
    body = ui.ovList
      ? vOwnList()
      : vPwCustom() +
        pwOrder()
          .filter((k) => !S.pw.hidden.includes(k))
          .map((k) => W[k]())
          .join('');
  } else if (TK.includes(tab)) {
    const rated = S.records
      .filter((r) => r.rating != null && ITEM[r.itemId].type === tab)
      .sort((a, b) => b.rating - a.rating);
    const rb = tab === 'music' ? 'albums' : TYPES[tab].l.toLowerCase(),
      cons = S.records.filter((r) => consOk(r) && ITEM[r.itemId].type === tab).sort(byCons);
    body =
      topBlock(tab, ' ' + rb) +
      (tab === 'music' ? songsBlock() : '') +
      (pm === 'consumed'
        ? `<div style="display:grid;gap:8px"><h3>Most consumed ${rb}</h3>${
            cons.length
              ? cons
                  .slice(0, 10)
                  .map(
                    (r, i) =>
                      `<div class="row between"><span class="muted">${i + 1}.</span><span style="flex:1"><button class="linkbtn" data-act="open" data-v="${r.itemId}">${esc(ITEM[r.itemId].title)}</button> <span class="muted">${esc(ITEM[r.itemId].by)}</span></span><span>${consTxt(r)}</span></div>`,
                  )
                  .join('')
              : `<p class="muted">No counts logged for ${rb} yet.</p>`
          }</div>`
        : `<div style="display:grid;gap:8px"><h3>Top rated ${rb}</h3>${
            rated.length
              ? rated
                  .slice(0, 10)
                  .map(
                    (r, i) =>
                      `<div class="row between"><span class="muted">${i + 1}.</span><span style="flex:1"><button class="linkbtn" data-act="open" data-v="${r.itemId}">${esc(ITEM[r.itemId].title)}</button> <span class="muted">${esc(ITEM[r.itemId].by)}</span></span><span>★ ${r.rating}</span></div>`,
                  )
                  .join('')
              : `<p class="muted">No rated ${rb} yet.</p>`
          }</div>`);
  } else if (tab === 'reviews') {
    body = vReviews();
  } else if (tab === 'lists') {
    const ls = allLists();
    body =
      `<div class="row between"><h3>My lists</h3><div class="row"><button class="btn sm" data-act="newlistsheet">New list</button><button class="btn sm ghost" data-act="tab" data-v="saved">Manage</button></div></div>` +
      (ls.some((l) => l.items.length)
        ? ls
            .filter((l) => l.items.length)
            .map(
              (l) =>
                `<div style="display:grid;gap:6px"><h3>${esc(l.name)} <span class="muted">· ${l.items.length}</span></h3><div class="rail" data-rail="pl-${l.id}">${l.items
                  .map((id) => ITEM[id])
                  .filter(Boolean)
                  .map((c) => `<div class="poster">${coverEl(c, { open: 1 })}</div>`)
                  .join('')}</div></div>`,
            )
            .join('')
        : '<p class="muted">No lists yet. Make one like “Movies for when I’m bored” or “Songs for when I’m sad”.</p>');
  } else {
    body = `<p class="note">Sample friends (invented). A real friends view, like stats.fm’s, needs accounts, consent and a connected listening history for each person.</p><div class="feed-list">${Object.keys(
      FRIENDS,
    )
      .map((f) => {
        const act = FEED.filter((x) => x[0] === f).slice(0, 2);
        return `<div class="card"><div class="row">${fLink(f)}<span class="badge sample">sample</span></div><div class="note">Favorites this year</div>${FRIEND_TOP[f].map((id) => `<div>${dot(ITEM[id].type)}<button class="linkbtn" data-act="open" data-v="${id}">${esc(ITEM[id].title)}</button></div>`).join('')}<div class="note">Recently</div>${act.map(([_f, id, a, rt]) => `<div class="muted">${FV[a][ITEM[id].type]} <button class="linkbtn" data-act="open" data-v="${id}">${esc(ITEM[id].title)}</button>${rt != null ? ' · ★' + rt : ''}</div>`).join('')}</div>`;
      })
      .join('')}</div>`;
  }
  return `<section class="panel">${head}<div class="row"><button class="btn" data-act="add">+ Add something to my library</button></div><p class="note">Your profile is saved on this device only. There is no public profile address yet; sharing it with other people would need accounts and a server.</p></section>
 <section class="panel"><nav role="tablist" style="margin-top:0">${PTABS.map(([k, l]) => `<button role="tab" aria-selected="${tab === k}" data-act="ptab" data-v="${k}">${l}</button>`).join('')}</nav>${body}</section>`;
}
function favEditor(tab) {
  const pool = S.records
    .filter((r) => ITEM[r.itemId] && (tab === 'overview' || ITEM[r.itemId].type === tab))
    .map((r) => ITEM[r.itemId]);
  return `<div class="row" id="favsel">${[0, 1, 2, 3, 4].map((i) => `<select id="fav-${i}" aria-label="Top five slot ${i + 1}"><option value="">Slot ${i + 1}: empty</option>${pool.map((c) => `<option value="${c.id}" ${(S.profile.favs[tab] || [])[i] === c.id ? 'selected' : ''}>${esc(c.title)}</option>`).join('')}</select>`).join('')}</div>`;
}

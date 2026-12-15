/* Home page rails and section organizer. */
function recCard(x) {
  const c = x.c,
    [cl, cf] = CONF[x.conf],
    names = x.top.map((t) => tn(t.t));
  const evText = x.evs
    .map(
      (e) =>
        `“${esc(ITEM[e.itemId].title)}” (${TYPES[ITEM[e.itemId].type].s.toLowerCase()}${e.rating != null ? ', ★' + e.rating : ''})`,
    )
    .join(', ');
  const why = x.evs.length
    ? `Shares <b>${esc(names.join(', '))}</b> with ${evText}.`
    : `You said you like <b>${esc(names.join(', '))}</b>. We have no logged titles to back this up yet.`;
  const saved = isSaved(c.id);
  return `<div class="card"><div class="row between">${chipT(c.type)}<span class="pill p-${cl}">${cf}</span></div>
 <h3><button class="linkbtn" data-act="open" data-v="${c.id}">${esc(c.title)}</button></h3><div class="muted">${esc(c.by)} · ${c.year}</div>
 ${bridgeHtml(c) || `<p>${why}</p>`}
 <p class="note">${x.evs.length ? 'Tags are this prototype’s own labels. The links above are what the match is based on.' : ''}</p>
 ${x.moodCross ? '<p class="note">The mood part of this match comes from other formats. Moods often do not carry over; mark it “Doesn’t transfer” on your profile if that is wrong.</p>' : ''}
 <div class="row">${c.tags.map((t) => `<span class="tag">${tn(t)}</span>`).join('')}</div>
 <div class="row"><button class="btn sm" data-act="pick" data-v="${c.id}">${saved ? 'Saved ✓' : 'Save to list'}</button><button class="btn sm ghost" data-act="logthis" data-v="${c.id}">Log it</button><button class="btn sm ghost" data-act="dismiss" data-v="${c.id}">Not for me</button><a class="btn sm ghost" style="text-decoration:none" target="_blank" rel="noopener" href="https://www.google.com/search?q=${encodeURIComponent(c.title + ' ' + c.by + ' ' + TYPES[c.type].s)}">Search the web</a></div></div>`;
}
function vRecommended() {
  let list = recs();
  if (ui.recType !== 'all') list = list.filter((x) => x.c.type === ui.recType);
  if (ui.recCross) list = list.filter((x) => x.crossOnly);
  const fam = [
    ['familiar', 'More of what I know'],
    ['balanced', 'Balanced'],
    ['different', 'Surprise me'],
  ];
  return `<section class="panel"><div><h2>Recommended for you</h2><p class="muted">Every suggestion names the titles and tags behind it, and says how sure we are. Suggestions come only from the sample catalog.</p></div>
 <div class="row">${fam.map(([k, l]) => `<button class="chip" aria-pressed="${S.fam === k}" data-act="fam" data-v="${k}">${l}</button>`).join('')}</div>
 ${typeChips(ui.recType, 'rectype')}
 <label class="inline"><input type="checkbox" id="crossOnly" ${ui.recCross ? 'checked' : ''} data-act="reccross"> Only show picks backed by a different format (for example, a podcast suggested by books you rated)</label>
 ${list.length ? `<div class="grid">${list.slice(0, 9).map(recCard).join('')}</div>` : '<p class="muted">Nothing fits those filters right now. Log or rate a few more titles, or widen the filters.</p>'}</section>`;
}
function matchCard(c, x, lead, extra) {
  const saved = isSaved(c.id),
    r = rec(c.id);
  const sh = x && x.shared ? x.shared : [];
  const strength = !x
    ? null
    : x.nonMood.length >= 3
      ? ['pattern', 'Strong link · 3+ shared tags']
      : x.nonMood.length === 2
        ? ['pattern', 'Moderate link · 2 shared tags']
        : ['early', 'Weak link · 1 shared tag'];
  return `<div class="card"><div class="row between">${chipT(c.type)}${strength ? `<span class="pill p-${strength[0]}">${strength[1]}</span>` : ''}</div>
 <h3><button class="linkbtn" data-act="open" data-v="${c.id}">${esc(c.title)}</button></h3><div class="muted">${esc(c.by)} · ${c.year}</div>
 <p>${lead}</p>
 ${sh.length ? `<div class="row"><span class="note">Shared:</span>${sh.map((t) => `<span class="tag">${tn(t)}</span>`).join('')}</div>` : ''}
 ${extra || ''}
 <div class="row">${r ? `<span class="badge">In your library: ${STATUS[c.type][r.status]}</span>` : `<button class="btn sm ghost" data-act="logthis" data-v="${c.id}">Log it</button>`}<button class="btn sm" data-act="pick" data-v="${c.id}">${saved ? 'Saved ✓' : 'Save to list'}</button>${r ? '' : `<button class="btn sm ghost" data-act="dismiss" data-v="${c.id}">Not for me</button>`}</div></div>`;
}
function vNow() {
  if (!S.spotify || !S.spotify.on) return '';
  return `<section class="panel"><div class="row between"><h3>Now playing on Spotify</h3><span class="badge sample">simulated</span></div><div><b>cardigan</b> · Taylor Swift · <button class="linkbtn" data-act="open" data-v="m8">Folklore</button></div><p class="note">A real connection would read your currently playing track from Spotify. This card is a fixed example, and Sync now adds invented plays.</p><div class="row"><button class="btn sm" data-act="spsync">Sync now (simulated)</button></div></section>`;
}
function vContinue() {
  const cur = S.records.filter((r) => r.status === 'progress' && ITEM[r.itemId]).reverse();
  if (!cur.length)
    return `<section class="panel"><h3>Continue</h3><p class="muted">Nothing is in progress right now. Items move here when you start them, and leave when you finish or stop them. Log progress on a title, or start one from For you.</p></section>`;
  const types = TK.filter((t) => cur.some((r) => ITEM[r.itemId].type === t)),
    ft = ui.contType && types.includes(ui.contType) ? ui.contType : 'all';
  const plats = [
    ...new Set(
      cur
        .filter((r) => ft === 'all' || ITEM[r.itemId].type === ft)
        .map((r) => (r.detail || {}).platform || 'Service not set'),
    ),
  ];
  const f = ui.contPlat && plats.includes(ui.contPlat) ? ui.contPlat : 'all';
  const all = cur.filter(
      (r) =>
        (f === 'all' || ((r.detail || {}).platform || 'Service not set') === f) &&
        (ft === 'all' || ITEM[r.itemId].type === ft),
    ),
    show = all;
  const tchips =
    types.length > 1
      ? `<div class="row"><button class="chip" aria-pressed="${ft === 'all'}" data-act="conttype" data-v="all">All formats</button>${types.map((t) => `<button class="chip" aria-pressed="${ft === t}" data-act="conttype" data-v="${t}">${dot(t)}${TYPES[t].l}</button>`).join('')}</div>`
      : '';
  const chips =
    tchips +
    (plats.length > 1
      ? `<div class="row"><button class="chip" aria-pressed="${f === 'all'}" data-act="contplat" data-v="all">All services</button>${plats.map((pl) => `<button class="chip" aria-pressed="${f === pl}" data-act="contplat" data-v="${esc(pl)}">${esc(pl)}</button>`).join('')}</div>`
      : '') +
    '';
  const items = show.map((r) => {
    const c = ITEM[r.itemId],
      d = r.detail || {},
      pl = d.platform;
    const step =
      c.type !== 'music'
        ? `<button class="btn sm" data-act="prog" data-v="${c.id}">Update progress</button>`
        : '';
    const q = encodeURIComponent(
      c.title + ' ' + (pl && pl !== 'Other' && pl !== 'Library or print' ? pl : TYPES[c.type].s),
    );
    return poster(
      c,
      `<b>${pl ? esc(pl) : 'Service not set'}</b> · ${STATUS[c.type].progress}${progLine(c, d)}${(r.rounds || []).length ? ' · round ' + ((r.rounds || []).length + 1 + (r.prior || 0)) : ''}`,
      `<div class="row" style="gap:4px">${step}<a class="btn sm ghost" style="text-decoration:none" target="_blank" rel="noopener" href="https://www.google.com/search?q=${q}">Find it</a></div>`,
    );
  });
  return railSec(
    'cont',
    'Continue',
    'Everything you have in progress, from any service. Progress is what you log or import here; it is not synced from the services themselves.',
    [...items],
    '',
  ).replace('</div><div class="rail"', '</div>' + chips + '<div class="rail"');
}
function vBecause() {
  const progV = {
    book: 'reading',
    film: 'watching',
    tv: 'watching',
    music: 'listening to',
    pod: 'listening to',
  };
  const liked = (r) => (r.rating != null ? r.rating >= 4 : passes(r) >= 2);
  const seen = new Set(),
    seeds = [];
  S.records
    .filter((r) => r.status === 'done' && ITEM[r.itemId] && liked(r))
    .sort((a, b) => (b.date || '').localeCompare(a.date || ''))
    .forEach((r) => {
      if (!seen.has(r.itemId) && seeds.length < 3) {
        seen.add(r.itemId);
        seeds.push({ r, kind: 'liked' });
      }
    });
  const pr = S.records
    .filter((r) => r.status === 'progress' && ITEM[r.itemId] && !seen.has(r.itemId))
    .sort((a, b) => (b.date || '').localeCompare(a.date || ''))[0];
  if (pr) seeds.push({ r: pr, kind: 'prog' });
  if (!seeds.length)
    return `<section class="panel"><h2>Because you enjoyed…</h2><p class="muted">Rate something 4 or higher, finish it more than once, or start something, and this page will line up what to try next, row by row. Titles you finished but rated low are not used, because finishing something does not mean you liked it.</p></section>`;
  return seeds
    .map(({ r, kind }) => {
      const from = ITEM[r.itemId];
      const cands = CATALOG.filter(
        (c) => c.id !== from.id && !rec(c.id) && !S.dismissed.includes(c.id),
      )
        .map((c) => Object.assign({ c, same: sameStory(from.id, c.id) }, simil(from, c)))
        .filter((x) => x.same || (x.nonMood.length >= 1 && x.score >= 0.2))
        .sort((a, b) => b.same - a.same || b.score - a.score);
      const pick = [],
        used = new Set();
      TK.forEach((t) => {
        const x = cands.find((y) => y.c.type === t);
        if (x) {
          pick.push(x);
          used.add(x.c.id);
        }
      });
      cands.forEach((x) => {
        if (pick.length < 8 && !used.has(x.c.id)) {
          pick.push(x);
          used.add(x.c.id);
        }
      });
      pick.sort((a, b) => b.same - a.same || b.score - a.score);
      const sgs = allSongItems()
        .filter(
          (sg) =>
            !(from.type === 'music' && sg.album === from.id) &&
            !(S.parts[sg.album] || []).find((x) => x.track === sg.n && x.rating != null),
        )
        .map((sg) => {
          const m = songSim(from, sg);
          return m && Object.assign({ sg }, m);
        })
        .filter((y) => y && y.score >= 0.2)
        .sort((a, b) => b.score - a.score)
        .slice(0, 3);
      const cards = pick
        .map((x) => poster(x.c, (x.same ? '<b>Same story.</b> ' : '') + tagLine(x)))
        .concat(sgs.map(songRailCard));
      const title =
        kind === 'prog'
          ? `Because you’re ${progV[from.type]} ${esc(from.title)}`
          : r.rating != null
            ? r.rating >= 4.5
              ? `Because you rated ${esc(from.title)} ★${r.rating}`
              : `Because you enjoyed ${esc(from.title)}`
            : `Because you keep coming back to ${esc(from.title)}`;
      const sub =
        kind === 'prog'
          ? 'You are partway through it. Ratings, once you add one, decide how much it counts.'
          : r.rating != null
            ? `You rated it ★${r.rating}.`
            : `You did not rate it, but you finished it ${passes(r)} times.`;
      return railSec(
        'bw-' + from.id,
        title,
        sub,
        cards,
        `<button class="btn sm ghost" data-act="saveall" data-v="${pick.map((x) => x.c.id).join(',')}">Save all to list</button>`,
      );
    })
    .concat(songSeedRows())
    .join('');
}
function vSeasonRail() {
  /* Only the sets for the current season (by today's date) are shown on Home. Northern-hemisphere seasons; set labels are my demo choices. */
  const sn = seasonNow(),
    rx = RX();
  return VIBES.filter((v) => v.season === sn)
    .map((v) => {
      const items = v.items
        .filter(([id]) => !rec(id) && !S.dismissed.includes(id))
        .map(([id, why]) => ({ c: ITEM[id], why, x: rx[id] }))
        .sort((a, b) => (b.x ? b.x.score : -1) - (a.x ? a.x.score : -1))
        .slice(0, 8);
      return railSec(
        'season-' + v.id,
        `${v.season} · ${v.label}`,
        esc(v.blurb) + ' In season now. Set labels are my demo choices.',
        items.map((o) => poster(o.c, esc(o.why))),
      );
    })
    .join('');
}
/* "I'm bored" lives in More: one tap to the generator, kept off Home so Home opens straight onto your titles. */
const boredBtn = () =>
  `<button class="btn bored" data-act="tab" data-v="gen"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l2.2 5.8L20 11l-5.8 2.2L12 19l-2.2-5.8L4 11l5.8-2.2z"/><path d="M19 3v4M17 5h4"/></svg>I’m bored, generate something</button>`;
function vMoreSheet() {
  const IC = {
    clubs:
      '<circle cx="9" cy="8" r="3.5"/><circle cx="17" cy="9" r="2.8"/><path d="M2 20c.8-4 3.4-5.5 7-5.5s6.2 1.5 7 5.5M16 14.5c3 0 5 1.3 6 4.5"/>',
    me: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4-6 8-6s7 2 8 6"/>',
    recap: '<path d="M5 20V10M12 20V4M19 20v-7"/>',
    activity: '<path d="M3 12h4l3-8 4 16 3-8h4"/>',
    profile: '<path d="M12 3l2.2 5.8L20 11l-5.8 2.2L12 19l-2.2-5.8L4 11l5.8-2.2z"/>',
    data: '<path d="M12 3v12M7 10l5 5 5-5M4 21h16"/>',
    account:
      '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2"/>',
  };
  const items = [
    ['clubs', 'Clubs'],
    ['me', 'My profile'],
    ['recap', 'Recap & stats'],
    ['activity', 'Friends’ activity'],
    ['profile', 'Your taste'],
    ['data', 'Data & sources'],
    ['account', 'Settings'],
  ];
  return `<div class="more-bg" data-act="moreclose"></div><div class="moresheet" role="dialog" aria-label="More">${boredBtn()}<div class="moregrid">${items.map(([k, l]) => `<button class="moresq" data-act="tab" data-v="${k}"><svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IC[k]}</svg><span>${l}</span></button>`).join('')}</div>${vProtoNote()}</div>`;
}
function vMoreMenu() {
  const items = [
    ['clubs', 'Clubs', 'Shared plans with friends (simulated)'],
    ['me', 'My profile', 'Top five, reviews, lists and favorite lyrics'],
    ['recap', 'Recap and stats', 'Your year in numbers, month by month'],
    ['activity', 'Friends’ activity', 'What the sample friends rated recently'],
    ['profile', 'Your taste', 'What the app has learned, and how to correct it'],
    ['data', 'Data and sources', 'Imports, connections and deleting data'],
    ['account', 'Account and settings', 'Date format, privacy, celebration, sign out'],
  ];
  return `<section class="panel"><h2>More</h2>${boredBtn()}<div class="morelist">${items.map(([k, t, d]) => `<button class="morerow" data-act="tab" data-v="${k}"><b>${t}</b><span class="note">${d}</span><span class="chev" aria-hidden="true">›</span></button>`).join('')}</div>${vProtoNote()}</section>`;
}
function vMore() {
  const items = recs()
    .slice(0, 8)
    .map((x) =>
      poster(
        x.c,
        'Matches ' +
          esc(
            x.top
              .slice(0, 3)
              .map((t) => tn(t.t))
              .join(', '),
          ),
      ),
    );
  return railSec(
    'more',
    'More of what you like',
    'Your strongest matches at a glance, from the tags you rate highly. Full explanations and filters are under “Recommended for you” below.',
    items,
  );
}
const HOME_SECS = [
  ['now', 'Now playing (Spotify, simulated)', () => vNow()],
  ['cont', 'Continue', () => vContinue()],
  ['because', 'Because you enjoyed…', () => vBecause()],
  ['songs', 'Songs for you', () => vSongsHome()],
  ['season', 'In season now', () => vSeasonRail()],
  ['fnew', 'New from friends', () => vFriendsNew()],
  ['more', 'More of what you like', () => vMore()],
  ['fnow', 'What your friends are consuming now', () => vFriendsNow()],
  ['rec', 'Recommended for you', () => vRecommended()],
];
const homeOrder = () => {
  const h = S.home || { order: [], hidden: [] },
    ks = HOME_SECS.map((x) => x[0]);
  return [...h.order.filter((k) => ks.includes(k)), ...ks.filter((k) => !h.order.includes(k))];
};
const PW = [
  ['summary', 'Summary'],
  ['lyrics', 'Favorite lyrics'],
  ['top', 'Top five'],
  ['tiles', 'Finished counts'],
  ['creators', 'Most-finished creators'],
  ['recent', 'Recently rated'],
];
const pwOrder = () => {
  const p = S.pw || { order: [], hidden: [] },
    ks = PW.map((x) => x[0]);
  return [...p.order.filter((k) => ks.includes(k)), ...ks.filter((k) => !p.order.includes(k))];
};
function vPwCustom() {
  const o = pwOrder(),
    h = S.pw.hidden,
    lab = Object.fromEntries(PW);
  return `<div style="display:grid;gap:8px"><div class="row between"><span class="note">Arrange what shows on your profile.</span><button class="btn sm ${ui.pwEdit ? '' : 'ghost'}" data-act="pwcust" aria-expanded="${!!ui.pwEdit}">${ui.pwEdit ? 'Done' : 'Customize'}</button></div>${ui.pwEdit ? `<div style="display:grid;gap:6px">${o.map((k, i) => `<div class="orgrow" style="${h.includes(k) ? 'opacity:.6' : ''}"><span style="flex:1;padding-left:8px">${esc(lab[k])}${h.includes(k) ? ' <span class="muted">(hidden)</span>' : ''}</span><button class="btn sm ghost" data-act="pwmove" data-v="${k}:up" aria-label="Move ${esc(lab[k])} up" ${i === 0 ? 'disabled' : ''}>↑</button><button class="btn sm ghost" data-act="pwmove" data-v="${k}:down" aria-label="Move ${esc(lab[k])} down" ${i === o.length - 1 ? 'disabled' : ''}>↓</button><button class="btn sm ghost" data-act="pwhide" data-v="${k}">${h.includes(k) ? 'Add' : 'Remove'}</button></div>`).join('')}<div><button class="btn sm ghost" data-act="pwreset">Reset to default</button></div></div>` : ''}</div>`;
}
function vOrganize() {
  const h = S.home,
    ord = homeOrder(),
    lab = Object.fromEntries(HOME_SECS.map((x) => [x[0], x[1]]));
  if (!ui.orgOpen) return '';
  return `<section class="panel"><div class="row between"><h3>Organize your Home</h3><button class="btn sm ${ui.orgOpen ? '' : 'ghost'}" aria-expanded="${ui.orgOpen}" data-act="orgtoggle">${ui.orgOpen ? 'Done' : 'Organize'}</button></div>
 ${
   ui.orgOpen
     ? `<p class="note">Press and drag the handle (⠿) to move a section, or focus it and use the up and down arrow keys. Hide the ones you do not want. Your layout is saved in this browser.</p><div id="orglist" style="display:grid;gap:6px">${ord
         .map((k) => {
           const hid = h.hidden.includes(k);
           return `<div class="orgrow" data-key="${k}" style="${hid ? 'opacity:.6' : ''}"><button type="button" class="dragh" aria-label="Reorder ${esc(lab[k])}. Drag, or use the up and down arrow keys.">⠿</button><span style="flex:1;min-width:0">${esc(lab[k])}${hid ? ' <span class="muted">(hidden)</span>' : ''}</span><button class="btn sm ghost" data-act="homehide" data-v="${k}">${hid ? 'Show' : 'Hide'}</button></div>`;
         })
         .join(
           '',
         )}</div><div class="row" style="margin-top:8px"><button class="btn sm ghost" data-act="homereset">Reset to default</button></div>`
     : ''
 }</section>`;
}
function vRecs() {
  const h = S.home || { order: [], hidden: [] };
  const ico = `<button class="roundbtn" style="margin-left:auto;flex:none" data-act="orgtoggle" aria-label="Organize Home" aria-expanded="false" title="Organize Home"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/></svg></button>`;
  let secs = homeOrder()
      .filter((k) => !h.hidden.includes(k))
      .map((k) => HOME_SECS.find((x) => x[0] === k)[2]())
      .join(''),
    placed = ui.orgOpen;
  if (
    !placed &&
    secs.indexOf('<section') === secs.indexOf('<section class="rail-sec">') &&
    secs.indexOf('<section') >= 0
  ) {
    const k = secs.indexOf('</h2>');
    if (k > 0) {
      secs = secs.slice(0, k + 5) + ico + secs.slice(k + 5);
      placed = true;
    }
  }
  return (
    vOrganize() +
    vWeekNotice() +
    (placed ? '' : `<div class="row">${ico}</div>`) +
    secs +
    (h.hidden.length && !ui.orgOpen
      ? `<p class="note">Hidden on Home: ${h.hidden
          .filter((k) => HOME_SECS.some((x) => x[0] === k))
          .map(
            (k) =>
              `${esc(HOME_SECS.find((x) => x[0] === k)[1])} <button class="linkbtn" data-act="homehide" data-v="${k}">Show</button>`,
          )
          .join(' · ')}</p>`
      : '')
  );
}

/* Title detail page, creator page, parts (episodes/tracks), and reviews. */
function vParts(c) {
  const id = c.id,
    parts = S.parts[id] || [],
    pw = PARTWORD[c.type];
  if (!pw) return '';
  const pr = parts.filter((p) => p.rating != null),
    pavg = pr.length
      ? Math.round((pr.reduce((x, p) => x + p.rating, 0) / pr.length) * 100) / 100
      : null;
  return `<section class="panel"> ${
    pw
      ? `<div style="display:grid;gap:8px"><h3>${TRACKS[c.id] ? 'Songs' : epKnown(c) ? 'Episodes' : pw[0] + ' you rated'}</h3><p class="note">Rate individual ${pw[1]}s here. The title itself is rated above. ${pavg != null ? `Your average across ${pr.length} ${pw[1]}${pr.length > 1 ? 's' : ''}: ★ ${pavg}.` : ''} ${c.type === 'tv' ? (epKnown(c) ? 'Choose a season, then press Rate it beside an episode. Episode counts were entered by hand for these sample shows. Titles for a few Season 1s (Stranger Things, Severance, The Bear) were typed in by hand from memory and are unverified; I have no runtimes, descriptions or stills for any show. A real build would pull all of that from a service such as TMDB.' : 'Pick the season and episode.') : TRACKS[c.id] ? 'Press Rate it next to a song. Track lists were entered by hand from the standard edition, so bonus tracks are missing and your version may differ. A real build would pull them from a catalog such as MusicBrainz or Spotify.' : 'I do not have a ' + pw[1] + ' list for this title, so type the name yourself.'}</p>
 ${TRACKS[c.id] ? trackList(c, parts) : epKnown(c) ? epList(c, parts) : ''}${parts
   .filter((p) => !(TRACKS[c.id] && p.track) && !(epKnown(c) && epListed(c, p)))
   .slice()
   .sort((a, b) => (a.season || 999) - (b.season || 999) || (a.ep || 0) - (b.ep || 0))
   .map(
     (p) =>
       `<div class="card"><div class="row between"><b>${esc(p.name)}</b><span>${p.rating != null ? '★ ' + p.rating : 'No rating'}</span></div>${p.note ? `<div class="note">“${esc(p.note)}”</div>` : ''}<div class="row">${c.type === 'music' ? musicLinks(p.name + ' ' + c.by) : ''}<button class="btn sm ghost" data-act="rmpart" data-v="${id}|${p.id}">Remove</button></div></div>`,
   )
   .join('')}
 ${TRACKS[c.id] || epKnown(c) ? `<details><summary>Add ${TRACKS[c.id] ? 'a song' : 'an episode'} that is not listed</summary>` : ''}<div class="card"><div class="form">${partFields(c)}
 <div class="full"><label>Rating (drag or tap the stars)</label>${starPicker('p-rating', null, 'Rating for this part')}</div>
 <label class="full">Short review (optional)<input id="p-note" maxlength="300"></label></div><div class="row"><button class="btn sm" data-act="addpart" data-v="${id}">Add ${pw[1]}</button></div></div>${TRACKS[c.id] || epKnown(c) ? '</details>' : ''}</div>`
      : ''
  }</section>`;
}
function vCreator() {
  const n = ui.cr,
    L = byCreator(n);
  const byType = TK.map((t) => [t, L.filter((c) => c.type === t)]).filter((x) => x[1].length);
  return `<section class="panel"><div class="row between"><button class="btn sm ghost" data-act="crclose">← Back</button><button class="btn sm ghost" data-act="dclose">Close</button></div><h2>${esc(n)}</h2><div class="muted">${L.length} ${L.length === 1 ? 'title' : 'titles'} in this sample catalog. Creator names are matched by exact spelling.</div></section>
 ${byType
   .map(([t, items]) =>
     railSec(
       'cr-' + t,
       TYPES[t].l,
       '',
       items.sort((a, b) => a.year - b.year).map((y) => poster(y, `${y.year}`)),
     ),
   )
   .join('')}`;
}
function vDetail() {
  const id = ui.trail[ui.trail.length - 1],
    c = ITEM[id];
  if (!c) {
    ui.trail = [];
    return '';
  }
  const r = rec(id),
    x0 = RX()[id];
  const sims = CATALOG.filter((y) => y.id !== id && !S.dismissed.includes(y.id))
    .map((y) => Object.assign({ c: y, same: sameStory(id, y.id) }, simil(c, y)))
    .filter((y) => y.same || (y.nonMood.length >= 1 && y.score >= 0.15))
    .sort((a, b) => b.same - a.same || b.score - a.score);
  const groups = [
    ['genre', 'Genres'],
    ['theme', 'Themes'],
    ['mood', 'Mood'],
    ['setting', 'Setting'],
    ['style', 'Style'],
  ];
  const tagRow = groups
    .map(([g, l]) => {
      const ts = c.tags.filter((t) => grp(t) === g);
      return ts.length
        ? `<div class="row"><span class="note" style="min-width:64px">${l}</span>${ts.map((t) => `<button class="chip" aria-pressed="${ui.dtag === t}" data-act="dtag" data-v="${t}">${tn(t)}</button>`).join('')}</div>`
        : '';
    })
    .join('');
  const poster2 = (y) => poster(y.c, (y.same ? '<b>Same story.</b> ' : '') + tagLine(y));
  const fm = ui.dfmt,
    mixed = sims.filter((y) => !fm.length || fm.includes(y.c.type)).slice(0, 16);
  const toggles = `<div class="row"><span class="note">Show:</span>${TK.map((t) => `<button class="chip" aria-pressed="${fm.includes(t)}" data-act="dfmt" data-v="${t}">${dot(t)}${TYPES[t].l}</button>`).join('')}${fm.length ? `<button class="chip" data-act="dfmt" data-v="all">All formats</button>` : ''}</div>`;
  const songSims =
    fm.length && !fm.includes('music')
      ? []
      : allSongItems()
          .filter(
            (sg) =>
              !(c.type === 'music' && sg.album === id) &&
              !(S.parts[sg.album] || []).find((x) => x.track === sg.n && x.rating != null),
          )
          .map((sg) => {
            const m = songSim(c, sg);
            return m && Object.assign({ sg }, m);
          })
          .filter((y) => y && y.score >= 0.12)
          .sort((a, b) => b.score - a.score)
          .slice(0, 6);
  const songPoster = songRailCard;
  const more = `<section class="rail-sec"><h2>More like ${esc(c.title)}</h2>${toggles}${mixed.length || songSims.length ? `<div class="rail" data-rail="d-${id}">${mixed.map(poster2).join('')}${songSims.map(songPoster).join('')}</div>${songSims.length ? '<p class="note">Songs are matched on the mood and theme labels I typed in for a small set of albums, so only some titles have song matches.</p>' : ''}` : '<p class="muted">Nothing in the sample catalog shares enough with this title in those formats.</p>'}</section>`;
  const tagged = ui.dtag
    ? CATALOG.filter((y) => y.id !== id && y.tags.includes(ui.dtag))
        .map((y) => Object.assign({ c: y }, simil(c, y)))
        .sort((a, b) => b.score - a.score)
        .slice(0, 14)
    : [];
  const trail = ui.trail.slice(-6),
    off = ui.trail.length - trail.length;
  const sv = isSaved(id);
  return `<section class="panel"><div class="row between"><button class="btn sm ghost" data-act="${ui.trail.length > 1 ? 'dback' : 'dclose'}">← ${ui.trail.length > 1 ? 'Back' : 'Close'}</button><button class="btn sm ghost" data-act="dclose">Close</button></div>
 ${ui.trail.length > 1 ? `<div class="row note" aria-label="Your path">${trail.map((t, i) => `${i ? '→' : ''}<button class="linkbtn" data-act="trailto" data-v="${off + i}" ${off + i === ui.trail.length - 1 ? 'aria-current="true"' : ''}>${esc(ITEM[t].title)}</button>`).join(' ')}</div>` : ''}
 <div class="frow">${coverEl(c, { style: 'width:120px;flex:none' })}
 <div style="display:grid;gap:8px;min-width:0"><h2>${esc(c.title)}</h2><div class="muted">${TYPES[c.type].s} · ${creatorLinks(c.by)} · ${c.year}</div>
 ${r ? `<div>In your library: <b>${STATUS[c.type][r.status]}</b>${r.rating != null ? ' · ★' + r.rating : ''}</div>${timesTxt(r, c.type) ? `<div class="note"><b>${timesTxt(r, c.type)}</b></div>` : ''}${dateLine(r) ? `<div class="note">${dateLine(r)}</div>` : ''}${timeLine(r, c.type)}${pastRatings(r)}` : ''}
 ${
   x0
     ? `<div class="note">Matches your taste: ${esc(
         x0.top
           .slice(0, 3)
           .map((t) => tn(t.t))
           .join(', '),
       )} (${CONF[x0.conf][1].toLowerCase()}).</div>`
     : ''
 }
 <div class="row">${r ? `${r.status === 'done' && c.type !== 'music' ? `<button class="btn sm" data-act="again" data-v="${id}">${againWord(c.type)}</button>` : ''}${r.status === 'progress' ? `${c.type !== 'music' ? `<button class="btn sm" data-act="prog" data-v="${id}">Update progress</button>` : ''}<button class="btn sm" data-act="progdone" data-v="${id}">I finished it</button>` : ''}<button class="btn sm ghost" data-act="edit" data-v="${id}">Edit entry</button>` : `<button class="btn sm" data-act="logthis" data-v="${id}">Log it</button>`}<button class="btn sm ${sv ? '' : 'ghost'}" data-act="pick" data-v="${id}">${sv ? 'Saved ✓' : 'Save to list'}</button><a class="btn sm ghost" style="text-decoration:none" target="_blank" rel="noopener" href="https://www.google.com/search?q=${encodeURIComponent(c.title + ' ' + c.by + ' ' + TYPES[c.type].s)}">Find it</a>${c.type === 'music' ? musicLinks(c.title + ' ' + c.by) : ''}</div>
 <div class="row"><label class="btn sm ghost" style="cursor:pointer">${S.covers[id] ? 'Change cover' : 'Add your own cover'}<input type="file" id="cover-file" data-v="${id}" accept="image/*" hidden></label>${S.covers[id] ? `<button class="btn sm ghost" data-act="rmcover" data-v="${id}">Remove cover</button>` : ''}</div>
 <div class="note">Covers are generated for now. Real artwork needs a licensed source (see the plan). Your own image stays in this browser.</div></div></div>
 <div style="display:grid;gap:6px"><h3>What it’s tagged with</h3>${tagRow}<div class="note">Tap a tag to see everything else with it. Tags are my demo labels, not data from a service.</div></div></section>
 ${vRuntime(c)}${vParts(c)}
 ${(() => {
   const grp = SAME.filter((g) => g.includes(id)).flatMap((g) => g.filter((x) => x !== id)),
     vers = [...new Set(grp)].map((x) => ITEM[x]).filter(Boolean);
   const ser = SERIES.find((q) => q.ids.includes(id)),
     rest = ser ? ser.ids.filter((x) => x !== id).map((x) => ITEM[x]) : [];
   const shown = new Set([...vers.map((v) => v.id), ...rest.map((v) => v.id)]);
   const more = creators(c.by)
     .flatMap((n) => byCreator(n))
     .filter((y, i, a) => y.id !== id && !shown.has(y.id) && a.indexOf(y) === i);
   const num = (y) => (ser ? 'Part ' + (ser.ids.indexOf(y.id) + 1) + ' of ' + ser.ids.length : '');
   return (
     railSec(
       'ver-' + id,
       'Other versions',
       'The same story in another format, or another adaptation of it.',
       vers.map((v) => poster(v, `<b>${TYPES[v.type].s}</b> · ${v.year}`)),
     ) +
     (ser
       ? railSec(
           'ser-' + id,
           'More in ' + esc(ser.n),
           'Only the titles in this sample catalog are listed.',
           rest.map((v) => poster(v, num(v))),
         )
       : '') +
     railSec(
       'by-' + id,
       'More by ' + creators(c.by).map(esc).join(' and '),
       '',
       more.map((y) => poster(y, `<b>${TYPES[y.type].s}</b> · ${y.year}`)),
       creators(c.by).length === 1
         ? `<button class="btn sm ghost" data-act="creator" data-v="${esc(creators(c.by)[0])}">See all</button>`
         : '',
     )
   );
 })()}
 ${
   tagged.length
     ? railSec(
         'dtag-' + id,
         `More tagged “${tn(ui.dtag)}”`,
         '',
         tagged.map((y) => poster(y.c, tagLine(y))),
       )
     : ''
 }
 ${more}
 ${vReviews(c)}`;
}
const hasRev = (r) => !!(r.note && r.note.trim());
/* Video review links: the app only links out (TikTok, Instagram, YouTube or any web link). Nothing is embedded, downloaded or checked for what the video says. */
function vlNorm(u) {
  u = String(u || '').trim();
  if (!u) return null;
  if (!/^https?:\/\//i.test(u)) {
    if (/^[a-z][a-z0-9+.-]*:/i.test(u)) return null;
    u = 'https://' + u;
  }
  try {
    const x = new URL(u);
    if (!/^https?:$/.test(x.protocol) || !x.hostname.includes('.') || u.length > 400) return null;
    const h = x.hostname.replace(/^(www|m|vm|vt)\./, '').toLowerCase();
    const pl = /(^|\.)tiktok\.com$/.test(h)
      ? 'TikTok'
      : /(^|\.)instagram\.com$/.test(h)
        ? 'Instagram'
        : /(^|\.)(youtube\.com|youtu\.be)$/.test(h)
          ? 'YouTube'
          : h;
    return { url: x.href, plat: pl };
  } catch (e) {
    return null;
  }
}
const vlBtn = (r) => {
  const v = r && r.vlink && vlNorm(r.vlink);
  return v
    ? `<div class="row"><a class="btn sm ghost" href="${esc(v.url)}" target="_blank" rel="noopener noreferrer">▶ Watch video review on ${esc(v.plat)} ↗</a></div>`
    : '';
};
const revVis = () => {
  const A = S.acct || {},
    locked = (A.privacy || 'private') === 'private',
    rp = A.revPriv || 'private',
    eff = locked ? 'private' : rp;
  return {
    locked,
    rp,
    eff,
    txt: { private: 'Only you', friends: 'Friends only', public: 'Anyone (public)' }[eff],
  };
};
const myReviewed = (fmt, only) =>
  S.records
    .filter((r) => ITEM[r.itemId] && (r.rating != null || hasRev(r) || r.vlink))
    .filter((r) => fmt === 'all' || ITEM[r.itemId].type === fmt)
    .filter((r) => only === 'all' || (only === 'rev' ? hasRev(r) : !hasRev(r)))
    .sort((a, b) => (b.date || '').localeCompare(a.date || ''));
function vlMsg(u) {
  if (!String(u || '').trim())
    return 'Posted a video review? Add its link so people who can see your reviews get a Watch button. We only link out; the video plays on that site.';
  const v = vlNorm(u);
  return v
    ? 'Looks good: will show as “Watch video review on ' +
        v.plat +
        '”. It is shown wherever your review is shown, so it follows your review privacy setting.'
    : 'That doesn’t look like a web link, so it won’t be saved. Try pasting the full link, starting with https://';
}

/* Library, Add/log forms, global search, and saved lists. */
const dateLine = (r) =>
  r.status === 'planned'
    ? ''
    : [
        r.started ? 'Started ' + fd(r.started) : '',
        r.date
          ? (r.status === 'done'
              ? 'Finished '
              : r.status === 'stopped'
                ? 'Did not finish '
                : 'Last activity ') + fd(r.date)
          : '',
      ]
        .filter(Boolean)
        .join(' · ');
const allTags = () =>
  [...new Set([...(S.tagLib || []), ...S.records.flatMap((r) => r.ctags || [])])].sort((a, b) =>
    a.localeCompare(b),
  );
const ctagEditor = (sel) =>
  `<div class="full"><label>Your tags (optional)</label><div class="row" id="ctagbox">${allTags()
    .map(
      (t) =>
        `<button type="button" class="chip" data-ctag="${esc(t)}" aria-pressed="${sel.includes(t)}" data-act="ctagtoggle">#${esc(t)}</button>`,
    )
    .join(
      '',
    )}<input id="f-ctag-new" maxlength="24" placeholder="Type a tag, press Enter" aria-label="Create a tag" style="min-width:160px;border:1px solid var(--line);background:var(--surface);border-radius:6px;padding:4px 9px"></div><div class="note">Tags you create stay available on every entry, and you can filter your Library by them. They are not used in recommendations yet.</div></div>`;
const attrChips = (r) => {
  const a = r.attrs || {},
    bits = ATTRS.filter((x) => a[x[0]] != null)
      .map((x) => `<span class="tag">${x[1].replace(/ \(.*\)/, '')} ${a[x[0]]}/5</span>`)
      .concat(
        (r.ctags || []).map(
          (t) =>
            `<button class="tag" style="cursor:pointer;background:none" data-act="libtag" data-v="${esc(t)}">#${esc(t)}</button>`,
        ),
      );
  return bits.length ? `<div class="row">${bits.join('')}</div>` : '';
};
function libCard(r) {
  const it = ITEM[r.itemId],
    d = r.detail || {};
  const bits = [];
  if (d.format) bits.push('Format: ' + d.format);
  if (d.platform) bits.push('On: ' + d.platform);
  if (d.eps != null)
    bits.push(
      'Episodes ' + (d.epsFrom === 'netflix' ? 'in Netflix file: ' : 'you logged: ') + d.eps,
    );
  if (d.plays != null)
    bits.push(
      'Plays (' +
        (d.playsFrom === 'spotify' ? 'from Spotify data' : 'your entry') +
        '): ' +
        d.plays +
        (d.ms ? ' · about ' + Math.round(d.ms / 360000) / 10 + ' h in file' : ''),
    );
  return `<div class="card"><div class="row between">${chipT(it.type)}${badge(r)}</div><h3><button class="linkbtn" data-act="open" data-v="${it.id}">${esc(it.title)}</button></h3><div class="muted">${esc(it.by)} · ${it.year}</div>
 <div class="row"><b>${STATUS[it.type][r.status]}</b><span>${r.status === 'planned' ? '' : star(r.rating)}</span>${r.status !== 'planned' && r.rating == null ? `<button class="btn sm" data-act="qrate" data-v="${it.id}">Add rating</button>` : ''}</div>
 ${timesTxt(r, it.type) ? `<div class="note"><b>${timesTxt(r, it.type)}</b>${r.status === 'progress' && (r.rounds || []).length ? ' · this is round ' + ((r.rounds || []).length + 1 + (r.prior || 0)) : ''}</div>` : ''}${bits.length ? `<div class="note">${bits.join(' · ')}</div>` : ''}${dateLine(r) ? `<div class="note mono">${dateLine(r)}</div>` : ''}${timeLine(r, it.type)}${pastRatings(r)}${r.note ? `<div class="note">“${esc(r.note.slice(0, 160))}${r.note.length > 160 ? '…' : ''}”</div>` : ''}${attrChips(r)}
 <div class="row">${r.status === 'done' && it.type !== 'music' ? `<button class="btn sm" data-act="again" data-v="${it.id}">${againWord(it.type)}</button>` : ''}<button class="btn sm ghost" data-act="edit" data-v="${it.id}">Edit</button><button class="btn sm danger" data-act="remove" data-v="${it.id}">Remove</button></div></div>`;
}
function vLibrary() {
  let rs = S.records.filter(
    (r) =>
      (ui.libType === 'all' || ITEM[r.itemId].type === ui.libType) &&
      (ui.libStatus === 'all' || r.status === ui.libStatus) &&
      (!ui.libTag || (r.ctags || []).includes(ui.libTag)),
  );
  rs.sort((a, b) => (b.date || '').localeCompare(a.date || ''));
  return `<section class="panel"><div class="row between"><h2>Your library</h2><div class="row" style="gap:6px"><button class="btn ghost" data-act="selmode">${ui.libSelMode ? 'Done selecting' : 'Select'}</button><button class="btn" data-act="add">Add something</button></div></div>
 ${typeChips(ui.libType, 'libtype')}
 <div class="row">${[
   ['all', 'Any status'],
   ['planned', 'Planned'],
   ['progress', 'In progress'],
   ['done', 'Finished'],
   ['stopped', 'Did not finish'],
 ]
   .map(
     ([k, l]) =>
       `<button class="chip" aria-pressed="${ui.libStatus === k}" data-act="libstatus" data-v="${k}">${l}</button>`,
   )
   .join('')}</div>
 ${
   allTags().length
     ? `<div class="row"><span class="note">Your tags:</span><button class="chip" aria-pressed="${!ui.libTag}" data-act="libtagf" data-v="">All</button>${allTags()
         .map(
           (t) =>
             `<button class="chip" aria-pressed="${ui.libTag === t}" data-act="libtagf" data-v="${esc(t)}">#${esc(t)}</button>`,
         )
         .join(
           '',
         )}${ui.libTag ? `<button class="btn sm danger" data-act="deltag">${ui.confirm === 'deltag' ? 'Click again to delete tag everywhere' : 'Delete this tag'}</button>` : ''}</div>`
     : ''
 }
 <p class="note">Each entry shows where it came from. One entry per title in this prototype, so a title can never be counted twice.</p>
 ${
   ui.libSelMode
     ? (() => {
         const sel = (ui.libSel || []).filter((id) => rs.some((r) => r.itemId === id));
         return `<div class="chg" role="status">${ui.libSelMsg ? '<b>' + esc(ui.libSelMsg) + '</b> ' : ''}<b>Select mode.</b> Tap Select on the entries you want to remove, or choose everything currently shown. Use the filters above to narrow the list first (for example TV and In progress). Removing deletes the entry, its rating and its notes from this prototype.<div class="row" style="margin-top:6px"><button class="btn sm ghost" data-act="selall">Select all ${rs.length} shown</button><button class="btn sm ghost" data-act="selnone">Clear selection</button><span class="note">Move to:</span>${[
           ['planned', 'Planned'],
           ['progress', 'In progress'],
           ['done', 'Finished'],
           ['stopped', 'Did not finish'],
         ]
           .map(
             ([k, l]) =>
               `<button class="btn sm ghost" data-act="selmove" data-v="${k}"${sel.length ? '' : ' disabled'}>${l}</button>`,
           )
           .join(
             '',
           )}<button class="btn sm danger" data-act="selremove"${sel.length ? '' : ' disabled'}>${ui.confirm === 'selremove' ? 'Click again to remove ' + sel.length : 'Remove selected (' + sel.length + ')'}</button></div></div>`;
       })()
     : ''
 }
 ${rs.length ? `<div class="grid">${rs.map((r) => (ui.libSelMode ? `<div class="card" style="padding:6px"><button class="chip" aria-pressed="${(ui.libSel || []).includes(r.itemId)}" data-act="selrec" data-v="${r.itemId}">${(ui.libSel || []).includes(r.itemId) ? '☑ Selected' : '☐ Select'}</button>${libCard(r)}</div>` : libCard(r))).join('')}</div>` : '<p class="muted">Nothing here yet. Use Log to add a title.</p>'}</section>`;
}
function vAdd() {
  return `<div class="sheet-bg" data-act="cancel"></div><div class="sheet" style="height:88vh;max-height:88vh;align-content:start" role="dialog" aria-label="Add or log something"><div class="row between"><h3>What did you watch, read or hear?</h3><button class="btn sm ghost" data-act="cancel">Close</button></div>
 <input type="search" id="logq" placeholder="Search title or creator" value="${esc(ui.logQ)}" aria-label="Search the sample catalog" autocomplete="off">
 ${typeChips(ui.logType, 'logtype')}<p class="note">Pick from the sample catalog. A real build would search a metadata service so any title could be added (see the plan).</p><div id="logResults" class="grid"></div></div>`;
}
function vLog() {
  const form = ui.editing ? logForm(ITEM[ui.editing]) : '';
  return `<section class="panel"><h2>Log a title</h2><p class="muted">Pick from the sample catalog. The prototype cannot add titles outside it; a real build would search a metadata service (see the plan).</p>
 <input type="search" id="logq" placeholder="Search title or creator" value="${esc(ui.logQ)}" aria-label="Search the sample catalog">
 ${typeChips(ui.logType, 'logtype')}<div id="logResults" class="grid"></div></section>${form}`;
}
const vSearch = () =>
  `<div class="sheet-bg" data-act="gsclose"></div><div class="sheet" style="height:88vh;max-height:88vh;display:flex;flex-direction:column;gap:12px" role="dialog" aria-label="Search"><div class="row between"><h3>Search</h3><button class="btn sm ghost" data-act="gsclose">Close</button></div><div class="row" style="flex-wrap:nowrap;gap:8px"><input type="search" id="gs-q" placeholder="Search a title, creator or genre" value="${esc(ui.gq || '')}" aria-label="Search titles, creators and genres" autocomplete="off" style="flex:1 1 0;min-width:0"><button class="btn ghost gsfilter" data-act="gsfilter" aria-label="Filter by format" aria-expanded="${!!ui.gsFilter}"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M7 12h10M10 17h4"/></svg></button></div>${ui.gsFilter ? typeChips(ui.gsType || 'all', 'gstype') : ''}<div id="gsResults" aria-live="polite" style="display:grid;gap:10px;overflow-y:auto;align-content:start;min-height:0;flex:1 1 auto"></div><p class="note">Searches this prototype’s sample catalog (${CATALOG.length} titles) and anything you imported. It does not search the wider internet. A real version would search a metadata service so any title could be found and added.</p></div>`;
/* Search: every word must appear in the title, creator, tags or SEARCH_WORDS (characters, places, topics). Title hits rank first. Each result carries `why`: the character, place or tag it matched on when the title and creator did not, so "Bella Swan" shows why Twilight came up. */
function gsFind(q) {
  const nq = norm(q),
    words = q
      .toLowerCase()
      .split(/\s+/)
      .map((w) => w.replace(/[^a-z0-9]/g, ''))
      .filter(Boolean);
  if (!words.length) return null;
  return CATALOG.map((c) => {
    if (ui.gsType && ui.gsType !== 'all' && c.type !== ui.gsType) return null;
    const th = norm(c.title),
      hay = norm(c.title + ' ' + c.by),
      extra = [...c.tags.map(tn), ...(SEARCH_WORDS[c.id] || '').split(', ').filter(Boolean)],
      ex = norm(extra.join(' '));
    if (!words.every((w) => hay.includes(w) || ex.includes(w))) return null;
    const why = words.every((w) => hay.includes(w))
      ? ''
      : extra
          .map((x) => [x, words.filter((w) => norm(x).includes(w)).length])
          .filter(([, n]) => n)
          .sort((m, n) => n[1] - m[1] || m[0].length - n[0].length)[0][0];
    return {
      c,
      why,
      sc:
        (th === nq ? 6 : 0) +
        (th.startsWith(nq) ? 3 : 0) +
        (th.includes(nq) ? 2 : 0) +
        words.filter((w) => th.includes(w)).length +
        (why ? 0 : 1),
    };
  })
    .filter(Boolean)
    .sort((a, b) => b.sc - a.sc || a.c.title.localeCompare(b.c.title))
    .slice(0, 20);
}
function drawGs() {
  const box = document.getElementById('gsResults');
  if (!box) return;
  const L = gsFind(ui.gq || '');
  if (L === null) {
    const gc = {};
    CATALOG.forEach((c) =>
      c.tags.filter((t) => grp(t) === 'genre').forEach((t) => (gc[t] = (gc[t] || 0) + 1)),
    );
    const gs = Object.entries(gc)
        .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
        .slice(0, 12),
      rq = S.recentQ || [];
    box.innerHTML =
      (rq.length
        ? `<div style="display:grid;gap:6px"><div class="row between"><b>Recent searches</b><button class="btn sm ghost" data-act="gsclear">Clear</button></div><div class="row">${rq.map((q) => `<button class="chip" data-act="gsq" data-v="${esc(q)}">${esc(q)}</button>`).join('')}</div></div>`
        : '') +
      `<div style="display:grid;gap:6px"><b>Browse by genre</b><div class="row">${gs.map(([t]) => `<button class="chip" data-act="gsq" data-v="${esc(tn(t))}">${esc(tn(t))}</button>`).join('')}</div><p class="note">Genres come from the demo tags on the sample catalog. Or type a title or a creator.</p></div>`;
    return;
  }
  if (!L.length) {
    box.innerHTML = `<p class="muted"><b>No match in the sample catalog.</b> Try fewer words or another format. The prototype can only log titles that are in its catalog; a real version would search a metadata service.</p><div class="row"><button class="btn sm ghost" data-act="add">Browse the full catalog</button></div>`;
    return;
  }
  box.innerHTML = L.map(
    ({ c, why }) =>
      `<div class="card"><div class="row between">${chipT(c.type)}</div><b><button class="linkbtn" data-act="open" data-v="${c.id}">${esc(c.title)}</button></b><div class="muted">${[c.by && c.by !== 'Unknown' ? esc(c.by) : '', c.year || ''].filter(Boolean).join(' · ')}</div>${why ? `<div class="note">Matches “${esc(why)}”</div>` : ''}<div class="row">${addBtn(c)}</div></div>`,
  ).join('');
}
function drawLogResults() {
  const q = ui.logQ.trim().toLowerCase();
  const box = document.getElementById('logResults');
  if (!box) return;
  const l = CATALOG.filter(
    (c) =>
      (ui.logType === 'all' || c.type === ui.logType) &&
      (!q || (c.title + ' ' + c.by).toLowerCase().includes(q)),
  );
  box.innerHTML =
    l
      .map((c) => {
        const r = rec(c.id);
        return `<div class="card"><div class="row between">${chipT(c.type)}${r ? `<span class="badge">${STATUS[c.type][r.status]}</span>` : ''}</div><b>${esc(c.title)}</b><div class="muted">${[c.by && c.by !== 'Unknown' ? esc(c.by) : '', c.year || ''].filter(Boolean).join(' · ') || 'From your import'}</div><div class="row">${!r ? `<button class="btn sm" data-act="edit" data-v="${c.id}">Add</button>` : r.status !== 'progress' && c.type !== 'music' ? `<button class="btn sm" data-act="addcont" data-v="${c.id}">${c.type === 'book' ? 'Add to Continue (reading)' : c.type === 'pod' ? 'Add to Continue (listening)' : 'Add to Continue (watching)'}</button><button class="btn sm ghost" data-act="edit" data-v="${c.id}">Edit entry</button>` : `<button class="btn sm ghost" data-act="edit" data-v="${c.id}">Edit entry</button>`}</div></div>`;
      })
      .join('') || '<p class="muted">No matches in the sample catalog.</p>';
}
/* "Currently watching" from the Add menu: start an entry, or move an existing one back to in progress. */
function markInProgress(id) {
  const r = rec(id);
  if (r) {
    r.status = 'progress';
    r.detail = r.detail || {};
    r.date = today();
    return;
  }
  S.records.push({
    id: 'r_' + id,
    itemId: id,
    status: 'progress',
    rating: null,
    date: today(),
    detail: {},
    stood: [],
    note: '',
    source: 'manual',
  });
}
function logForm(it, asStatus) {
  const r = rec(it.id) || {
    status: 'done',
    rating: 4,
    date: today(),
    detail: {},
    stood: [],
    note: '',
  };
  const st = asStatus || r.status;
  const d = r.detail || {};
  const noR = !rec(it.id) ? false : r.rating == null && ui.addRating !== it.id;
  const detail =
    it.type === 'book'
      ? `<label>Format<select id="f-detail">${['Print', 'E-book', 'Audiobook'].map((f) => `<option ${d.format === f ? 'selected' : ''}>${f}</option>`).join('')}</select></label>`
      : it.type === 'tv'
        ? `<label>Episodes watched (optional)<input type="number" min="0" id="f-detail" value="${d.eps ?? ''}"></label>`
        : it.type === 'music'
          ? `<label>Plays, your own estimate (optional)<input type="number" min="0" id="f-detail" value="${d.plays ?? ''}"></label>`
          : it.type === 'pod'
            ? `<label>Episodes listened (optional)<input type="number" min="0" id="f-detail" value="${d.eps ?? ''}"></label>`
            : '';
  const plat = (PLATS[it.type] || []).length
    ? `<label>Where (optional)<select id="f-platform"><option value="">Not set</option>${PLATS[it.type].map((f) => `<option ${d.platform === f ? 'selected' : ''}>${f}</option>`).join('')}</select></label>`
    : '';
  return `<section class="panel" id="logform"><h2>${rec(it.id) ? 'Edit' : 'Log'}: ${esc(it.title)}</h2><div class="muted">${TYPES[it.type].s} · ${esc(it.by)} · ${it.year}</div>
 <div class="form">
 <label>Status<select id="f-status">${Object.entries(STATUS[it.type])
   .map(([k, l]) => `<option value="${k}" ${st === k ? 'selected' : ''}>${l}</option>`)
   .join('')}</select></label>
 <label id="w-started" ${st === 'planned' ? 'hidden' : ''}>Date started${it.type === 'book' || it.type === 'tv' ? ' (optional, lets us show how long it took)' : ''}<input type="date" id="f-started" value="${r.started || ''}"></label>
 <label id="w-date" ${st === 'planned' ? 'hidden' : ''}><span id="l-date">${st === 'done' ? 'Date finished' : st === 'stopped' ? 'Date stopped' : 'Last activity'}</span><input type="date" id="f-date" value="${r.date || today()}"></label>
 <div class="full"><label>Rating (drag or tap the stars; quarter stars work)</label>${starPicker('f-rating', noR ? null : (r.rating ?? 4), 'Rating')}</div>
 <label class="inline" style="align-self:end"><input type="checkbox" id="f-norating" ${noR ? 'checked' : ''}> No rating yet</label>
 <p class="note full" style="margin:0">${rec(it.id) && rec(it.id).rating != null ? 'If you change the rating, your old one is kept under “Past ratings” and only the new one counts.' : 'Rating the same title again later replaces this one; the old rating is kept as history.'}</p>
 ${detail}
 ${plat}
 ${it.type !== 'music' ? `<label>Times you finished it before (optional)<input type="number" min="0" max="99" id="f-prior" value="${r.prior || ''}" placeholder="0"></label>` : ''}
 <div class="full"><label>What stood out? (optional)</label><div class="row">${it.tags.map((t) => `<label class="inline"><input type="checkbox" class="stood" value="${t}" ${(r.stood || []).includes(t) ? 'checked' : ''}> ${tn(t)}</label>`).join('')}</div></div>
 <div class="full"><label>Optional: rate the details</label><div class="attrs">${ATTRS.filter((a) =>
   a[2].includes(it.type),
 )
   .map((a) => attrSlider(a[0], a[1], (r.attrs || {})[a[0]]))
   .join(
     '',
   )}</div><p class="note">Drag each bar. Leave it alone to skip it, or press Clear.</p></div>
 ${ctagEditor(r.ctags || [])}
 <label class="full">Review (optional)<textarea id="f-note" maxlength="2000">${esc(r.note || '')}</textarea></label>
 <label class="full">Link to your video review (optional)<input type="url" inputmode="url" id="f-vlink" maxlength="400" placeholder="Paste a TikTok, Instagram or YouTube link" value="${esc(r.vlink || '')}" autocomplete="off"></label>
 <p class="note full" id="vl-note" style="margin:0" aria-live="polite">${r.vlink ? vlMsg(r.vlink) : 'Posted a video review? Add its link so people who can see your reviews get a Watch button. We only link out; the video plays on that site.'}</p></div>
 <div class="row"><button class="btn" data-act="saverec" data-v="${it.id}">Save entry</button><button class="btn ghost" data-act="cancel">Cancel</button></div></section>`;
}
function vSheet() {
  const ids = ui.pick || [],
    t = ids.length === 1 ? `“${esc(ITEM[ids[0]].title)}”` : ids.length + ' titles';
  const ls = allLists();
  return `<div class="sheet-bg" data-act="closepick"></div><div class="sheet" role="dialog" aria-label="Save to list"><div class="row between"><h3>Save ${t} to a list</h3><button class="btn sm" data-act="closepick">Done</button></div>
 <div class="row">${ls
   .map((l) => {
     const n = ids.filter((i) => l.items.includes(i)).length;
     return `<button class="chip" aria-pressed="${n === ids.length && n > 0}" data-act="toggleinlist" data-v="${l.id}">${esc(l.name)} · ${l.items.length}</button>`;
   })
   .join('')}</div>
 <div class="row"><input id="newlist" maxlength="40" placeholder="New list name" aria-label="New list name" style="flex:1;min-width:160px"><button class="btn sm" data-act="newlist">Create and save</button></div>
 <div class="row"><span class="note">Ideas:</span>${[
   'Want to read',
   'Watch in the winter',
   'Cozy fall',
   'Road trip listening',
 ]
   .filter((n) => !ls.some((l) => l.name.toLowerCase() === n.toLowerCase()))
   .map((n) => `<button class="chip" data-act="quicklist" data-v="${n}">+ ${n}</button>`)
   .join('')}</div></div>`;
}
function ltHTML(cur) {
  const q = (ui.ltq || '').trim();
  if (!q) return '';
  const words = q
    .toLowerCase()
    .split(/\s+/)
    .map((w) => w.replace(/[^a-z0-9]/g, ''))
    .filter(Boolean);
  const L = CATALOG.filter(
    (c) => words.length && words.every((w) => norm(c.title + ' ' + c.by).includes(w)),
  )
    .sort(
      (a, b) =>
        (norm(b.title).startsWith(norm(q)) ? 1 : 0) - (norm(a.title).startsWith(norm(q)) ? 1 : 0),
    )
    .slice(0, 6);
  return L.length
    ? L.map((c) => {
        const on = cur.items.includes(c.id);
        return `<button class="card" style="text-align:left;display:flex;justify-content:space-between;gap:8px;align-items:center;color:inherit;font:inherit;${on ? 'opacity:.7' : ''}" data-act="ltadd" data-v="${c.id}" ${on ? 'disabled' : ''}><span><b>${esc(c.title)}</b> <span class="muted">${TYPES[c.type].s} · ${esc(c.by || '')}</span></span><span>${on ? '✓ On list' : '+ Add'}</span></button>`;
      }).join('') + '<p class="note">Searching the sample catalog only.</p>'
    : '<p class="muted">No match in the sample catalog. The prototype can only add titles it has.</p>';
}
function vSaved() {
  const ls = allLists();
  let cur = ui.savedList === 'all' ? null : ls.find((l) => l.id === ui.savedList);
  if (!cur) ui.savedList = 'all';
  const ids = cur ? cur.items : savedUnion(),
    l = ids.map((id) => ITEM[id]).filter(Boolean);
  const custom = cur && cur.id !== 'saved';
  return `<section class="panel"><div><h2>Your lists</h2><p class="muted">Make lists for anything: “Want to read”, “Watch in the winter”. Add titles with Save to list on any pick. Lists are kept in this browser only.</p></div>
 <div class="row"><input id="mk-name" maxlength="40" placeholder="New list name, e.g. Want to read" aria-label="New list name" style="flex:1;min-width:180px;border:1px solid var(--line);background:var(--surface);border-radius:6px;padding:6px 9px"><button class="btn sm" data-act="mklist">Create list</button></div>
 <div class="row"><button class="chip" aria-pressed="${!cur}" data-act="savedlist" data-v="all">All saved · ${savedUnion().length}</button>${ls.map((x) => `<button class="chip" aria-pressed="${cur && cur.id === x.id}" data-act="savedlist" data-v="${x.id}">${esc(x.name)} · ${x.items.length}</button>`).join('')}</div>
 ${custom ? `<div class="row"><input id="listname" value="${esc(cur.name)}" maxlength="40" aria-label="List name"><button class="btn sm ghost" data-act="renamelist">Rename</button><button class="btn sm danger" data-act="dellist">${ui.confirm === 'dellist' ? 'Click again to delete this list' : 'Delete list'}</button></div>` : ''}
 ${cur ? `<div style="display:grid;gap:6px"><label>Add a title<input id="lt-q" type="search" autocomplete="off" placeholder="Start typing a title" value="${esc(ui.ltq || '')}"></label><div id="lt-res" style="display:grid;gap:6px">${ltHTML(cur)}</div></div>` : ''}
 ${
   l.length
     ? `<div class="grid">${l
         .map(
           (c) =>
             `<div class="card"><div>${chipT(c.type)}</div><h3><button class="linkbtn" data-act="open" data-v="${c.id}">${esc(c.title)}</button></h3><div class="muted">${esc(c.by)} · ${c.year}</div>${
               !cur
                 ? `<div class="row">${ls
                     .filter((x) => x.items.includes(c.id))
                     .map((x) => `<span class="tag">${esc(x.name)}</span>`)
                     .join('')}</div>`
                 : ''
             }<div class="row"><button class="btn sm" data-act="logthis" data-v="${c.id}">Log it</button><button class="btn sm ghost" data-act="pick" data-v="${c.id}">Lists…</button><button class="btn sm ghost" data-act="rmfrom" data-v="${c.id}">${cur ? 'Remove from list' : 'Remove from all'}</button><a class="btn sm ghost" style="text-decoration:none" target="_blank" rel="noopener" href="https://www.google.com/search?q=${encodeURIComponent(c.title + ' ' + c.by + ' ' + TYPES[c.type].s)}">Search the web</a></div></div>`,
         )
         .join('')}</div>`
     : '<p class="muted">Nothing here yet. Add a title above, or use “Save to list” on a pick on Home.</p>'
 }</section>`;
}

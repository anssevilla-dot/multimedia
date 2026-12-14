/* Sample clubs and their discussion picks. */
const CLUBMEM = ['maya', 'theo', 'priya', 'jonah', 'sam'];
function ensureClubSample() {
  if (S.clubs) return;
  S.clubs = [
    {
      id: 'c_sample',
      name: 'Gilmore Girls Club',
      owner: 'maya',
      members: ['maya', 'theo', 'priya'],
      pub: false,
      sample: true,
      now: ['t7'],
      next: ['b9', 'f18'],
    },
  ];
  try {
    const g = ITEM.t7 && planGoal({ itemId: 't7', through: 99 });
    if (g) {
      const d = planDraft();
      d.itemId = 't7';
      d.days = [false, true, false, true, false, false, false];
      d.from = today();
      const se = Math.min(epsDone('t7'), g.goal);
      S.plans.push({
        id: 'p_clubsample',
        club: 'c_sample',
        shared: [],
        by: 'maya',
        kind: 'show',
        sch: mkSch(d, g.goal, se, 'ep'),
        itemId: 't7',
        through: g.k,
        end: d.end,
        start: d.from,
        startEps: se,
        friend: null,
        fEps: 0,
      });
    }
  } catch (e) {}
  save();
}
const clubSel = (d) => {
  ensureClubSample();
  const cl = S.clubs || [];
  return `<div class="form"><label>Share with a club<select id="pl-club"><option value="">No club</option>${cl.map((c) => `<option value="${c.id}" ${d.club === c.id ? 'selected' : ''}>${esc(c.name)}</option>`).join('')}</select></label></div>${d.club ? '' : `<div><b>Or share with friends</b> <span class="note">(sample friends, simulated)</span><div class="row" style="flex-wrap:wrap;gap:10px">${PLAN_FRIENDS.map((f) => `<label style="display:flex;align-items:center;gap:8px"><input type="checkbox" id="pl-sh-${f}" ${(d.sh || []).includes(f) ? 'checked' : ''}>${esc(FRIENDS[f])}</label>`).join('')}</div></div>`}`;
};
function vClubProg(p) {
  const c = (S.clubs || []).find((x) => x.id === p.club),
    mem = c ? c.members.filter((m) => m !== 'me') : p.shared || [];
  if (!mem.length || !p.sch) return '';
  const U = schUnits(p),
    s = p.sch,
    t = today();
  let k = 0;
  s.dates.forEach((x) => {
    if (x <= t) k++;
  });
  const exp = k ? s.targets[k - 1] : s.base,
    per = Math.max(1, Math.round((U.T - s.base) / Math.max(1, s.dates.length)));
  const rows = [['You', U.D]].concat(
    mem.map((m) => {
      const h = [...m].reduce((a, ch) => a + ch.charCodeAt(0), 0);
      return [FRIENDS[m] || m, Math.max(0, Math.min(U.T, Math.round(exp + ((h % 5) - 2) * per)))];
    }),
  );
  return `<div class="card"><b>${esc(c ? c.name : 'Shared with friends')}: side by side</b> <span class="badge sample">others simulated</span><div style="display:grid;gap:8px;margin-top:8px">${rows.map(([n, v]) => `<div><div class="row between"><span>${esc(n)}</span><span class="note">${v} of ${U.T}</span></div><div style="height:8px;border-radius:99px;background:rgba(128,128,128,.25);overflow:hidden"><div style="height:100%;width:${Math.round((v / Math.max(1, U.T)) * 100)}%;background:var(--accent)"></div></div></div>`).join('')}</div><p class="note">Their progress is invented sample data. How others are doing never changes your own schedule; Adjust and Keep apply only to your copy.</p></div>`;
}
const DISC = [
  {
    id: 'd1',
    name: 'Sunday Page-Turners',
    owner: 'jonah',
    count: 48,
    blurb: 'Slow reads and cozy classics.',
    now: ['b9'],
    next: ['b7'],
  },
  {
    id: 'd2',
    name: 'Prestige TV Night',
    owner: 'priya',
    count: 112,
    blurb: 'One drama at a time, weekly episodes.',
    now: ['t5', 't3'],
    next: ['t6'],
  },
  {
    id: 'd3',
    name: 'Dystopia Book Club',
    owner: 'sam',
    count: 31,
    blurb: 'Hunger Games and beyond.',
    now: ['b11'],
    next: ['b3'],
  },
  {
    id: 'd4',
    name: 'Film Friday',
    owner: 'theo',
    count: 76,
    blurb: 'A film a week, any genre.',
    now: ['f2'],
    next: ['f8', 'f4'],
  },
  {
    id: 'd5',
    name: 'Podcast Commuters',
    owner: 'maya',
    count: 23,
    blurb: 'Shows to catch on the way to work.',
    now: ['p2'],
    next: ['p4'],
  },
];
const itTitle = (id) => (ITEM[id] ? ITEM[id].title : '');
const itTags = (id) =>
  ITEM[id]
    ? (ITEM[id].tags || []).filter((t) => t.indexOf('genre:') === 0).map((t) => t.slice(6))
    : [];
const canPlan = (id) => {
  const c = ITEM[id];
  return !!c && (c.type === 'book' || c.type === 'film' || (c.type === 'tv' && !!seasonsOf(id)));
};
const pickRow = (c, id, own, nxt) => {
  const it = ITEM[id];
  if (!it) return '';
  return `<div class="row between" style="gap:8px;align-items:center"><span style="min-width:0"><button class="linkbtn" data-act="open" data-v="${id}">${esc(it.title)}</button> <span class="note">${TYPES[it.type].s}</span></span><span class="row" style="gap:6px">${canPlan(id) ? (clubPlanFor(c, id, true) ? `<button class="btn sm ghost" data-act="clopenmine" data-v="${clubPlanFor(c, id, true).id}">In your Plans ›</button>` : clubPlanFor(c, id, false) ? `<button class="btn sm" data-act="cljoinpl" data-v="${c.id}|${id}">Join plan</button>` : `<button class="btn sm" data-act="clstart" data-v="${c.id}|${id}">Start a plan</button>`) : ''}${own ? `${nxt ? `<button class="btn sm ghost" data-act="clmv" data-v="${c.id}|${id}">Move to now</button>` : ''}<button class="btn sm ghost" data-act="clrm" data-v="${c.id}|${id}" aria-label="Remove ${esc(it.title)}">Remove</button>` : ''}</span></div>`;
};
function vClubCard(c) {
  const own = c.owner === 'me',
    pl = S.plans.filter((p) => p.club === c.id),
    ed = ui.clEdit === c.id,
    now = c.now || [],
    nx = c.next || [],
    cnt = c.count || c.members.length + 1;
  const opts = Object.values(ITEM)
    .map((x) => `<option value="${x.id}">${esc(x.title)} (${TYPES[x.type].s})</option>`)
    .join('');
  return `<div class="card"><div class="row between">${ed ? `<input id="cl-ren" value="${esc(c.name)}" maxlength="40" aria-label="Club name" style="min-width:0;flex:1"><button class="btn sm" data-act="clrensave" data-v="${c.id}">Save name</button>` : `<h3>${esc(c.name)}</h3>${own ? `<button class="btn sm ghost" data-act="clren" data-v="${c.id}">Rename</button>` : ''}`}</div>
 <p class="note">${own ? 'You own this club.' : 'Owned by ' + esc(FRIENDS[c.owner] || c.owner) + ' (simulated).'} ${cnt} member${cnt > 1 ? 's' : ''}${c.count ? '' : `: you${c.members.length ? ', ' + c.members.map((m) => esc(FRIENDS[m] || m)).join(', ') : ''}`}. <span class="badge ${c.pub ? '' : 'sample'}">${c.pub ? 'Public' : 'Private'}</span></p>
 ${own ? `<label style="display:flex;align-items:center;gap:8px"><input type="checkbox" id="cl-pub-${c.id}" ${c.pub ? 'checked' : ''}>Public: shows up in Discover (simulated)</label>` : ''}
 <div style="display:grid;gap:8px;margin-top:8px"><b>What we're on</b>${now.length ? now.map((id) => pickRow(c, id, own, false)).join('') : '<p class="note">Nothing picked yet.</p>'}
 <b>Up next</b>${nx.length ? nx.map((id) => pickRow(c, id, own, true)).join('') : '<p class="note">Nothing lined up yet.</p>'}</div>
 ${ui.clJoin && ui.clJoin.c === c.id ? vJoinPrev(c) : ''}
 ${own ? `<div class="form" style="margin-top:8px"><label>Add a pick<select id="cl-sel-${c.id}">${opts}</select></label></div><div class="row"><button class="btn sm" data-act="cladd" data-v="${c.id}|now">Add to what we're on</button><button class="btn sm ghost" data-act="cladd" data-v="${c.id}|next">Add to up next</button></div><p class="note">Several picks can be going at once. Members start their own plan from a pick, and each person keeps their own schedule.</p>` : '<p class="note">Only the owner changes the picks. You can start your own plan from any of them.</p>'}
 ${pl.length ? `<p>Plans in this club: ${pl.map((x) => esc(planName(x))).join(', ')}</p>` : '<p class="note">No plans shared in this club yet. Start one from a pick above, or choose this club when you create a plan.</p>'}
 ${ui.clMsg && ui.clMsg[0] === c.id ? `<p class="note" role="status">${esc(ui.clMsg[1])}</p>` : ''}
 <details style="margin-top:6px"><summary>Club chat <span class="badge sample">placeholder, not built</span></summary><p class="note">Chat is not part of this prototype. A real club chat is a go-live item that needs real accounts, moderation, and the ability to report and block people.</p><label>Message<input disabled placeholder="Chat is not available yet"></label></details>
 <div class="row" style="margin-top:6px"><button class="btn sm ghost" data-act="clshare" data-v="${c.id}">Share link</button><button class="btn sm ghost" data-act="clleave" data-v="${c.id}">${own ? 'Delete club' : 'Leave club'}</button></div></div>`;
}
function discMatch(q) {
  q = (q || '').trim().toLowerCase();
  const mine = (S.clubs || [])
    .filter((c) => c.pub && c.owner === 'me')
    .map((c) => ({
      id: c.id,
      name: c.name,
      owner: 'me',
      count: c.members.length + 1,
      blurb: 'Your public club.',
      now: c.now || [],
      next: c.next || [],
      mineC: true,
    }));
  return DISC.concat(mine).filter(
    (d) =>
      !q ||
      [
        d.name,
        d.blurb,
        ...d.now.map(itTitle),
        ...d.next.map(itTitle),
        ...d.now.concat(d.next).flatMap(itTags),
      ]
        .join(' ')
        .toLowerCase()
        .includes(q),
  );
}
function discHTML() {
  const joined = (id) => (S.clubs || []).some((c) => c.id === id || c.from === id),
    list = discMatch(ui.clDq);
  return list.length
    ? list
        .map(
          (d) =>
            `<div class="card"><div class="row between"><h3>${esc(d.name)}</h3><span class="badge sample">sample</span></div><p class="note">${d.mineC ? 'Yours' : 'Run by ' + esc(FRIENDS[d.owner] || d.owner)} · ${d.count} members</p><p>${esc(d.blurb)}</p><p class="note"><b>Watching or reading now:</b> ${d.now.map((id) => esc(itTitle(id))).join(', ') || 'nothing yet'}<br><b>Up next:</b> ${d.next.map((id) => esc(itTitle(id))).join(', ') || 'nothing yet'}</p>${d.mineC ? '' : `<div class="row"><button class="btn sm ${joined(d.id) ? 'ghost' : ''}" data-act="cljoin" data-v="${d.id}" ${joined(d.id) ? 'disabled' : ''}>${joined(d.id) ? 'Joined ✓' : 'Join'}</button></div>`}</div>`,
        )
        .join('')
    : '<p class="muted">No public clubs match that search.</p>';
}
function vClubs() {
  ensureClubSample();
  const cl = S.clubs;
  return `<section class="panel"><h2>Clubs</h2><p class="note">Clubs are simulated in this prototype. Members, club activity and progress are invented sample data. Real clubs would need accounts, invitations and privacy controls. One person can own several clubs, and a plan belongs to one club.</p>${cl.length ? cl.map(vClubCard).join('') : '<p class="muted">No clubs yet. Create one below.</p>'}
 <div class="card"><b>Start a club</b><div class="form"><label>Club name<input id="cl-new" maxlength="40" value="${esc(ui.clNew || '')}" placeholder="e.g. Sunday Book Circle"></label></div>${ui.clErr ? '<p class="bad" role="alert">Give the club a name first.</p>' : ''}<div class="row"><button class="btn" data-act="clnew">Create club</button></div></div></section>
 <section class="panel"><h2>Discover clubs</h2><p class="note">Sample public clubs, all invented. Joining is simulated and saved only in this browser. Search by title, genre or club name.</p><label>Search<input id="cl-dq" type="search" autocomplete="off" value="${esc(ui.clDq || '')}" placeholder="Try fantasy, Gilmore, film"></label><div id="cl-disc" style="display:grid;gap:10px;margin-top:10px">${discHTML()}</div></section>`;
}

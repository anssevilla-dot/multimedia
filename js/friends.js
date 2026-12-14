/* Sample friends (invented), their activity feed, taste match and the Pick together page. */
/* Sample friends are invented. They exist only to test whether friend activity helps discovery. */
const FRIENDS = { maya: 'Maya', theo: 'Theo', priya: 'Priya', jonah: 'Jonah', sam: 'Sam' };
const FEED = [
  ['maya', 'f2', 'finished', 4.5, '2h'],
  ['theo', 'b8', 'wants', null, '5h'],
  ['priya', 't8', 'finished', 4, '1d'],
  ['jonah', 'm9', 'finished', 5, '1d'],
  ['sam', 'p7', 'finished', 4.5, '2d'],
  ['maya', 'b4', 'started', null, '2d'],
  ['theo', 'f11', 'finished', 3.5, '3d'],
  ['priya', 'b7', 'wants', null, '3d'],
  ['jonah', 't9', 'started', null, '4d'],
  ['sam', 'f8', 'finished', 4, '5d'],
  ['maya', 'm10', 'finished', 4.5, '6d'],
  ['theo', 'p8', 'wants', null, '1w'],
];
const FV = {
  finished: {
    book: 'finished reading',
    film: 'watched',
    tv: 'finished watching',
    music: 'listened to',
    pod: 'listened to',
  },
  wants: {
    book: 'wants to read',
    film: 'wants to watch',
    tv: 'wants to watch',
    music: 'wants to hear',
    pod: 'wants to listen to',
  },
  started: {
    book: 'started reading',
    film: 'started watching',
    tv: 'started watching',
    music: 'started listening to',
    pod: 'started listening to',
  },
};
const RX = () => {
  const o = {};
  recs().forEach((x) => (o[x.c.id] = x));
  return o;
};
function vFriendsNew() {
  const items = FEED.filter((f) => f[2] === 'finished' && f[3] != null && ITEM[f[1]])
    .slice(0, 8)
    .map(([f, id, _a, rt]) => poster(ITEM[id], `${fLink(f)} · ★${rt}`));
  return railSec(
    'fnew',
    'New from friends',
    'Sample friends (invented). Shows what they recently finished and rated.',
    items,
    `<button class="btn sm ghost" data-act="tab" data-v="activity">All activity</button>`,
  );
}
function vFriendsNow() {
  const rx = RX();
  const cards = FEED.slice(0, 6)
    .map(([f, id, a, rt, w]) => {
      const c = ITEM[id],
        r = rec(id),
        x = rx[id],
        sv = isSaved(id);
      return `<div class="card"><div class="row">${fLink(f)}<span>${FV[a][c.type]}</span><span class="muted" style="margin-left:auto;font-size:12px">${w}</span></div>
  <div class="frow">${coverEl(c, { open: 1, mini: 1 })}<div style="display:grid;gap:4px;min-width:0"><h3><button class="linkbtn" data-act="open" data-v="${c.id}">${esc(c.title)}</button></h3><div class="muted">${esc(c.by)} · ${TYPES[c.type].s}</div>${rt != null ? `<div>Their rating: ★${rt}</div>` : ''}
  ${r && r.vlink ? vlBtn(r) : ''}<div class="note">${
    x
      ? 'Matches your taste: ' +
        esc(
          x.top
            .slice(0, 3)
            .map((t) => tn(t.t))
            .join(', '),
        )
      : r
        ? 'In your library: ' + STATUS[c.type][r.status]
        : 'No match with your profile yet.'
  }</div>
  <div class="row">${r ? '' : `<button class="btn sm ghost" data-act="logthis" data-v="${id}">Log it</button>`}<button class="btn sm ${sv ? '' : 'ghost'}" data-act="pick" data-v="${id}">${sv ? 'Saved ✓' : 'Save to list'}</button></div>${fbRow(fkey(f, id, a))}</div></div></div>`;
    })
    .join('');
  return `<section class="rail-sec"><h2>What your friends are consuming now</h2><div class="sub">Sample friends (invented). Your likes and comments are saved only in this browser and are not sent to anyone. A real version would need accounts, consent and privacy controls.</div><div class="feed-list">${cards}</div></section>`;
}
/* Invented sample ratings from the sample friends, newest first. Not real people. */
const ACT = [
  ['maya', 'f2', 4.5, '2h', 'Quietly devastating in the best way.', 0, '', 'TikTok'],
  ['priya', 't8', 4, '1d', 'Pure comfort viewing.', 0, '', 'Instagram'],
  ['jonah', 'm9', 5, '1d', '', 9, '[sample lyric, line 1]\n[sample lyric, line 2]'],
  ['sam', 'p7', 4.5, '2d', 'Could not stop at one episode.', 0, '', 'YouTube'],
  ['theo', 'f11', 3.5, '3d', 'Fun, a bit long in the middle.'],
  ['theo', 'm3', 4, '4d', 'Hard to describe, easy to replay.'],
  ['sam', 'f8', 4, '5d', ''],
  ['sam', 'm8', 4.5, '5d', '', 4, '[sample lyric, line 1]\n[sample lyric, line 2]'],
  [
    'maya',
    'm10',
    4.5,
    '6d',
    'On repeat all week.',
    8,
    '[sample lyric, line 1]\n[sample lyric, line 2]',
  ],
  ['priya', 'm1', 5, '1w', '', 6, ''],
  ['maya', 'm2', 5, '1w', '', 4, '[sample lyric, one line only]'],
  ['priya', 'b4', 4, '1w', 'Read it in one sitting.'],
  ['jonah', 'f3', 4.5, '1w', ''],
  ['theo', 'b8', 4, '1w', 'Slow start, worth it.'],
  ['maya', 'b3', 5, '2w', ''],
  ['jonah', 'm5', 4, '2w', 'Good start to finish.'],
  ['sam', 't5', 4.5, '2w', 'Needs an episode-by-episode chat.'],
  ['priya', 'm8', 5, '3w', '', 2, '[sample lyric, one line only]'],
  ['jonah', 'b11', 3.5, '3w', ''],
];
function vActivityMine() {
  const a = ui.act,
    v = revVis(),
    A = S.acct || {},
    L = myReviewed(a.fmt, 'all'),
    ini = esc((A.name || A.username || 'Y')[0].toUpperCase());
  const cards = L.map((r) => {
    const c = ITEM[r.itemId];
    return `<div class="card"><div class="row">${A.photo ? `<img class="avatar" src="${A.photo}" alt="" style="width:28px;height:28px">` : `<span class="av">${ini}</span>`}<b>You</b><span>${hasRev(r) ? 'reviewed' : 'rated'}</span><span class="muted" style="margin-left:auto;font-size:12px">${esc(fd(r.date))}</span></div>
 <div class="frow">${coverEl(c, { open: 1, mini: 1 })}<div style="display:grid;gap:4px;min-width:0"><h3><button class="linkbtn" data-act="open" data-v="${c.id}">${esc(c.title)}</button></h3><div class="muted">${esc(c.by)} · ${TYPES[c.type].s}</div>${r.rating != null ? `<div style="font-size:18px"><span style="color:var(--star)">★</span> <b>${r.rating}</b> <span class="muted" style="font-size:13px">/ 5</span></div>` : ''}${hasRev(r) ? `<div>“${esc(r.note)}”</div>` : ''}${vlBtn(r)}<div class="note">Visible to: ${v.txt}</div></div></div></div>`;
  }).join('');
  return `<section class="panel"><h2>Activity</h2>${actWho()}<p class="muted">Your own ratings and reviews, newest first, shown the way friends’ activity appears. Visible to: <b>${v.txt}</b> (change it under My profile, My reviews). Nobody else can see it yet.</p>
 <div class="row"><button class="chip" aria-pressed="${a.fmt === 'all'}" data-act="actfmt" data-v="all">All formats</button>${TK.map((t) => `<button class="chip" aria-pressed="${a.fmt === t}" data-act="actfmt" data-v="${t}">${dot(t)}${TYPES[t].l}</button>`).join('')}</div></section>
 <div class="feed-list">${cards || '<p class="muted">Nothing rated or reviewed in this format yet.</p>'}</div>`;
}
const actWho = () =>
  `<div class="row" role="group" aria-label="Whose activity"><button class="chip" aria-pressed="${ui.act.who !== 'mine'}" data-act="actwho" data-v="friends">Friends</button><button class="chip" aria-pressed="${ui.act.who === 'mine'}" data-act="actwho" data-v="mine">Mine</button></div>`;
function vActivity() {
  const a = ui.act;
  if (a.who === 'mine') return vActivityMine();
  const rx = RX();
  const list = ACT.filter(
    (x) =>
      ITEM[x[1]] &&
      (a.friend === 'all' || x[0] === a.friend) &&
      (a.fmt === 'all' || ITEM[x[1]].type === a.fmt),
  );
  const cards = list
    .map(([f, id, rt, w, rv, sn, ly, vl]) => {
      const c = ITEM[id],
        sName = sn && TRACKS[id] ? TRACKS[id][sn - 1] : '',
        r = rec(id),
        sv = isSaved(id),
        k = fkey(f, id, 'rated'),
        x = rx[id];
      return `<div class="card"><div class="row">${fLink(f)}<span>rated${sName ? ' a song' : ''}</span><span class="muted" style="margin-left:auto;font-size:12px">${w}</span></div>
  <div class="frow">${coverEl(c, { open: 1, mini: 1 })}<div style="display:grid;gap:4px;min-width:0"><h3><button class="linkbtn" data-act="open" data-v="${c.id}">${esc(sName || c.title)}</button></h3><div class="muted">${sName ? 'Song · ' + esc(c.title) + ' · ' + esc(c.by) : esc(c.by) + ' · ' + TYPES[c.type].s}</div><div style="font-size:18px"><span style="color:var(--star)">★</span> <b>${rt}</b> <span class="muted" style="font-size:13px">/ 5</span></div>${rv ? `<div>“${esc(rv)}”</div>` : ''}${vl ? `<div class="row"><span class="pill">▶ ${esc(vl)} video review</span><span class="note">Sample: no real video behind this</span></div>` : ''}${sName && ly ? `<figure class="lyq" style="margin-top:4px"><div class="note">♪ Favorite lyric</div><blockquote style="font-size:16px">${esc(ly)}</blockquote><figcaption>Placeholder text. Sample friends have no real lyrics.</figcaption></figure>` : ''}
  <div class="note">${
    r
      ? r.rating != null
        ? 'You rated it ★' + r.rating
        : 'In your library: ' + STATUS[c.type][r.status]
      : x
        ? 'Matches your taste: ' +
          esc(
            x.top
              .slice(0, 3)
              .map((t) => tn(t.t))
              .join(', '),
          )
        : 'Not in your library'
  }</div>
  <div class="row">${r ? '' : `<button class="btn sm ghost" data-act="logthis" data-v="${id}">Log it</button>`}<button class="btn sm ${sv ? '' : 'ghost'}" data-act="pick" data-v="${id}">${sv ? 'Saved ✓' : 'Save to list'}</button></div>${fbRow(k)}</div></div></div>`;
    })
    .join('');
  return `<section class="panel"><h2>Friend activity</h2>${actWho()}<p class="muted">What your friends rated recently, newest first. These friends are invented samples; likes and comments stay in this browser and are not sent to anyone. A real version would need accounts, consent and privacy controls.</p>
 <div class="row"><button class="chip" aria-pressed="${a.friend === 'all'}" data-act="actfriend" data-v="all">All friends</button>${Object.entries(
   FRIENDS,
 )
   .map(
     ([k, n]) =>
       `<button class="chip" aria-pressed="${a.friend === k}" data-act="actfriend" data-v="${k}">${n}</button>`,
   )
   .join('')}</div>
 <div class="row"><button class="chip" aria-pressed="${a.fmt === 'all'}" data-act="actfmt" data-v="all">All formats</button>${TK.map((t) => `<button class="chip" aria-pressed="${a.fmt === t}" data-act="actfmt" data-v="${t}">${dot(t)}${TYPES[t].l}</button>`).join('')}</div></section>
 <div class="feed-list">${cards || '<p class="muted">No ratings from these friends in that format yet.</p>'}</div>`;
}
/* Everything on a sample friend's page is invented sample content, except the overlap with you, which is computed from your own ratings. */
const fLink = (f) =>
  `<button class="linkbtn" data-act="friend" data-v="${f}" style="display:inline-flex;gap:6px;align-items:center;text-decoration:none"><span class="av">${FRIENDS[f][0]}</span><b style="text-decoration:underline;text-decoration-color:var(--line);text-underline-offset:3px">${FRIENDS[f]}</b></button>`;
const FRIEND_INFO = {
  maya: {
    bio: 'Sad songs, slow films, and one comfort show.',
    lists: [
      ['Fall favorites', ['f2', 'm8', 'b4']],
      ['Want to watch', ['f2', 'f9']],
    ],
  },
  theo: {
    bio: 'Fantasy first, everything else second.',
    lists: [
      ['Winter reading', ['b8', 'b10']],
      ['Watch with friends', ['f11', 'f12']],
    ],
  },
  priya: {
    bio: 'Period pieces and romance, in any format.',
    lists: [
      ['Austen, every version', ['b7', 'f13', 't10']],
      ['Cozy shows', ['t8', 't7']],
    ],
  },
  jonah: {
    bio: 'Albums first, always on shuffle.',
    lists: [
      ['Albums on repeat', ['m9', 'm3', 'm5']],
      ['Summer nights', ['f3', 'f7']],
    ],
  },
  sam: {
    bio: 'Podcasts for the commute, mysteries for the weekend.',
    lists: [
      ['Commute listens', ['p7', 'p1', 'p3']],
      ['Mystery night', ['f11', 't9', 'b2']],
    ],
  },
};
function vFriend() {
  const f = ui.friend,
    n = FRIENDS[f],
    info = FRIEND_INFO[f];
  if (!n) {
    ui.friend = null;
    return '';
  }
  const rated = ACT.filter((x) => x[0] === f && ITEM[x[1]]),
    avg = rated.length
      ? Math.round((rated.reduce((a, x) => a + x[2], 0) / rated.length) * 100) / 100
      : null;
  const now = FEED.filter((x) => x[0] === f && x[2] !== 'finished' && ITEM[x[1]]);
  const both = rated.filter((x) => rec(x[1]) && rec(x[1]).rating != null);
  const top = (FRIEND_TOP[f] || []).filter((id) => ITEM[id]);
  return `<section class="panel"><div class="row between"><button class="btn sm ghost" data-act="frclose">← Back</button><span class="row"><button class="btn sm ghost" data-act="copyfr" data-v="${f}">${ui.frCopied === f ? 'Link copied ✓' : 'Copy link'}</button><span class="badge sample">sample friend</span></span></div>
 <div class="row" style="gap:12px;flex-wrap:nowrap"><span class="av" style="width:56px;height:56px;font-size:24px;flex:none">${n[0]}</span><div style="min-width:0"><h2>${n}</h2><div class="muted">${esc(info.bio)}</div></div></div>
 ${(() => {
   const bp = blendPct([f]),
     a = bp.all;
   return `<div class="card" style="gap:6px"><div class="row between"><b>Taste match with you</b><span class="badge sample">sample friend</span></div>${
     a
       ? `<div><span class="num" style="font-size:34px;font-weight:700">${a.p}%</span> <span class="muted">overall</span></div><div class="bar" aria-hidden="true"><i style="width:${a.p}%"></i></div><div class="row">${TK.filter(
           (t) => bp.byType[t],
         )
           .map((t) => `<span class="chip">${dot(t)}${TYPES[t].l} ${bp.byType[t].p}%</span>`)
           .join('')}</div>`
       : '<p class="muted">Not enough finished and rated titles on both sides yet.</p>'
   }<p class="note">Counts what you each finished, your ratings and how often you repeated things, so a title one of you loved and the other disliked does not count as a match. ${n}’s side is invented sample data.</p><div class="row"><button class="btn sm" data-act="gopick" data-v="${f}">Pick something together</button></div></div>`;
 })()}
 <div class="row"><span><b>${rated.length}</b> recent ratings</span>${avg != null ? `<span>Average <b>★ ${avg}</b></span>` : ''}<span><b>${info.lists.length}</b> lists</span></div>
 <p class="note">Everything here is invented sample content. A real friend page would need accounts, consent and privacy controls, and would show only what that person chose to share.</p></section>
 ${railSec(
   'fr-top',
   'Favorites this year',
   '',
   top.map((id) => poster(ITEM[id], TYPES[ITEM[id].type].s)),
 )}
 <section class="panel"><h3>Recently rated</h3><div class="feed-list">${
   rated
     .map(([_f, id, rt, w, rv]) => {
       const c = ITEM[id],
         k = fkey(f, id, 'rated');
       return `<div class="card"><div class="row between"><span class="muted" style="font-size:12px">${w}</span><span><span style="color:var(--star)">★</span> <b>${rt}</b></span></div><div class="frow">${coverEl(c, { open: 1, mini: 1 })}<div style="display:grid;gap:4px;min-width:0"><h3><button class="linkbtn" data-act="open" data-v="${id}">${esc(c.title)}</button></h3><div class="muted">${TYPES[c.type].s}</div>${rv ? `<div>“${esc(rv)}”</div>` : ''}${fbRow(k)}</div></div></div>`;
     })
     .join('') || '<p class="muted">Nothing rated yet.</p>'
 }</div></section>
 ${now.length ? `<section class="panel"><h3>Reading, watching and wanting</h3>${now.map(([_f, id, a]) => `<div>${FV[a][ITEM[id].type]} <button class="linkbtn" data-act="open" data-v="${id}">${esc(ITEM[id].title)}</button></div>`).join('')}</section>` : ''}
 ${info.lists
   .map(([name, ids], i) =>
     railSec(
       'fr-l' + i,
       esc(name),
       `${ids.length} ${ids.length === 1 ? 'title' : 'titles'}`,
       ids.filter((id) => ITEM[id]).map((id) => poster(ITEM[id], TYPES[ITEM[id].type].s)),
       `<button class="btn sm ghost" data-act="saveall" data-v="${ids.join(',')}">Save all to list</button>`,
     ),
   )
   .join('')}
 <section class="panel"><h3>Titles you both rated</h3>${both.length ? both.map((x) => `<div><button class="linkbtn" data-act="open" data-v="${x[1]}">${esc(ITEM[x[1]].title)}</button> · you ★${rec(x[1]).rating}, ${n} ★${x[2]}</div>`).join('') : '<p class="muted">No overlap yet. Rate more titles and this fills in. This part uses your real ratings.</p>'}</section>`;
}
const friendRatings = (id) => FEED.filter((f) => f[1] === id && f[3] != null);
/* Sample friends only. A friend's taste here is built from a few invented ratings (their top picks and recent activity), so the blend is a demo of the idea, not real data about real people. */
function friendItems(f) {
  const m = {};
  (FRIEND_TOP[f] || []).forEach((id) => (m[id] = 5));
  ACT.filter((a) => a[0] === f).forEach((a) => {
    if (a[2] != null) m[a[1]] = Math.max(m[a[1]] || 0, a[2]);
  });
  return Object.entries(m)
    .filter(([id]) => ITEM[id])
    .map(([id, rating]) => ({ id, rating }));
}
function friendTags(f) {
  const o = {};
  friendItems(f).forEach(({ id, rating }) => {
    const w = (rating - 3) / 2;
    if (w <= 0) return;
    ITEM[id].tags.forEach((t) => {
      o[t] = (o[t] || 0) + w * (grp(t) === 'mood' ? 0.5 : 1);
    });
  });
  return o;
}
function friendFit(c, T) {
  const tg = c.tags;
  if (!tg.length) return 0;
  return tg.reduce((a, t) => a + (T[t] || 0), 0) / Math.sqrt(tg.length);
}
function friendBridges(c, f) {
  const out = [];
  friendItems(f).forEach(({ id, rating }) => {
    const it = ITEM[id];
    if (!it || id === c.id || id === c.album || rating < 4) return;
    const cross = it.type !== c.type,
      sh = it.tags.filter((t) => c.tags.includes(t) && !(cross && grp(t) === 'mood'));
    if (!sh.length) return;
    out.push({ it, rating, sh, cross });
  });
  return out.sort((a, b) => b.sh.length - a.sh.length || b.rating - a.rating).slice(0, 2);
}
const joinN = (a) =>
  a.length < 2 ? a[0] || '' : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1];
const tvec = (T) => {
  const o = {};
  Object.entries(T).forEach(([t, v]) => {
    if (v > 0 && grp(t) !== 'mood') o[t] = v;
  });
  return o;
};
const cosv = (a, b) => {
  let d = 0,
    x = 0,
    y = 0;
  for (const k in a) {
    x += a[k] * a[k];
    if (b[k]) d += a[k] * b[k];
  }
  for (const k in b) y += b[k] * b[k];
  return x && y ? d / Math.sqrt(x * y) : null;
};
/* Sample friend libraries. INVENTED for the demo: titles each sample friend has "finished", and titles they have "saved for later". They exist only so the taste match and saved overlap have something to compare. */
const FRIEND_LOG = {
  maya: [
    ['b3', 5, 2],
    ['b4', 4, 1],
    ['b6', 4.5, 1],
    ['f2', 4.5, 3],
    ['f9', 4.5, 1],
    ['f8', 4, 1],
    ['t4', 4, 1],
    ['t7', 3, 1],
    ['m10', 5, 60],
    ['m8', 5, 40],
    ['m6', 5, 25],
    ['m2', 5, 30],
    ['m1', 4, 12],
    ['p4', 4, 1],
    ['p6', 3.5, 1],
  ],
  theo: [
    ['b8', 5, 3],
    ['b10', 5, 4],
    ['b5', 4, 1],
    ['b14', 4, 2],
    ['f11', 5, 3],
    ['f5', 4, 1],
    ['f7', 3, 1],
    ['f10', 4.5, 1],
    ['t9', 4, 1],
    ['t2', 3.5, 1],
    ['m3', 4, 20],
    ['m5', 4.5, 15],
    ['p8', 5, 1],
    ['p2', 3, 1],
  ],
  priya: [
    ['b7', 5, 5],
    ['b4', 4, 1],
    ['b9', 4.5, 2],
    ['f13', 5, 4],
    ['f14', 4.5, 3],
    ['f1', 3, 1],
    ['t8', 5, 2],
    ['t10', 5, 3],
    ['t7', 4, 1],
    ['m7', 5, 50],
    ['m1', 5, 20],
    ['m8', 5, 35],
    ['p6', 4, 1],
    ['p2', 2, 1],
  ],
  jonah: [
    ['b11', 3.5, 1],
    ['b12', 3, 1],
    ['b5', 4, 1],
    ['f3', 4.5, 2],
    ['f6', 4, 1],
    ['f15', 3.5, 1],
    ['f12', 4, 2],
    ['t9', 5, 2],
    ['t6', 4.5, 1],
    ['t2', 4, 1],
    ['m9', 5, 45],
    ['m5', 5, 30],
    ['m4', 3.5, 10],
    ['p5', 4, 1],
    ['p1', 3, 1],
  ],
  sam: [
    ['b2', 5, 2],
    ['b1', 4, 1],
    ['b11', 3, 1],
    ['f8', 5, 3],
    ['f4', 4.5, 1],
    ['f12', 3.5, 1],
    ['t5', 4.5, 1],
    ['t3', 4, 1],
    ['m8', 4.5, 25],
    ['m3', 4, 18],
    ['p7', 5, 2],
    ['p1', 5, 3],
    ['p3', 4, 1],
  ],
};
const FRIEND_SAVED = {
  maya: ['f8', 'b7', 'f13', 'm9', 'p3'],
  theo: ['f4', 't5', 'b2', 'm1', 'p7'],
  priya: ['f2', 't4', 'b6', 'p4', 'm2'],
  jonah: ['f1', 't7', 'b1', 'p2', 'm2'],
  sam: ['f2', 'f9', 'b4', 't4', 'm1'],
};
/* Weight of one consumed title in the taste match: how much it was liked (rating, or a middle value if unrated) times how often it came back (times finished for books, films, TV and podcasts; plays for albums). More repeats count more, with diminishing returns. Titles rated 2 or lower count almost nothing, so one person loving what the other disliked does not make a match. */
const wOf = (type, rating, n) => {
  const rf = rating == null ? 0.5 : Math.max(0.05, (rating - 2) / 3),
    ff = type === 'music' ? (n ? 1 + Math.log2(1 + n / 4) : 1) : n > 1 ? 1 + Math.log2(n) : 1;
  return rf * ff;
};
const myLib = () =>
  S.records
    .filter((r) => r.status === 'done' && ITEM[r.itemId])
    .map((r) => {
      const it = ITEM[r.itemId];
      return {
        id: r.itemId,
        w: wOf(it.type, r.rating, it.type === 'music' ? r.detail && r.detail.plays : passes(r)),
      };
    });
const friendLib = (f) => {
  const m = {};
  (FRIEND_LOG[f] || []).forEach(([id, r, n]) => {
    if (ITEM[id]) m[id] = { r, n };
  });
  friendItems(f).forEach(({ id, rating }) => {
    if (ITEM[id]) m[id] = Object.assign(m[id] || { n: 1 }, { r: rating });
  });
  return Object.entries(m).map(([id, o]) => ({ id, w: wOf(ITEM[id].type, o.r, o.n) }));
};
const friendConsumed = (f) => friendLib(f).map((x) => x.id);
const myWant = () =>
  [
    ...new Set([
      ...savedUnion(),
      ...S.records.filter((r) => r.status === 'planned').map((r) => r.itemId),
    ]),
  ].filter((id) => ITEM[id]);
const friendWant = (f) => (FRIEND_SAVED[f] || []).filter((id) => ITEM[id]);
const wantBoth = (fs) => myWant().filter((id) => fs.every((f) => friendWant(f).includes(id)));
const cvec = (lib, type) => {
  const o = {};
  let n = 0;
  lib.forEach(({ id, w }) => {
    const it = ITEM[id];
    if (!it || (type && it.type !== type)) return;
    const tg = it.tags.filter((t) => grp(t) !== 'mood');
    if (!tg.length) return;
    n++;
    tg.forEach((t) => (o[t] = (o[t] || 0) + w));
  });
  return { o, n };
};
const ovl = (a, b) => {
  const sa = Object.values(a).reduce((x, y) => x + y, 0),
    sb = Object.values(b).reduce((x, y) => x + y, 0);
  if (!sa || !sb) return null;
  let m = 0;
  for (const k in a) if (b[k]) m += Math.min(a[k] / sa, b[k] / sb);
  return m;
};
/* Taste match: the prototype's own measure, built only from what each person has finished, watched, listened to or caught up on (never saved or planned titles). Each person's library becomes a count of genres and themes; each list becomes shares of the whole, and the match is how much of those shares the two people have in common (0 to 100, so identical libraries score 100). For a group it is the average over every pair. A format needs at least 2 titles from each person (3 for the overall number), otherwise it shows a dash. Spotify does not publish how its Blend number is made, so this is not that number. */
function blendPct(fs) {
  const sets = [myLib(), ...fs.map(friendLib)];
  const pairAvg = (idx, type) => {
    const vs = idx.map((i) => cvec(sets[i], type)),
      min = type ? 2 : 3;
    if (vs.some((v) => v.n < min)) return null;
    let t = 0,
      k = 0;
    for (let i = 0; i < vs.length; i++)
      for (let j = i + 1; j < vs.length; j++) {
        const c = ovl(vs[i].o, vs[j].o);
        if (c == null) return null;
        t += c;
        k++;
      }
    return { p: Math.round((t / k) * 100) };
  };
  const all = sets.map((x, i) => i);
  return {
    all: pairAvg(all, null),
    byType: Object.fromEntries(TK.map((t) => [t, pairAvg(all, t)])),
    per: fs.map((f, i) => ({ f, r: pairAvg([0, i + 1], null) })),
    n: sets.map((l) => cvec(l, null).n),
  };
}
function blend(fs, fmt) {
  const P = compute(),
    Ts = fs.map(friendTags),
    have = new Set(fs.flatMap(friendConsumed)),
    wb = new Set(wantBoth(fs)),
    out = [];
  const songs = () =>
    Object.keys(SONGTAGS).flatMap((id) =>
      (TRACKS[id] || [])
        .map((t, i) => i + 1)
        .filter((n) => songTags(id, n).length)
        .map((n) => songItem(id, n)),
    );
  const cand = CATALOG.filter((c) => fmt === 'any' || c.type === fmt).concat(
    fmt === 'music' ? songs() : [],
  );
  cand.forEach((c) => {
    if (!c.album) {
      const r = rec(c.id);
      if ((r && r.status !== 'planned') || have.has(c.id) || S.dismissed.includes(c.id)) return;
    } else {
      const p = (S.parts[c.album] || []).find((x) => x.track === c.n);
      if (p && p.rating != null) return;
    }
    const a = fitOf(c, P),
      bs = Ts.map((T) => friendFit(c, T)),
      sv = wb.has(c.id);
    if (!sv && (a <= 0.3 || bs.some((b) => b <= 0.3))) return;
    out.push({
      c,
      a,
      bs,
      saved: sv,
      score:
        Math.pow(
          bs.reduce((x, b) => x * Math.max(0.01, b), Math.max(0.01, a)),
          1 / (bs.length + 1),
        ) + (sv ? 10 : 0),
    });
  });
  return out.sort((x, y) => y.score - x.score);
}
function bothLoved(f) {
  return friendItems(f)
    .map((x) => ({ id: x.id, fr: x.rating, me: (rec(x.id) || {}).rating }))
    .filter((x) => x.me != null && x.me >= 4 && x.fr >= 4);
}
/* Why a pick fits everyone: titles you each rated 4+ that share tags with it, and tags the whole group leans toward. */
function whyBoth(c, fs) {
  const P = compute(),
    Ts = fs.map(friendTags),
    liked = {};
  fs.forEach((f) =>
    bothLoved(f).forEach((b) => {
      const it = ITEM[b.id];
      if (!it || b.id === c.id || b.id === c.album) return;
      const cross = it.type !== c.type,
        sh = it.tags.filter((t) => c.tags.includes(t) && !(cross && grp(t) === 'mood'));
      if (!sh.length) return;
      (liked[b.id] = liked[b.id] || { it, sh, who: [] }).who.push(FRIENDS[f]);
    }),
  );
  const L = Object.values(liked)
    .sort((a, b) => b.sh.length - a.sh.length || b.who.length - a.who.length)
    .slice(0, 2);
  const ov = c.tags.filter(
    (t) =>
      grp(t) !== 'mood' &&
      ((P.all[t] || {}).score || 0) > 0.3 &&
      Ts.every((T) => (T[t] || 0) > 0.3),
  );
  return { L, ov };
}
const frMap = (f) => {
  const m = {};
  (FRIEND_LOG[f] || []).forEach(([id, r, n]) => {
    if (ITEM[id]) m[id] = { r, n };
  });
  friendItems(f).forEach(({ id, rating }) => {
    if (ITEM[id]) m[id] = Object.assign(m[id] || { n: 1 }, { r: rating });
  });
  return m;
};
function vTgBreak(fs, t) {
  const myR = S.records.filter(
      (r) => r.status === 'done' && ITEM[r.itemId] && ITEM[r.itemId].type === t,
    ),
    vm = cvec(myLib(), t),
    L = TYPES[t].l.toLowerCase();
  const parts = fs
    .map((f) => {
      const nm = FRIENDS[f],
        fm = Object.entries(frMap(f)).filter(([id]) => ITEM[id].type === t),
        fids = fm.map(([id]) => id),
        vf = cvec(friendLib(f), t),
        ok = vm.n >= 2 && vf.n >= 2,
        sa = Object.values(vm.o).reduce((x, y) => x + y, 0),
        sb = Object.values(vf.o).reduce((x, y) => x + y, 0);
      const pc = ok ? ovl(vm.o, vf.o) : null;
      if (pc == null)
        return `<div class="card"><b>You and ${esc(nm)}: no number yet</b><p class="note">A percentage needs at least 2 finished ${L} from each of you. You have ${vm.n}, ${esc(nm)} has ${vf.n} (sample data).${vm.n < 2 ? ' Finish and log ' + (2 - vm.n) + ' more to see it.' : ''}</p></div>`;
      const common = Object.keys(vm.o)
        .filter((k) => vf.o[k])
        .map((k) => [k, Math.min(vm.o[k] / sa, vf.o[k] / sb)])
        .sort((a, b) => b[1] - a[1])
        .slice(0, 6)
        .map((x) => x[0]);
      const both = myR
        .filter((r) => fids.includes(r.itemId))
        .map(
          (r) =>
            `<li><button class="linkbtn" data-act="open" data-v="${r.itemId}">${esc(ITEM[r.itemId].title)}</button> <span class="note">you ${r.rating != null ? '★' + r.rating : 'unrated'}, ${esc(nm)} ${frMap(f)[r.itemId].r != null ? '★' + frMap(f)[r.itemId].r : 'unrated'}</span></li>`,
        )
        .join('');
      const theyLove = fm
        .filter(([id, o]) => o.r >= 4 && !rec(id))
        .slice(0, 3)
        .map(
          ([id, o]) =>
            `<li><button class="linkbtn" data-act="open" data-v="${id}">${esc(ITEM[id].title)}</button> <span class="note">${esc(nm)} ★${o.r}, not in your library</span></li>`,
        )
        .join('');
      const youLove = myR
        .filter((r) => r.rating >= 4 && !fids.includes(r.itemId))
        .slice(0, 3)
        .map(
          (r) =>
            `<li><button class="linkbtn" data-act="open" data-v="${r.itemId}">${esc(ITEM[r.itemId].title)}</button> <span class="note">you ★${r.rating}, not in ${esc(nm)}'s sample log</span></li>`,
        )
        .join('');
      return `<div class="card"><b>You and ${esc(nm)}: ${Math.round(pc * 100)}% for ${L}</b>
   <p class="note">What the number is built from: the genres and themes in the ${L} each of you finished, weighted by your ratings and how often you came back. The two profiles overlap by ${Math.round(pc * 100)}%. It is this prototype's own measure.</p>
   <div><div class="note">Genres and themes you share in ${L}</div>${common.length ? `<div class="row">${common.map((k) => `<span class="tag">${tn(k)}</span>`).join('')}</div>` : '<span class="muted">None stand out.</span>'}</div>
   ${both ? `<div><div class="note">Finished by both of you</div><ul style="margin:4px 0 0 18px;padding:0">${both}</ul></div>` : '<p class="note">You have not finished any of the same ' + L + '. The match comes from similar genres and themes.</p>'}
   ${theyLove ? `<div><div class="note">${esc(nm)} rated highly, you have not logged</div><ul style="margin:4px 0 0 18px;padding:0">${theyLove}</ul></div>` : ''}
   ${youLove ? `<div><div class="note">You rated highly, not in ${esc(nm)}'s log</div><ul style="margin:4px 0 0 18px;padding:0">${youLove}</ul></div>` : ''}
   <p class="note"><span class="badge sample">sample</span> ${esc(nm)}'s activity is invented for this demo.</p></div>`;
    })
    .join('');
  return `<div style="display:grid;gap:8px" role="region" aria-label="${TYPES[t].l} match breakdown"><h3>${TYPES[t].l}: why this match</h3>${parts}</div>`;
}
function vTogether() {
  const g = ui.tg,
    fs = g.friends,
    nm = fs.map((f) => FRIENDS[f]),
    who = joinN(nm),
    youWho = joinN(['you', ...nm]),
    Youwho = youWho[0].toUpperCase() + youWho.slice(1),
    many = fs.length > 1,
    P = compute(),
    Ts = fs.map(friendTags);
  const mine = Object.entries(P.all)
    .filter(([_t, v]) => v.score > 0.5)
    .map(([t]) => t);
  const shared = mine.filter((t) => grp(t) !== 'mood' && Ts.every((T) => T[t] > 0.5));
  const BL = blend(fs, g.fmt),
    L = BL.slice(0, g.fmt === 'any' ? 8 : 6),
    pct = blendPct(fs),
    wb = wantBoth(fs),
    wbL = wb.filter((id) => g.fmt === 'any' || ITEM[id].type === g.fmt);
  const both = bothLoved(fs[0]).filter((x) =>
    fs.every((f) => bothLoved(f).some((y) => y.id === x.id)),
  );
  const tagRow = (a) =>
    a.length
      ? `<div class="row">${a.map((t) => `<span class="tag">${tn(t)}</span>`).join('')}</div>`
      : '<div class="note">Not enough yet.</div>';
  const whyHtml = (c) => {
    const w = whyBoth(c, fs),
      tags = (a) => a.map((t) => `<span class="tag">${tn(t)}</span>`).join(' ');
    const parts = [
      ...w.L.map(
        (x) =>
          `<p>${esc(joinN(['You', ...x.who]))} both liked <button class="linkbtn" data-act="open" data-v="${x.it.id}">${esc(x.it.title)}</button>, and it shares ${tags(x.sh)} with this.</p>`,
      ),
      w.ov.length ? `<p>${many ? 'All of you' : 'You both'} lean toward ${tags(w.ov)}.</p>` : '',
    ].filter(Boolean);
    if (wb.includes(c.id))
      parts.unshift(`<p>${many ? 'All of you have' : 'You both have'} this saved.</p>`);
    return `<div class="why"><div class="note"><b>Why this fits</b></div>${parts.join('') || `<p class="muted">It fits each of your tastes on its own. No single shared title or tag stands out.</p>`}</div>`;
  };
  const card = (x) => {
    const c = x.c,
      song = !!c.album,
      al = song ? ITEM[c.album] : null,
      sv = !song && isSaved(c.id);
    return `<div class="card"><div class="row between">${chipT('music' === c.type ? 'music' : c.type)}<span class="note">${song ? 'song' : TYPES[c.type].s.toLowerCase()}</span></div>
  <h3>${song ? esc(c.title) : `<button class="linkbtn" data-act="open" data-v="${c.id}">${esc(c.title)}</button>`}</h3><div class="muted">${song ? `<button class="linkbtn" data-act="open" data-v="${al.id}">${esc(al.title)}</button> · ${esc(al.by)}` : `${esc(c.by)} · ${c.year}`}</div>
  ${whyHtml(c)}
  <div class="row">${song ? `<button class="btn sm" data-act="songrate" data-v="${al.id}|${c.n}">Rate it</button>${musicLinks(c.title + ' ' + al.by)}` : `<button class="btn sm" data-act="pick" data-v="${c.id}">${sv ? 'Saved ✓' : 'Save to list'}</button><button class="btn sm ghost" data-act="logthis" data-v="${c.id}">Log it</button><button class="btn sm ghost" data-act="dismiss" data-v="${c.id}">Not for me</button>`}</div></div>`;
  };
  const ids = L.filter((x) => !x.c.album).map((x) => x.c.id);
  const pk = g.pick && g.pick !== 'none' ? BL.find((x) => x.c.id === g.pick) : null;
  const pickHtml =
    g.pick === 'none'
      ? `<div class="note" aria-live="polite"><b>No pick yet.</b> Nothing fits ${many ? 'everyone' : 'both tastes'} in this format right now. Try another format, or rate a few more titles.</div>`
      : pk
        ? `<div aria-live="polite" style="display:grid;gap:8px"><div class="note"><b>Our pick for ${esc(youWho)}</b>, chosen from the top matches. It is not always the single top match, so you can ask again.</div>${card(pk)}</div>`
        : '';
  const pv = (r) => (r ? r.p + '%' : '–'),
    bt = pct.byType;
  return `<section class="panel"><h2>Pick together</h2><p class="muted">Find something you would all enjoy, a bit like a Spotify Blend but for books, films, shows, podcasts, albums and songs. Choose one or more friends and a format.</p>
 <div class="chg" role="note"><b>Simulated.</b> ${esc(who)} ${many ? 'are invented sample friends' : 'is an invented sample friend'}. Their libraries and saved lists are made up for this demo. A real blend would need them to have an account and agree to share, and it would use their real activity.</div>
 <div><div class="note">Friends (pick one or more)</div><div class="row">${Object.entries(FRIENDS)
   .map(
     ([k, n]) =>
       `<button class="chip" aria-pressed="${fs.includes(k)}" data-act="tgfriend" data-v="${k}">${n}</button>`,
   )
   .join('')}</div></div>
 <div class="row"><button class="chip" aria-pressed="${g.fmt === 'any'}" data-act="tgfmt" data-v="any">Anything</button>${TK.map((t) => `<button class="chip" aria-pressed="${g.fmt === t}" data-act="tgfmt" data-v="${t}">${dot(t)}${TYPES[t].l}</button>`).join('')}</div>
 <div class="row"><button class="btn" data-act="tgpick">${pk ? 'Pick another for us' : 'Pick for us'}</button><span class="note">Not sure? One tap picks something that fits ${many ? 'all of you' : 'both of you'}.</span></div>${pickHtml}</section>
 <section class="panel"><h3>${esc(Youwho)}</h3>
 <div class="row" style="align-items:baseline;gap:10px"><span style="font-size:34px;font-weight:800;line-height:1">${pv(pct.all)}</span><span class="muted">taste match${many ? ' across the group' : ''}</span></div>
 <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(72px,1fr));gap:8px">${TK.map((t) => `<button class="tg-tile" data-act="tgbk" data-v="${t}" aria-pressed="${ui.tgBk === t}" aria-label="${TYPES[t].l}: ${pv(bt[t])}. ${ui.tgBk === t ? 'Hide' : 'Show'} why" style="border:1px solid var(--line,#ccd);border-radius:10px;padding:8px"><div class="note">${TYPES[t].l}</div><b style="font-size:18px">${pv(bt[t])}</b><div class="note">${ui.tgBk === t ? 'Hide ▴' : 'Why ▾'}</div></button>`).join('')}</div>${ui.tgBk ? vTgBreak(fs, ui.tgBk) : ''}
 ${many ? `<div class="note">${pct.per.map((x) => `You and ${esc(FRIENDS[x.f])}: ${pv(x.r)}`).join(' · ')}</div>` : ''}
 <p class="note">Built from what each of you has finished, watched, listened to or caught up on. How much you liked it (your rating) and how often you came back to it (times finished, or plays for albums) both count, so a title one person loves and the other dislikes does not add to the match. Saved and planned titles are left out because they are not part of your taste yet. It compares genres and themes. A dash means someone has fewer than 2 titles in that format (3 for the overall number). Based on ${pct.n[0]} of your titles${fs.map((f, i) => ` and ${pct.n[i + 1]} of ${esc(FRIENDS[f])}’s`).join('')} (friends’ titles, ratings and repeats are sample data). This is my own calculation, not Spotify’s number.</p>
 <div><div class="note">Taste ${many ? 'all of you share' : 'you share'}</div>${tagRow(shared.slice(0, 8))}</div>
 ${
   both.length
     ? `<div><div class="note">${many ? 'Everyone' : 'You both'} rated these 4 or higher</div><div class="row">${both
         .map(
           (b) =>
             `<span class="row"><button class="linkbtn" data-act="open" data-v="${b.id}">${esc(ITEM[b.id].title)}</button><span class="note">you ★${b.me}${fs
               .map((f) => {
                 const y = bothLoved(f).find((z) => z.id === b.id);
                 return ', ' + esc(FRIENDS[f]) + ' ★' + y.fr;
               })
               .join('')}</span></span>`,
         )
         .join('')}</div></div>`
     : ''
 }
 </section>
 <section class="panel"><h3>Saved by ${many ? 'all of you' : 'you both'} <span class="badge sample">sample</span></h3>
 ${wbL.length ? `<p class="note">Titles ${many ? 'everyone' : 'you both'} saved for later. Only shared ones are shown, never anyone’s full list.</p><div class="grid">${wbL.map((id) => card({ c: ITEM[id] })).join('')}</div>` : `<p class="muted">Nothing saved by ${many ? 'all of you' : 'both of you'} yet${g.fmt === 'any' ? '' : ' in this format'}. When you ${many ? 'all' : 'both'} save the same title it shows up here and moves to the top of the picks. Friends’ saved lists are made up for this demo. Try saving <i>Station Eleven (series)</i> with Priya or Sam selected.</p>`}</section>
 <section class="panel"><div class="row between"><h3>Picks for ${many ? 'all of you' : 'both of you'}</h3>${ids.length ? `<button class="btn sm" data-act="tgsave">Save these as a list</button>` : ''}</div>
 <p class="note">Ranked by how well each pick fits everyone’s taste.</p>
 ${L.length ? `<div class="grid">${L.map(card).join('')}</div>` : '<p class="muted">Nothing fits everyone’s taste in this format right now. Try another format, fewer friends, or rate a few more titles.</p>'}</section>`;
}
const FRIEND_TOP = {
  maya: ['m10', 'm8', 'm6'],
  theo: ['b8', 'p8', 'f11'],
  priya: ['t8', 'b7', 'm7'],
  jonah: ['m9', 't9', 'm5'],
  sam: ['p7', 'f8', 'p1'],
};

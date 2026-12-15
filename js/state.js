/* App state: the saved library (S) in localStorage, sample seed data, lists, and the in-memory UI state (ui). */
const KEY = 'throughline-proto-v1';
const R = (itemId, status, rating, date, detail, stood) => ({
  id: 'r_' + itemId,
  itemId,
  status,
  rating,
  date,
  detail: detail || {},
  stood: stood || [],
  note: '',
  source: 'sample',
});
const SEED_START = {
  b1: '2026-02-03',
  b4: '2026-03-30',
  t5: '2026-10-12',
  t9: '2026-10-20',
  t8: '2026-11-01',
  b3: '2026-10-10',
};
const SEED_ROUNDS = { b4: [{ s: '2025-03-01', f: '2025-03-08' }] };
/* sample only: a book read twice */
const SEED_HIST = {
  f4: [{ rating: 2, on: '2025-05-30' }],
  b4: [{ rating: 3, watched: '2025-03-08' }],
};
/* sample only: one film whose rating changed after a rewatch */
const seed = () =>
  seed0().map((r) => {
    if (SEED_START[r.itemId]) r.started = SEED_START[r.itemId];
    if (SEED_ROUNDS[r.itemId]) r.rounds = SEED_ROUNDS[r.itemId].map((x) => Object.assign({}, x));
    if (SEED_HIST[r.itemId]) {
      r.history = SEED_HIST[r.itemId].map((x) => Object.assign({}, x));
      r.ratedOn = r.date;
    }
    return r;
  });
/* Rating history: a title keeps ONE current rating (the only one that counts in stats, taste and averages). When the rating changes, the earlier one is filed under history, never counted. */
const mkPast = (r) => {
  const rd = r.rounds || [],
    k = r.ratedPass != null ? r.ratedPass : rd.length;
  return rd.length > k && rd[k] && rd[k].f
    ? { rating: r.rating, watched: rd[k].f }
    : { rating: r.rating, on: r.ratedOn || r.date || today() };
};
/* a rating that was changed after a rewatch is grouped with the earlier watch it belonged to; otherwise it is filed by the date it was given */
const keepPast = (r, nv) => {
  if (r && r.rating != null && nv !== r.rating) {
    (r.history = r.history || []).push(mkPast(r));
    r.ratedOn = today();
    r.ratedPass = (r.rounds || []).length;
  } else if (r && r.rating == null && nv != null) {
    r.ratedOn = today();
    r.ratedPass = (r.rounds || []).length;
  }
};
/* Imported rating that differs from the one you have: newer dated rating becomes current (old one filed as history); older or undated one is filed as history only. */
const importRating = (ex, rt, dt) => {
  const okd = /^\d{4}-\d{2}-\d{2}$/.test(dt || ''),
    anchor = ex.ratedOn || ex.date || '';
  if (okd && dt > anchor) {
    keepPast(ex, rt);
    ex.rating = rt;
    ex.ratedOn = dt;
  } else {
    const h = (ex.history = ex.history || []);
    if (!h.some((x) => x.rating === rt && (x.on || '') === (okd ? dt : '') && !x.watched))
      h.push(okd ? { rating: rt, on: dt } : { rating: rt });
  }
  return 1;
};
/* Time per pass (books and shows only, and only when you gave a start date; never required). Typed-in earlier times have no dates, so they are not timed. */
const okD = (x) => /^\d{4}-\d{2}-\d{2}/.test(x || '');
const durTxt = (n) =>
  n < 1
    ? 'same day'
    : n === 1
      ? '1 day'
      : n < 21
        ? n + ' days'
        : n < 70
          ? 'about ' + Math.round(n / 7) + ' weeks'
          : 'about ' + Math.round(n / 30) + ' months';
const passTimes = (r) => {
  const o = [];
  (r.rounds || []).forEach((x) => {
    if (okD(x.s) && okD(x.f) && dayDiff(x.s.slice(0, 10), x.f.slice(0, 10)) >= 0)
      o.push({ s: x.s, f: x.f, n: dayDiff(x.s.slice(0, 10), x.f.slice(0, 10)) });
  });
  if (
    r.status === 'done' &&
    okD(r.started) &&
    okD(r.date) &&
    dayDiff(r.started.slice(0, 10), r.date.slice(0, 10)) >= 0
  )
    o.push({
      s: r.started,
      f: r.date,
      n: dayDiff(r.started.slice(0, 10), r.date.slice(0, 10)),
      cur: 1,
    });
  return o;
};
const timeLine = (r, t) => {
  if (t !== 'book' && t !== 'tv') return '';
  const L = passTimes(r);
  if (!L.length) return '';
  const v = t === 'book' ? 'Read' : 'Watched',
    n = L.length;
  let cmp = '';
  if (n >= 2) {
    const a = L[n - 2].n,
      b = L[n - 1].n;
    cmp =
      b < a
        ? 'Faster than the time before.'
        : b > a
          ? 'Slower than the time before.'
          : 'Same pace as the time before.';
  }
  return `<details class="past"><summary>${n === 1 ? v + ' in ' + durTxt(L[0].n) : 'How long each time took (' + n + ')'}</summary><ul style="opacity:1">${L.map((x, i) => `<li>${n > 1 ? 'Time ' + (i + 1) + ': ' : ''}<b>${durTxt(x.n)}</b> <span class="note">${fd(x.s)} to ${fd(x.f)}</span></li>`).join('')}</ul><p class="note">${cmp ? cmp + ' ' : ''}Only counted when you entered a start date. Times you typed in as earlier reads have no dates, so they are left out.</p></details>`;
};
const pastRatings = (r) => {
  const h = ((r && r.history) || [])
    .slice()
    .sort((a, b) => (b.watched || b.on || '').localeCompare(a.watched || a.on || ''));
  if (!h.length) return '';
  return `<details class="past"><summary>Past ratings (${h.length})</summary><ul>${h.map((x) => `<li><span class="pstar">★ ${x.rating}</span> <span class="note">${x.watched ? 'from when you finished it ' + fd(x.watched) : x.on ? 'rated ' + fd(x.on) : 'from an import, no date'}</span></li>`).join('')}</ul><p class="note">Only your latest rating counts in your stats and taste profile. Older ones are kept here for your own reference.</p></details>`;
};
const seed0 = () => [
  R('b1', 'done', 5, '2026-02-10', { format: 'Print' }, ['theme:memory', 'theme:friendship']),
  R('b4', 'done', 4, '2026-04-02', { format: 'E-book' }),
  R('b2', 'done', 3.5, '2026-06-14', { format: 'Audiobook' }),
  R('b3', 'progress', null, '2026-10-28', { format: 'Print', platform: 'Library or print' }),
  R('f3', 'done', 5, '2026-01-18', {}, ['theme:friendship', 'theme:nostalgia']),
  R('f1', 'done', 4.5, '2026-03-07'),
  R('f4', 'done', 4, '2026-05-22'),
  R('f6', 'done', 3, '2026-09-03'),
  R('f2', 'planned', null, null),
  R('t1', 'done', 5, '2026-07-30', { eps: 18 }),
  R('t2', 'done', 4, '2026-08-20', { eps: 34 }),
  R('t3', 'done', 4.5, '2026-10-05', { eps: 12 }),
  R('t5', 'progress', null, '2026-11-01', { eps: 9, platform: 'Apple TV+' }),
  R('t9', 'progress', null, '2026-11-05', { eps: 14, platform: 'Hulu' }),
  R('t8', 'progress', null, '2026-11-07', { eps: 6, platform: 'Netflix' }),
  R('m1', 'done', 5, '2026-03-20', { plays: 14 }),
  R('m2', 'done', 4.5, '2026-05-08', { plays: 9 }),
  R('m5', 'done', 3.5, '2026-08-11', { plays: 4 }),
  R('m4', 'done', 3, '2026-09-21'),
  R('p2', 'done', 5, '2026-06-02', { eps: 12 }),
  R('p1', 'done', 3.5, '2026-04-15', { eps: 20 }),
  R('p5', 'stopped', 2, '2026-07-09', { eps: 2 }),
];
/* Lists: "Saved for later" is the default list (S.saved). Custom lists live in S.lists. */
const DEFLIST = { id: 'saved', name: 'Saved for later' };
const allLists = () => [Object.assign({ items: S.saved }, DEFLIST), ...(S.lists || [])];
const getList = (id) => allLists().find((l) => l.id === id);
const isSaved = (id) => S.saved.includes(id) || (S.lists || []).some((l) => l.items.includes(id));
const savedUnion = () => [...new Set([...S.saved, ...(S.lists || []).flatMap((l) => l.items)])];
const addToList = (lid, ids) => {
  const l = getList(lid);
  if (!l) return;
  ids.forEach((i) => {
    if (ITEM[i] && !l.items.includes(i)) l.items.push(i);
  });
};
const removeFromList = (lid, ids) => {
  if (lid === 'saved') S.saved = S.saved.filter((x) => !ids.includes(x));
  else {
    const l = getList(lid);
    if (l) l.items = l.items.filter((x) => !ids.includes(x));
  }
};
const blank = () => ({
  v: 1,
  bk: { pages: {}, audio: {}, speed: null },
  lyrics: [],
  pw: { order: [], hidden: [] },
  onboarded: false,
  session: false,
  acct: null,
  prefs: { tags: [], moodByType: {} },
  records: [],
  extra: [],
  imports: {},
  rt: {},
  plans: [],
  saved: [],
  lists: [],
  covers: {},
  tagLib: [],
  parts: {},
  profile: { name: '', bio: '', links: {}, favs: {} },
  dismissed: [],
  over: {},
  batches: [],
  playKeys: [],
  spotify: { on: false, syncs: 0 },
  fam: 'balanced',
});
let S = blank(),
  canSave = true;
function load() {
  try {
    const j = localStorage.getItem(KEY);
    if (j) {
      S = Object.assign(blank(), JSON.parse(j));
    }
  } catch (e) {
    canSave = false;
  }
  S.imports = S.imports || {};
  S.rt = S.rt || {};
  S.lyrics = S.lyrics || [];
  S.pw = S.pw || { order: [], hidden: [] };
  S.bk = S.bk || { pages: {}, audio: {}, speed: null };
  if (!S.nfFix) {
    S.records.forEach((r) => {
      const d = r.detail || {};
      if (r.source === 'import' && d.epsFrom === 'netflix' && r.status === 'progress') {
        r.status = 'done';
      }
    });
    S.nfFix = 1;
  }
  S.plans = S.plans || [];
  S.extra = S.extra || [];
  S.extra.forEach((x) => {
    if (!ITEM[x.id]) {
      CATALOG.push(x);
      ITEM[x.id] = x;
    }
  });
  S.parts = S.parts || {};
  S.home = S.home || { order: [], hidden: [] };
  S.covers = S.covers || {};
  S.tagLib = S.tagLib || [];
  S.records.forEach((r) =>
    (r.ctags || []).forEach((t) => {
      if (!S.tagLib.includes(t)) S.tagLib.push(t);
    }),
  );
  S.lists = S.lists || [];
  S.profile = Object.assign({ name: '', bio: '', links: {}, favs: {} }, S.profile || {});
  S.profile.links = S.profile.links || {};
  S.profile.favs = S.profile.favs || {};
}
function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify(S));
    canSave = true;
  } catch (e) {
    canSave = false;
  }
  drawStatus();
}
const ui = {
  tab: 'recs',
  libType: 'all',
  libStatus: 'all',
  logQ: '',
  logType: 'all',
  editing: null,
  profType: 'all',
  recType: 'all',
  recCross: false,
  period: 'year',
  confirm: null,
  importMsg: null,
  share: null,
  pairFrom: null,
  libTag: null,
  qlog: null,
  qlogDone: null,
  epRate: null,
  qrate: null,
  fopen: null,
  cr: null,
  addRating: null,
  song: null,
  sel: {},
  friend: null,
  orgOpen: false,
  act: { friend: 'all', fmt: 'all', who: 'friends' },
  add: false,
  br: { grp: 'genre', cat: null, fmt: 'all', sort: 'taste' },
  tg: { friends: ['maya'], fmt: 'any', pick: null, seen: [] },
  hist: { by: 'year', open: {} },
  gen: {
    fmts: [],
    genres: [],
    mode: 'taste',
    skip: true,
    res: null,
    why: '',
    seen: [],
    n: 0,
    none: false,
  },
  prog: null,
  progBack: null,
  progLast: null,
  dfmt: [],
  ptab: 'overview',
  editProf: false,
  editFavs: false,
  trail: [],
  dtag: null,
  pick: null,
  savedList: 'all',
  renaming: false,
  vibe: null,
  contPlat: null,
  bw: null,
  pairType: 'all',
  pairCross: false,
  ob: { tags: [], mood: {}, start: 'sample' },
};
const rec = (id) => S.records.find((r) => r.itemId === id);

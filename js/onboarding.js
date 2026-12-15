/* Simulated sign-in, account page, and the taste intro shown to new users. */
const CAP = 5,
  RESERVED = [
    'admin',
    'throughline',
    'support',
    'help',
    'root',
    'test',
    'maya',
    'theo',
    'priya',
    'jonah',
    'sam',
  ];
const METHOD = { google: 'Google', apple: 'Apple', email: 'email' };
const unameErr = (u) =>
  !u
    ? ''
    : !/^[a-z0-9_]{3,20}$/.test(u)
      ? 'Use 3 to 20 letters, numbers or underscores.'
      : RESERVED.includes(u)
        ? 'That name is taken. Try another.'
        : '';
const freshAu = () => ({
  step: 'welcome',
  method: '',
  email: '',
  code: '',
  codeIn: '',
  username: '',
  name: '',
  photo: '',
  privacy: 'private',
  err: '',
  returning: false,
});
const freshIntro = () => ({
  i: 0,
  types: [],
  ty: null,
  genres: [],
  picks: {},
  gen: {},
  mood: {},
  themes: { theme: [], setting: [], style: [] },
  pg: {},
  open: null,
  start: 'sample',
  edit: false,
});
ui.au = freshAu();
ui.intro = freshIntro();
const capT = (l, v, cap = CAP) => {
  const i = l.indexOf(v);
  if (i >= 0) l.splice(i, 1);
  else if (l.length < cap) l.push(v);
};
const GENRES_OF = (ty) =>
  ty === 'music'
    ? MUSICG.map((g) => 'genre:' + g)
    : [
        ...new Set(
          CATALOG.filter((c) => c.type === ty).flatMap((c) =>
            c.tags.filter((t) => grp(t) === 'genre' && !isMG(t)),
          ),
        ),
      ].sort();
const iSteps = () => ['hello', 'media', 'taste', 'more', 'connect'];
function introFromPrefs() {
  const I = freshIntro(),
    P = S.prefs || {},
    src = P.intro;
  if (src) {
    Object.assign(I, JSON.parse(JSON.stringify(src)));
  } else {
    (P.tags || []).forEach((t) => {
      const g = grp(t);
      if (I.themes[g]) I.themes[g].push(t);
    });
    Object.entries(P.moodByType || {}).forEach(([ty, l]) => {
      I.mood[ty] = l.filter((t) => grp(t) === 'mood');
      I.gen[ty] = l.filter((t) => grp(t) === 'genre');
      if (l.length && !I.types.includes(ty)) I.types.push(ty);
    });
  }
  if (!I.genres || !I.genres.length) {
    I.genres = [
      ...new Set(
        [...(P.tags || []), ...Object.values(P.moodByType || {}).flat()].filter(
          (t) => grp(t) === 'genre',
        ),
      ),
    ];
  }
  I.start = 'keep';
  I.edit = true;
  I.i = 0;
  I.ty = null;
  return I;
}
function introFinish() {
  const I = ui.intro,
    th = I.themes,
    mb = {};
  TK.forEach((t) => {
    const l = [...(I.mood[t] || []), ...(I.gen[t] || [])];
    if (l.length) mb[t] = l;
  });
  I.types = TK.filter(
    (t) => (I.picks[t] || []).length || (I.gen[t] || []).length || (I.mood[t] || []).length,
  );
  S.prefs = {
    tags: [...I.genres, ...th.theme, ...th.setting, ...th.style],
    moodByType: mb,
    picks: TK.flatMap((t) =>
      (I.picks[t] || []).flatMap((k) =>
        t === 'music'
          ? CATALOG.filter((c) => c.type === 'music' && c.by === k).map((c) => c.id)
          : [k],
      ),
    ),
    intro: JSON.parse(
      JSON.stringify({
        types: I.types,
        picks: I.picks,
        genres: I.genres,
        gen: I.gen,
        mood: I.mood,
        themes: I.themes,
      }),
    ),
  };
  if (I.start !== 'keep') {
    const keep = S.records.filter((r) => r.source !== 'sample');
    if (I.start === 'sample') {
      const have = new Set(keep.map((r) => r.itemId));
      S.records = [...keep, ...seed().filter((r) => !have.has(r.itemId))];
    } else S.records = keep;
  }
  S.onboarded = true;
  ui.tab = 'recs';
  ui.add = I.start === 'empty' && !S.records.length;
  ui.intro = freshIntro();
  save();
}
function vAuth() {
  const a = ui.au,
    A = S.acct;
  const err = a.err ? `<p class="bad" role="alert">${esc(a.err)}</p>` : '';
  const back = (s) => `<button class="btn ghost" data-act="auback" data-v="${s}">Back</button>`;
  const sim =
    '<p class="note">Sign-in is <b>simulated</b>. No Google, Apple or email service is contacted, and the account exists only in this browser.</p>';
  let h = '';
  if (a.step === 'welcome') {
    if (A && !S.session) {
      h = `<h2>Welcome back, ${esc(A.name || A.username)}</h2><p class="muted">@${esc(A.username)}</p>
   <div class="stack"><button class="btn" data-act="aurelogin">Log in ${A.method === 'email' ? 'with an email code' : 'with ' + METHOD[A.method]} (simulated)</button></div>
   <p class="note">Want to try the sign-up screens again? Starting over deletes this browser’s library and taste.</p>
   <button class="btn ghost sm" data-act="replay">Replay sign-up and intro (keeps your library)</button> <button class="btn danger sm" data-act="delacct">${ui.confirm === 'delacct' ? 'Click again to confirm' : 'Delete this account and start over'}</button>`;
    } else {
      h = `<div class="brand"><span class="logo" aria-hidden="true"><i></i></span><h1>Throughline</h1></div><h2>Create your account</h2><p class="muted">Track what you love, understand your taste, and discover what comes next, across entertainment. New accounts are private by default.</p>
   <div class="stack"><button class="btn" data-act="auprov" data-v="google">Continue with Google</button><button class="btn" data-act="auprov" data-v="apple">Continue with Apple</button><button class="btn ghost" data-act="auemail">Continue with email</button></div>`;
    }
    h += `<p><button class="btn ghost sm" data-act="auhelp">Can’t get in?</button></p>${sim}`;
  } else if (a.step === 'email') {
    h = `<p class="note">Step 1 of 4</p><h2>Your email</h2><p class="muted">We’ll send a one-time code. There’s no password to remember.</p>${err}
  <label class="fld">Email address<input id="au-email" type="email" autocomplete="email" value="${esc(a.email)}"></label>
  <div class="row"><button class="btn" data-act="aumail">Send me a code</button>${back('welcome')}</div>${sim}`;
  } else if (a.step === 'code') {
    h = `<p class="note">Step 1 of 4</p><h2>Enter your code</h2><p class="muted">In a real app this code arrives in your inbox at <b>${esc(a.email)}</b>.</p>
  <div class="card"><span class="note">Demo only: your code is</span> <b class="mono" style="font-size:20px">${esc(a.code)}</b></div>${err}
  <label class="fld">6-digit code<input id="au-code" inputmode="numeric" autocomplete="one-time-code" maxlength="6" value="${esc(a.codeIn)}"></label>
  <div class="row"><button class="btn" data-act="aucode">Verify</button><button class="btn ghost" data-act="aumail">Send a new code</button>${back('welcome')}</div>${sim}`;
  } else if (a.step === 'username') {
    const u = (a.username || '').toLowerCase().trim(),
      er = unameErr(u);
    h = `<p class="note">Step 2 of 4 · ${a.method === 'email' ? 'Email verified (simulated)' : 'Signed in with ' + METHOD[a.method] + ' (simulated)'}</p><h2>Pick a username</h2><p class="muted">Your handle, unique to you. Letters, numbers and underscores.</p>${err}
  <label class="fld">Username<input id="au-user" autocapitalize="none" autocomplete="off" spellcheck="false" maxlength="20" value="${esc(a.username)}" aria-describedby="au-user-msg"></label>
  <p id="au-user-msg" aria-live="polite" class="${er ? 'bad' : 'good'}">${!u ? '' : er || '@' + esc(u) + ' is available.'}</p>
  <p class="note">Checked against a short made-up list of taken names. A real app checks a server.</p>
  <div class="row"><button class="btn" id="au-user-go" data-act="auuser" ${!u || er ? 'disabled' : ''}>Continue</button>${back('welcome')}</div>`;
  } else if (a.step === 'profile') {
    h = `<p class="note">Step 3 of 4</p><h2>Your profile</h2><p class="muted">The name people see. A photo is optional.</p>${err}
  <div class="row">${a.photo ? `<img class="avatar" src="${a.photo}" alt="Your profile photo">` : `<div class="avatar row" style="justify-content:center;font-size:28px" aria-hidden="true">${esc((a.name || a.username || '?')[0].toUpperCase())}</div>`}
  <label class="btn sm ghost" style="cursor:pointer">${a.photo ? 'Change photo' : 'Add a photo'}<input type="file" id="au-photo" accept="image/*" hidden></label>${a.photo ? '<button class="btn ghost sm" data-act="aunophoto">Remove</button>' : ''}</div>
  <label class="fld">Profile name<input id="au-name" maxlength="40" autocomplete="name" value="${esc(a.name)}" placeholder="${esc(a.username)}"></label>
  <p class="note">The photo is shrunk and kept in this browser only.</p>
  <div class="row"><button class="btn" data-act="auprof">Continue</button>${back('username')}</div>`;
  } else if (a.step === 'privacy') {
    const opts = [
      ['private', 'Private', 'Only you can see it.'],
      [
        'friends',
        'Friends only',
        'Saved for later: friends aren’t built yet, so nobody else can see anything.',
      ],
      ['public', 'Public', 'Saved for later: there are no public profiles in this prototype.'],
    ];
    const cur = opts.find((x) => x[0] === a.privacy) || opts[0];
    h = `<p class="note">Step 4 of 4</p><h2>Who can see your profile?</h2>
  <label class="fld">Profile visibility<select id="au-priv" aria-describedby="au-priv-msg">${opts.map(([v, t]) => `<option value="${v}" ${v === cur[0] ? 'selected' : ''}>${t}</option>`).join('')}</select></label>
  <p class="note" id="au-priv-msg">${cur[2]} You can change this later in Settings.</p>
  <div class="row"><button class="btn" data-act="aucreate">Create account</button>${back('profile')}</div>${sim}`;
  } else if (a.step === 'help') {
    h = `<h2>Can’t get in?</h2>
  <p><b>Email accounts</b> use a one-time code each time, so there is no password to forget. A real app would resend the code to your inbox.</p>
  <p><b>Google and Apple accounts</b> are recovered with Google or Apple, not with us.</p>
  <p><b>In this prototype</b>, the account is saved in this browser only. Clearing site data, or opening the page in another browser or device, means the account isn’t there, and you’d create a new one. That’s a limit of having no server, not something a real release would keep.</p>
  <div class="row">${back('welcome')}</div>`;
  }
  return `<section class="panel" style="max-width:520px;margin:0 auto">${h}</section>`;
}
function vAccount() {
  const A = S.acct || {},
    cb = (a, l) =>
      `<button class="btn danger sm" data-act="${a}">${ui.confirm === a ? 'Click again to confirm' : l}</button>`;
  const o = (v, t, d) =>
    `<label class="inline"><input type="radio" name="priv2" value="${v}" data-act="acpriv" ${(A.privacy || 'private') === v ? 'checked' : ''}> <span><b>${t}</b> <span class="note">${d}</span></span></label>`;
  return `<section class="panel"><h2>Your account</h2><p class="note">Simulated for this prototype: it lives in this browser only, with no server and no real Google, Apple or email sign-in.</p>
 <div class="row">${A.photo ? `<img class="avatar" src="${A.photo}" alt="Your profile photo">` : `<div class="avatar row" style="justify-content:center;font-size:28px" aria-hidden="true">${esc((A.name || A.username || '?')[0].toUpperCase())}</div>`}
 <div><b>${esc(A.name || '')}</b><div class="muted">@${esc(A.username || '')} · signed up with ${METHOD[A.method] || '—'}${A.created ? ' · ' + esc(fd(A.created)) : ''}</div></div></div>
 <h3>Who can see your profile</h3>${o('private', 'Private', 'Only you.')}${o('friends', 'Friends only', 'Saved; friends aren’t built yet.')}${o('public', 'Public', 'Saved; public profiles aren’t built yet.')}
 <h3>Date format</h3><p class="note">Automatic follows your device’s region (month first in the US, day first in much of Europe). Times like “2h ago” stay relative.</p><label class="fld" style="max-width:320px">Show dates as<select id="datefmt"><option value="auto" ${(S.dateFmt || 'auto') === 'auto' ? 'selected' : ''}>Automatic (${esc(fd('2026-11-11').replace(/^/, ''))} style)</option><option value="mdy" ${S.dateFmt === 'mdy' ? 'selected' : ''}>Month/day/year</option><option value="dmy" ${S.dateFmt === 'dmy' ? 'selected' : ''}>Day/month/year</option><option value="ymd" ${S.dateFmt === 'ymd' ? 'selected' : ''}>Year-month-day</option></select></label>
 ${vNotif()}
 ${vPal()}
 <h3>Celebration</h3><label class="inline"><input type="checkbox" id="celeb" ${S.celebrate === false ? '' : 'checked'}> <span>Show a short confetti burst when I finish something. It stays off if your device is set to reduce motion (you get a plain “Finished” note instead).</span></label>
 <h3>Taste intro</h3><p class="note">Change the titles, genres and moods you picked. Your library and imports stay as they are.</p><button class="btn ghost" data-act="editprefs">Redo the taste intro</button>
 <h3>Log out, replay or delete</h3><p class="note">Replaying clears the account and your taste picks so you can walk through sign-up and the taste intro again; your library and imports stay. Logging out keeps your data in this browser. Deleting removes the account, library, taste picks and imported data from this browser; there is nothing on a server to delete.</p>
 <div class="row"><button class="btn ghost" data-act="replay">Replay sign-up and intro</button><button class="btn ghost" data-act="logout">Log out</button>${cb('delacct', 'Delete my account and data')}</div></section>`;
}
function vIntro() {
  const I = ui.intro;
  if (I.busy)
    return `<section class="panel" style="max-width:520px;margin:0 auto;text-align:center"><div class="spin" aria-hidden="true"></div><h2>Generating your profile</h2><p class="muted" role="status">Reading your picks, finding patterns and lining up recommendations…</p></section>`;
  const steps = iSteps(I),
    s = steps[Math.min(I.i, steps.length - 1)],
    n = steps.length;
  const ctr = (k, nc) =>
    `<span class="note" aria-live="polite">${nc ? k + ' picked' : k + ' of ' + CAP}</span>`;
  let h;
  if (s === 'hello') {
    h = `<h2>Tell us a little bit about yourself</h2><p class="muted">A few quick taps: what you’re into, the genres you like, and a theme or two. It takes about a minute, and everything is optional.</p>
  <div class="row"><button class="btn" data-act="inext">Let’s go <span aria-hidden="true">→</span></button></div>`;
  } else if (s === 'media') {
    const entries = (ty) =>
      ty === 'music'
        ? [...new Set(CATALOG.filter((c) => c.type === 'music').map((c) => c.by))].map((a) => {
            const k = CATALOG.filter((c) => c.type === 'music' && c.by === a).length;
            return { key: a, title: a, sub: k + ' album' + (k > 1 ? 's' : '') + ' in the sample' };
          })
        : CATALOG.filter((c) => c.type === ty).map((c) => ({
            key: c.id,
            title: c.title,
            sub:
              [c.by && c.by !== 'Unknown' ? c.by : '', c.year || ''].filter(Boolean).join(' · ') ||
              'From your import',
          }));
    const cnt = (t) => (I.picks[t] || []).length;
    const ty = I.ty;
    let body = '';
    if (ty) {
      const items = entries(ty),
        N = items.length,
        per = Math.min(12, N),
        off = N > 12 ? ((I.pg[ty] || 0) * 12) % N : 0;
      const show = Array.from({ length: per }, (_, k) => items[(off + k) % N]),
        sel = I.picks[ty] || [];
      const what = ty === 'music' ? 'artists' : TYPES[ty].l.toLowerCase();
      body = `<div class="card" style="margin-top:12px"><h3>${TYPES[ty].l}: tap ${ty === 'music' ? 'artists you’re' : 'what you’re'} into</h3>
   <p class="muted">Pick up to ${CAP}, or none. Leaving one untapped doesn’t mean you dislike it.</p><p>${ctr(sel.length)}</p>
   <div class="pk">${show
     .map((c) => {
       const on = sel.includes(c.key);
       return `<button class="pkb" aria-pressed="${on}" data-act="ipick" data-ty="${ty}" data-v="${esc(c.key)}" ${!on && sel.length >= CAP ? 'disabled' : ''}><b>${on ? '✓ ' : ''}${esc(c.title)}</b><span>${esc(c.sub)}</span></button>`;
     })
     .join('')}</div>
   ${N > 12 ? `<p><button class="btn ghost sm" data-act="ipage" data-v="${ty}">Show me different ones</button></p>` : `<p class="note">That’s all ${N} ${what} in the sample catalog. A fuller catalog would show 12 at a time.</p>`}</div>`;
    }
    h = `<h2>Tell us what you’re into</h2><p class="muted">Open a format and tap what you like. Skip the ones you don’t use: a format you never open counts as one you don’t use.</p>
  <div class="row">${TK.map((t) => {
    const k = cnt(t);
    return `<button class="chip" aria-pressed="${I.ty === t}" aria-expanded="${I.ty === t}" data-act="itype" data-v="${t}">${dot(t)} ${TYPES[t].l}${k ? ' · ' + k : ''}</button>`;
  }).join('')}</div>${body}
  <div class="row" style="margin-top:12px"><button class="btn ghost" data-act="iback">Back</button><button class="btn ghost" data-act="iskip">Skip ahead</button><button class="btn" data-act="inext">${I.ty === TK[TK.length - 1] ? 'Next' : 'Next: ' + TYPES[TK[I.ty ? TK.indexOf(I.ty) + 1 : 0]].l}</button></div>`;
  } else if (s === 'taste') {
    const allG = [...new Set(TK.flatMap(GENRES_OF))].sort(),
      th = I.themes;
    h = `<h2>Genres and themes</h2><p class="muted">Tap what you like. These apply across every format, so you only pick comedy once. Pick as many as you like.</p>
  <h3>Genres</h3><p>${ctr(I.genres.length, 1)}</p><div class="row">${allG.map((t) => `<button class="chip" aria-pressed="${I.genres.includes(t)}" data-act="igenre" data-v="${t}">${tn(t)}</button>`).join('')}</div>
  <h3>Themes</h3><p class="note">A nostalgic story can be a book, a show or a song.</p><p>${ctr(th.theme.length, 1)}</p><div class="row">${TAGS_OF(
    'theme',
  )
    .map(
      (t) =>
        `<button class="chip" aria-pressed="${th.theme.includes(t)}" data-act="itheme" data-g="theme" data-v="${t}">${tn(t)}</button>`,
    )
    .join('')}</div>
  <div class="row" style="margin-top:12px"><button class="btn ghost" data-act="iback">Back</button><button class="btn" data-act="inext">Next</button></div>`;
  } else if (s === 'more') {
    h = `<h2>Want to share more?</h2><p class="muted">Get more specific in your account settings whenever you like. Your taste page shows what we concluded and why, and you can correct it.</p>
  <div class="row"><button class="btn" data-act="inext">Connect your accounts <span aria-hidden="true">→</span></button><button class="btn ghost" data-act="iback">Back</button></div>`;
  } else {
    const row = (id, name, sub, body) =>
      `<div class="svc"><div><b>${name}</b><div class="note">${sub}</div></div><button class="btn sm ${I.open === id ? '' : 'ghost'}" data-act="iopen" data-v="${id}" aria-expanded="${I.open === id}">${body}</button></div>`;
    const fileRow = (id, inp, help, sample, label) =>
      I.open === id
        ? `<div class="card">${help}<div class="row"><label class="btn sm ghost" style="cursor:pointer">${label}${inp}</label>${fnote(sample.f)}<button class="btn ghost sm" data-act="${sample.a}">Use a sample file instead</button></div></div>`
        : '';
    const info = (id, t) =>
      I.open === id ? `<div class="card"><p class="note">${t}</p></div>` : '';
    h = `<h2>Connect your accounts</h2><p class="muted">Bring in what you’ve already watched, read and heard so you don’t log it by hand. Getting a file from a service can take a few minutes, and some services take longer, so you can also do this later.</p>
  ${row('sp', 'Spotify', 'File import works; live sync is simulated', 'Connect')}${fileRow('sp', '<input type="file" id="spfiles" accept=".json,application/json" multiple hidden aria-label="Choose Spotify history JSON files">', '<p class="note">Request “Extended streaming history” on your Spotify privacy page, then add the JSON files.</p>', { f: 'spfiles', a: 'samplesp' }, 'Choose files')}
  ${row('am', 'Apple Music', 'Coming later', 'Details')}${info('am', 'Apple lets you request a copy of your data at privacy.apple.com. What’s included and how long it takes varies by country, and I haven’t confirmed the play-history file’s format, so import isn’t built yet.')}
  ${row('nf', 'Netflix', 'File import works', 'Connect')}${fileRow('nf', '<input type="file" id="nffile" accept=".csv,text/csv" hidden aria-label="Choose a Netflix viewing activity CSV">', '<p class="note">On Netflix: Account → Profiles → Viewing activity → Download all. Add the CSV here. Netflix has no official app connection, and this prototype never asks for your Netflix password.</p>', { f: 'nffile', a: 'samplenf' }, 'Choose file')}
  ${row('lb', 'Letterboxd', 'File import works', 'Connect')}${fileRow('lb', '<input type="file" id="csvfile" accept=".csv,text/csv" hidden aria-label="Choose a Letterboxd CSV file">', '<p class="note">In Letterboxd: Settings → Data → Export, then add ratings.csv or diary.csv.</p>', { f: 'csvfile', a: 'samplecsv' }, 'Choose file')}
  ${row('gr', 'Goodreads', 'File import works', 'Connect')}${fileRow('gr', '<input type="file" id="grfile" accept=".csv,text/csv" hidden aria-label="Choose a Goodreads export CSV">', '<p class="note">On the Goodreads website: My Books → Import and export → Export Library, then add the CSV.</p>', { f: 'grfile', a: 'samplegr' }, 'Choose file')}
  ${row('pv', 'Prime Video', 'Coming later', 'Details')}${info('pv', 'Amazon lets you request your data under Account → Data and privacy → Request your data. Outside guides say it includes viewing history, but I haven’t confirmed the format, so import isn’t built yet.')}
  ${row('dp', 'Disney+', 'Coming later', 'Details')}${info('dp', 'I couldn’t confirm that Disney+ offers a downloadable viewing history, so nothing is promised here yet.')}
  ${MORE.map((m) => row(m[0], m[1], 'Coming later', 'Details') + info(m[0], m[2])).join('')}
  ${row('yt', 'YouTube', 'Coming later', 'Details')}${info('yt', 'Would use Google sign-in with its own approval process. Not built in this prototype.')}
  ${
    I.start === 'keep'
      ? ''
      : `<h3>Start your library with</h3>
  <label class="inline"><input type="radio" name="start" value="sample" data-act="istart" ${I.start === 'sample' ? 'checked' : ''}> Sample activity: 20 invented entries so you can see the profile, recap and recommendations work (marked “Sample activity”). Anything you imported stays.</label>
  <label class="inline"><input type="radio" name="start" value="empty" data-act="istart" ${I.start === 'empty' ? 'checked' : ''}> Only what I imported or log myself</label>`
  }
  <div class="row" style="margin-top:12px"><button class="btn ghost" data-act="iback">Back</button><button class="btn ${Object.keys(S.imports || {}).length ? '' : 'ghost'}" data-act="ifinish">${Object.keys(S.imports || {}).length ? 'Done' : 'Connect later'}</button></div>`;
  }
  const bar =
    s === 'hello'
      ? ''
      : `<div class="steps" style="margin-bottom:8px">Step ${Math.min(I.i, n - 1)} of ${n - 1}</div>`;
  return `<section class="panel" style="max-width:760px;margin:0 auto">${bar}${h}</section>`;
}

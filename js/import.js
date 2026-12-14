/* Data & sources page and importers (Letterboxd/CSV, Goodreads, Spotify, Netflix). */
const fnote = (id) => {
  const m = (S.imports || {})[id];
  return m
    ? `<span class="note" style="color:var(--ink)"><b aria-hidden="true">✓</b> Imported: ${esc(m.name)} · ${esc(m.on)}${m.sample ? ' (sample)' : ''}</span>`
    : '';
};
/* Record that a file was read, but only if the importer did not reject it. */
function markImp(id, name, sample) {
  const t = (ui.importMsg && ui.importMsg.title) || '';
  if (/^(File not recognized|Nothing imported)/.test(t)) return;
  (S.imports = S.imports || {})[id] = { name, on: today(), sample: !!sample };
  save();
}
const SAMPLE_CSV =
  'Date,Name,Year,Letterboxd URI,Rating\n2026-10-20,Past Lives,2023,,4.5\n2026-09-12,The Grand Budapest Hotel,2014,,4.25\n2026-01-18,Stand by Me,1986,,5\n2026-08-02,Parasite,2019,,5\n';
const SAMPLE_NF =
  'Profile Name,Start Time,Duration,Title,Device Type,Country\nSample,2026-10-02 20:15:00,00:52:10,"Stranger Things: Season 4: Chapter One: The Hellfire Club",Smart TV,US\nSample,2026-10-10 21:00:00,00:58:00,"Bridgerton: Season 1: Diamond of the First Water",Smart TV,US\nSample,2026-10-11 21:10:00,00:55:00,"Bridgerton: Season 1: Shock and Delight",Smart TV,US\nSample,2026-10-11 20:55:00,00:00:20,"Bridgerton: Season 1: Trailer",Browser,US\nSample,2026-10-14 19:30:00,00:45:00,"Tiger King: Season 1: Not Your Average Joe",Smart TV,US\n';
function sampleSpotify() {
  const E = [],
    mk = (album, artist, track, n, day, ms) => {
      for (let i = 0; i < n; i++)
        E.push({
          ts:
            '2026-10-' +
            String(day + (i % 9)).padStart(2, '0') +
            'T' +
            String(8 + (i % 12)).padStart(2, '0') +
            ':' +
            String(10 + i) +
            ':00Z',
          ms_played: ms,
          master_metadata_track_name: track,
          master_metadata_album_artist_name: artist,
          master_metadata_album_album_name: album,
          spotify_track_uri: 'spotify:track:sample-' + norm(track),
        });
    };
  mk('Currents', 'Tame Impala', 'The Less I Know the Better', 9, 1, 215000);
  mk('Currents', 'Tame Impala', 'Let It Happen', 6, 2, 420000);
  mk('In Rainbows', 'Radiohead', 'Nude', 7, 3, 255000);
  mk('the record', 'boygenius', 'Not Strong Enough', 8, 4, 226000);
  mk('Folklore', 'Taylor Swift', 'cardigan', 5, 5, 239000);
  mk('Some Album Not In The Sample Catalog', 'Another Artist', 'Track', 6, 6, 200000);
  E.push({
    ts: '2026-10-20T10:00:00Z',
    ms_played: 12000,
    master_metadata_track_name: 'Nude',
    master_metadata_album_artist_name: 'Radiohead',
    master_metadata_album_album_name: 'In Rainbows',
    spotify_track_uri: 'spotify:track:sample-short',
  });
  E.push({
    ts: '2026-10-21T10:00:00Z',
    ms_played: 1800000,
    episode_name: 'Sample episode',
    episode_show_name: 'Sample show',
    spotify_episode_uri: 'spotify:episode:sample',
  });
  return JSON.stringify(E);
}
function vData() {
  const by = {};
  S.records.forEach((r) => (by[r.source] = (by[r.source] || 0) + 1));
  const cb = (a, l) =>
    `<button class="btn danger sm" data-act="${a}">${ui.confirm === a ? 'Click again to confirm' : l}</button>`;
  const m = ui.importMsg,
    sp = S.spotify || {};
  return `<section class="panel"><h2>Connections and imports</h2><p class="muted">Past activity and current activity are handled separately, the way stats.fm does it: history comes from a file you request, and new plays come from a live connection. This prototype never contacts Spotify, Netflix or any other service, so the live parts are simulated and labeled.</p>
 <div class="card"><div class="row between"><h3>Spotify</h3><span class="badge ${sp.on ? 'sample' : ''}">${sp.on ? 'Connected (simulated) since ' + esc(sp.since || '') : 'Not connected'}</span></div>
 <p class="note"><b>Past listening:</b> request “Extended streaming history” from your Spotify privacy page, then upload the JSON files here (you can pick several at once). This part is real and works on your own file. Only albums in the sample catalog are matched. A play is counted when 30 seconds or more were played; that threshold is my assumption, because Spotify’s page does not define what counts as a play.</p>
 <div class="row"><label class="btn sm ghost" style="cursor:pointer">Choose files<input type="file" id="spfiles" accept=".json,application/json" multiple aria-label="Choose Spotify history JSON files" hidden></label>${fnote('spfiles')}<button class="btn ghost sm" data-act="samplesp">Use a sample file instead</button></div>
 <p class="note"><b>Current listening:</b> a real connection reads the Spotify API’s recently-played list, which returns at most the last 50 tracks, so an app has to check on a schedule and remember what it already counted. stats.fm says it refreshes about every 100 minutes after your first import. Under Spotify’s 2026 rules, a new app in Development Mode serves 5 named users and its owner needs Premium; wider access needs Spotify’s approval. So this button is a simulation.</p>
 <div class="row">${sp.on ? `<button class="btn sm" data-act="spsync">Sync now (simulated)</button><button class="btn ghost sm" data-act="spdisc">Disconnect</button>` : `<button class="btn sm" data-act="spconnect">Connect Spotify (simulated)</button>`}${sp.on ? `<span class="note">${sp.syncs || 0} simulated sync${(sp.syncs || 0) === 1 ? '' : 's'} so far</span>` : ''}</div></div>
 <div class="card"><h3>Netflix <span class="badge">file import works</span></h3>
 <p class="note">Netflix closed its public API in 2014 and offers no official connection for apps. What exists is the viewing-activity file you download from your own account (Account → Viewing activity → Download all). It records that something was played, not whether you finished it or liked it, so imported shows arrive as “Watching” with no rating. Column names vary between exports; this reads Title plus a date column.</p>
 <div class="row"><label class="btn sm ghost" style="cursor:pointer">Choose file<input type="file" id="nffile" accept=".csv,text/csv" aria-label="Choose a Netflix viewing activity CSV" hidden></label>${fnote('nffile')}<button class="btn ghost sm" data-act="samplenf">Use a sample file instead</button></div></div>
 <div class="card"><h3>Letterboxd export file <span class="badge">works</span></h3>
 <p class="note">In Letterboxd, Settings → Data → Export, then upload <span class="mono">ratings.csv</span> or <span class="mono">diary.csv</span>. Letterboxd has no public API yet (developers with a specific project can email them to ask for beta access), so the file is the route for now. Expected columns: Date, Name, Year, Rating.</p>
 <div class="row"><label class="btn sm ghost" style="cursor:pointer">Choose file<input type="file" id="csvfile" accept=".csv,text/csv" aria-label="Choose a Letterboxd CSV file" hidden></label>${fnote('csvfile')}<button class="btn ghost sm" data-act="samplecsv">Use a sample file instead</button></div></div>
 <div class="card"><h3>Goodreads export file <span class="badge">works</span></h3>
 <p class="note">Goodreads retired its API in 2020, so the file is the route. On the Goodreads website (desktop): My Books → Import and export → Export Library, then upload the CSV. Goodreads’ terms exclude automated data gathering, so this prototype does not read profile pages or links. Columns used: Title, Author, My Rating, Date Read, Exclusive Shelf. Those names are from memory and from a third-party guide, so check them against a real export. Ratings of 0 mean “not rated.”</p>
 <div class="row"><label class="btn sm ghost" style="cursor:pointer">Choose file<input type="file" id="grfile" accept=".csv,text/csv" aria-label="Choose a Goodreads export CSV" hidden></label>${fnote('grfile')}<button class="btn ghost sm" data-act="samplegr">Use a sample file instead</button></div></div>
 <div class="card"><div class="row between"><h3>YouTube</h3><span class="badge">Not available in this prototype</span></div>
 <p class="note">Google offers an official sign-in for YouTube, where you approve access on Google’s own page and this app never sees your password. Using it needs a Google developer project, a small server to keep the secret key private, and probably Google’s app review (I have not read their requirements). None of that exists here, so there is no button to press.</p></div>
 <details class="card"><summary><b>More services, coming later</b> <span class="note">Kindle, Audible, Libby, HBO Max, Peacock</span></summary><div style="display:grid;gap:10px;margin-top:8px">${MORE.map((m) => `<div><b>${m[1]}</b> <span class="badge">Not available in this prototype</span><p class="note">${m[2]}</p></div>`).join('')}</div></details>
 <details class="card"><summary><b>What a real live Spotify connection takes</b></summary><div class="note" style="display:grid;gap:6px;margin-top:8px"><span>1. Register an app in Spotify’s developer dashboard.</span><span>2. Have each user sign in through Spotify’s own authorization page and approve reading their recently played and currently playing tracks (scope names from memory; verify in Spotify’s docs).</span><span>3. Poll on a schedule and store every play with its timestamp. The recently-played list alone holds only the last 50, so the stored history is what makes a stats.fm-style record.</span><span>4. Spotify’s Development Mode, as of its Feb 2026 change, allows 5 named users and needs a Premium owner. More users need Spotify’s approval. For a capstone, you plus a few testers fits.</span><span>5. Your uploaded history file covers the past; the connection covers everything after you connect.</span></div></details>
 ${m ? `<div class="card" role="status"><h3>${esc(m.title)}</h3>${m.lines.map((l) => `<div class="note">${l}</div>`).join('')}</div>` : ''}</section>
 <section class="panel"><h2>Where your data came from</h2>
 <div class="scroll"><table><tr><th>Source</th><th>Entries</th></tr>${Object.keys(SRC)
   .map((k) => `<tr><td>${SRC[k]}</td><td>${by[k] || 0}</td></tr>`)
   .join('')}</table></div>
 <p class="note">Every entry shows its source in the Library, where you can edit or remove it. Matching rules: one entry per title; every imported play or row has a key, so importing the same file twice adds nothing; if you already typed plays or episodes yourself, your number is kept and the import is not added on top.</p>
 <div class="row">${cb('delsample', 'Delete sample activity')}${cb('delimport', 'Delete imported and simulated data')}${cb('resetall', 'Delete everything and start over')}</div>
 <p class="note">Disconnecting stops future syncing and keeps what was already imported. “Delete imported and simulated data” removes it, including plays and episodes merged into other entries.</p></section>`;
}
function parseCSV(t) {
  const rows = [];
  let r = [],
    f = '',
    q = false;
  for (let i = 0; i < t.length; i++) {
    const c = t[i];
    if (q) {
      if (c == '"') {
        if (t[i + 1] == '"') {
          f += '"';
          i++;
        } else q = false;
      } else f += c;
    } else if (c == '"') q = true;
    else if (c == ',') {
      r.push(f);
      f = '';
    } else if (c == '\n' || c == '\r') {
      if (c == '\r' && t[i + 1] == '\n') i++;
      r.push(f);
      f = '';
      if (r.some((x) => x !== '')) rows.push(r);
      r = [];
    } else f += c;
  }
  r.push(f);
  if (r.some((x) => x !== '')) rows.push(r);
  return rows;
}
const norm = (s) =>
  String(s)
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '');
function importCSV(text, detail) {
  const rows = parseCSV(text);
  if (rows.length < 2) {
    ui.importMsg = { title: 'Nothing imported', lines: ['The file has no data rows.'] };
    return;
  }
  const h = rows[0].map((x) => x.trim().toLowerCase()),
    ix = (n) => h.indexOf(n);
  if (ix('name') < 0 || ix('year') < 0) {
    ui.importMsg = {
      title: 'File not recognized',
      lines: [
        'Expected columns named Name and Year (plus Rating and Date). Check that this is ratings.csv or diary.csv from a Letterboxd export.',
      ],
    };
    return;
  }
  let added = 0,
    merged = 0,
    dup = 0,
    hist = 0,
    un = [];
  rows.slice(1).forEach((r) => {
    const name = r[ix('name')],
      year = r[ix('year')];
    let it = CATALOG.find(
      (c) =>
        c.type === 'film' && norm(c.title) === norm(name) && String(c.year) === String(year).trim(),
    );
    if (!it) {
      it = addExtra('film', name, '', String(year).trim());
      un.push(esc(name) + (year ? ' (' + esc(year) + ')' : ''));
    }
    const rt =
        ix('rating') >= 0 && r[ix('rating')] !== ''
          ? Math.min(5, Math.max(0.25, Math.round(Number(r[ix('rating')]) * 4) / 4))
          : null,
      dt = ix('date') >= 0 ? r[ix('date')] : today(),
      ex = rec(it.id);
    if (ex) {
      if (ex.rating == null && rt != null) {
        ex.rating = rt;
        if (ex.status === 'planned') {
          ex.status = 'done';
          ex.date = /^\d{4}-\d{2}-\d{2}$/.test(dt) ? dt : today();
        }
        ex.source = 'import';
        ex.sourceDetail = detail + ' (merged)';
        merged++;
      } else if (rt != null && ex.rating != null && rt !== ex.rating) {
        hist += importRating(ex, rt, ix('date') >= 0 ? dt : '');
      } else dup++;
      return;
    }
    S.records.push({
      id: 'r_' + it.id,
      itemId: it.id,
      status: 'done',
      rating: isNaN(rt) ? null : rt,
      date: /^\d{4}-\d{2}-\d{2}$/.test(dt) ? dt : today(),
      detail: {},
      stood: [],
      note: '',
      source: 'import',
      sourceDetail: detail,
    });
    added++;
  });
  save();
  ui.importMsg = {
    title: 'Import finished',
    lines: [
      `<b>${added}</b> added.`,
      `<b>${dup}</b> skipped as duplicates of titles already in your library (not counted twice).`,
      ...(hist
        ? [
            `<b>${hist}</b> had a different rating than the one you already have. The older rating is kept under Past ratings, and the newer one counts.`,
          ]
        : []),
      `<b>${merged}</b> existing entries got a missing rating.`,
      `<b>${un.length}</b> were not in the sample catalog and were added from the file with no taste tags${un.length ? ' (for example ' + un.slice(0, 4).join(', ') + ')' : ''}. They show in your library but do not affect recommendations. A real build would look these up in a film database.`,
    ],
  };
}
const SAMPLE_GR =
  'Book Id,Title,Author,My Rating,Date Read,Exclusive Shelf,Bookshelves\n1,Never Let Me Go,Kazuo Ishiguro,5,2026-09-10,read,\n2,Station Eleven,Emily St. John Mandel,4,2026-06-02,read,\n3,Some Book Not In The Sample Catalog,Someone,3,2026-05-01,read,\n4,Normal People,Sally Rooney,0,,to-read,\n';
function importGoodreads(text, detail) {
  const rows = parseCSV(text);
  if (rows.length < 2) {
    ui.importMsg = { title: 'Nothing imported', lines: ['The file has no data rows.'] };
    return;
  }
  const h = rows[0].map((x) => x.trim().toLowerCase()),
    ix = (n) => h.indexOf(n);
  const ti = ix('title'),
    ri = ix('my rating'),
    di = ix('date read'),
    si = ix('exclusive shelf');
  if (ti < 0) {
    ui.importMsg = {
      title: 'File not recognized',
      lines: [
        'Expected a column named Title. Check that this is the CSV from Goodreads → My Books → Import and export.',
      ],
    };
    return;
  }
  let added = 0,
    merged = 0,
    dup = 0,
    hist = 0,
    un = [];
  rows.slice(1).forEach((r) => {
    const title = (r[ti] || '').trim();
    if (!title) return;
    const clean = title.replace(/\s*\(.*\)\s*$/, '');
    let it = CATALOG.find((c) => c.type === 'book' && norm(c.title) === norm(clean));
    if (!it) {
      const ai = ix('author'),
        yi =
          ix('original publication year') >= 0
            ? ix('original publication year')
            : ix('year published');
      it = addExtra('book', clean, ai >= 0 ? r[ai] : '', yi >= 0 ? r[yi] : '');
      un.push(esc(clean));
    }
    const shelf = si >= 0 ? (r[si] || '').trim() : '',
      status =
        shelf === 'currently-reading' ? 'progress' : shelf === 'to-read' ? 'planned' : 'done';
    const n = ri >= 0 ? Number(r[ri]) : 0,
      rt = n > 0 ? Math.min(5, Math.max(1, Math.round(n))) : null;
    const d = di >= 0 ? (r[di] || '').trim().replace(/\//g, '-') : '',
      dt = /^\d{4}-\d{2}-\d{2}$/.test(d) ? d : today(),
      ex = rec(it.id);
    if (ex) {
      if (ex.rating == null && rt != null) {
        ex.rating = rt;
        if (ex.status === 'planned') {
          ex.status = 'done';
          ex.date = dt;
        }
        ex.source = 'import';
        ex.sourceDetail = detail + ' (merged)';
        merged++;
      } else if (rt != null && ex.rating != null && rt !== ex.rating) {
        hist += importRating(ex, rt, /^\d{4}-\d{2}-\d{2}$/.test(d) ? d : '');
      } else dup++;
      return;
    }
    S.records.push({
      id: 'r_' + it.id,
      itemId: it.id,
      status,
      rating: rt,
      date: dt,
      detail: {},
      stood: [],
      note: '',
      source: 'import',
      sourceDetail: detail,
    });
    added++;
  });
  save();
  ui.importMsg = {
    title: 'Goodreads file read: ' + (rows.length - 1) + ' rows',
    lines: [
      `<b>${added}</b> added.`,
      `<b>${dup}</b> skipped as duplicates of titles already in your library.`,
      ...(hist
        ? [
            `<b>${hist}</b> had a different rating than the one you already have. The older rating is kept under Past ratings, and the newer one counts.`,
          ]
        : []),
      `<b>${merged}</b> existing entries got a missing rating.`,
      `<b>${un.length}</b> were not in the sample catalog and were added from the file with no taste tags${un.length ? ' (for example ' + un.slice(0, 4).join(', ') + ')' : ''}. They show in your library but do not affect recommendations. A real build would look these up in a book database.`,
    ],
  };
}
function applyPlays(id, n, ms, day, kind, label) {
  const r = rec(id);
  if (r && r.detail && r.detail.plays != null && r.detail.playsFrom !== 'spotify') return false;
  if (!r) {
    S.records.push({
      id: 'r_' + id,
      itemId: id,
      status: 'done',
      rating: null,
      date: day,
      detail: { plays: n, ms: ms, playsFrom: 'spotify', platform: 'Spotify' },
      stood: [],
      note: '',
      source: kind,
      sourceDetail: label,
    });
    return true;
  }
  const d = r.detail || (r.detail = {}),
    own = d.playsFrom === 'spotify';
  d.plays = (own ? d.plays : 0) + n;
  d.ms = (own ? d.ms || 0 : 0) + ms;
  d.playsFrom = 'spotify';
  if (r.status === 'planned') {
    r.status = 'done';
    r.date = day;
  } else if (!r.date || r.date < day) r.date = day;
  return true;
}
function importSpotify(texts, label) {
  const seen = new Set(S.playKeys),
    add = {},
    unm = {},
    conf = {};
  let total = 0,
    pod = 0,
    short = 0,
    dupe = 0,
    bad = 0;
  texts.forEach((t) => {
    let arr;
    try {
      arr = JSON.parse(t);
    } catch (e) {
      bad++;
      return;
    }
    if (!Array.isArray(arr)) {
      bad++;
      return;
    }
    arr.forEach((e) => {
      total++;
      if (e.episode_name || e.episode_show_name) {
        pod++;
        return;
      }
      const ms = e.ms_played != null ? e.ms_played : e.msPlayed,
        ts = e.ts || e.endTime,
        trk = e.master_metadata_track_name || e.trackName;
      if (!trk || ts == null) return;
      if (ms < 30000) {
        short++;
        return;
      }
      const alb = e.master_metadata_album_album_name || e.albumName,
        art = e.master_metadata_album_artist_name || e.artistName || '',
        uri = e.spotify_track_uri || trk;
      const it = alb
        ? CATALOG.find(
            (c) =>
              c.type === 'music' && norm(c.title) === norm(alb) && norm(art).includes(norm(c.by)),
          )
        : null;
      if (!it) {
        const k = (alb || trk) + (art ? ' · ' + art : '');
        unm[k] = (unm[k] || 0) + 1;
        return;
      }
      const r0 = rec(it.id);
      if (r0 && r0.detail && r0.detail.plays != null && r0.detail.playsFrom !== 'spotify') {
        conf[it.id] = (conf[it.id] || 0) + 1;
        return;
      }
      const key = ts + '|' + uri;
      if (seen.has(key)) {
        dupe++;
        return;
      }
      seen.add(key);
      S.playKeys.push(key);
      const a = add[it.id] || (add[it.id] = { n: 0, ms: 0, day: String(ts).slice(0, 10) });
      a.n++;
      a.ms += ms;
      if (String(ts).slice(0, 10) > a.day) a.day = String(ts).slice(0, 10);
    });
  });
  Object.entries(add).forEach(([id, a]) => applyPlays(id, a.n, a.ms, a.day, 'import', label));
  save();
  const lines = [];
  Object.entries(add).forEach(([id, a]) =>
    lines.push(`<b>${esc(ITEM[id].title)}</b>: ${a.n} new play${a.n > 1 ? 's' : ''}.`),
  );
  if (!Object.keys(add).length) lines.push('No new plays were added.');
  if (dupe)
    lines.push(`<b>${dupe}</b> plays were already counted and skipped (not counted twice).`);
  Object.keys(conf).forEach((id) =>
    lines.push(
      `<b>${esc(ITEM[id].title)}</b>: you entered plays yourself, so your number was kept and ${conf[id]} file plays were not added.`,
    ),
  );
  if (short) lines.push(`${short} plays under 30 seconds were skipped.`);
  if (pod)
    lines.push(
      `${pod} podcast episode rows were skipped; Spotify’s file lists them separately and this prototype tracks albums only.`,
    );
  const ukeys = Object.keys(unm);
  if (ukeys.length)
    lines.push(
      `${ukeys.reduce((x, k) => x + unm[k], 0)} plays were from albums outside the sample catalog${ukeys.length ? ' (for example ' + ukeys.slice(0, 3).map(esc).join('; ') + ')' : ''}. The older one-year history file has no album names, so it cannot be matched to albums.`,
    );
  if (bad)
    lines.push(
      `${bad} file${bad > 1 ? 's were' : ' was'} not valid JSON and ${bad > 1 ? 'were' : 'was'} skipped.`,
    );
  ui.importMsg = { title: 'Spotify file read: ' + total + ' rows', lines };
}
/* Netflix's website download writes dates like 11/9/26 (month first); other exports use 2026-11-09. Returns YYYY-MM-DD or ''. */
function parseDay(v) {
  v = String(v || '')
    .trim()
    .split(/[ T]/)[0];
  let m = v.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
  if (!m) {
    const q = v.match(/^(\d{1,2})[/.-](\d{1,2})[/.-](\d{2}|\d{4})$/);
    if (!q) return '';
    let a = +q[1],
      b = +q[2],
      y = +q[3];
    if (y < 100) y += 2000;
    if (a > 12) {
      const t = a;
      a = b;
      b = t;
    }
    m = [0, y, a, b];
  }
  const y = +m[1],
    mo = +m[2],
    d = +m[3];
  if (mo < 1 || mo > 12 || d < 1 || d > 31) return '';
  return y + '-' + String(mo).padStart(2, '0') + '-' + String(d).padStart(2, '0');
}
function importNetflix(text, label) {
  const rows = parseCSV(text);
  if (rows.length < 2) {
    ui.importMsg = { title: 'Nothing imported', lines: ['The file has no data rows.'] };
    return;
  }
  const h = rows[0].map((x) => x.trim().toLowerCase()),
    ix = (n) => h.indexOf(n);
  const ti = ix('title'),
    di = ix('date') >= 0 ? ix('date') : ix('start time'),
    du = ix('duration');
  if (ti < 0) {
    ui.importMsg = {
      title: 'File not recognized',
      lines: [
        'Expected a column named Title. Check that this is the viewing activity file from Netflix.',
      ],
    };
    return;
  }
  const seen = new Set(S.playKeys),
    agg = {},
    unm = {},
    conf = {},
    win = 0;
  let dupe = 0,
    short = 0,
    n = 0,
    old = 0;
  rows.slice(1).forEach((r) => {
    const title = (r[ti] || '').trim();
    if (!title) return;
    n++;
    if (du >= 0 && /^\d+:\d\d:\d\d$/.test(r[du] || '')) {
      const p = r[du].split(':').map(Number);
      if (p[0] * 3600 + p[1] * 60 + p[2] < 60) {
        short++;
        return;
      }
    }
    {
      const dd = parseDay(di >= 0 ? r[di] : '');
      if (win && dd && dayDiff(dd, today()) > win) {
        old++;
        return;
      }
    }
    const show = title.split(':')[0].trim();
    let it = CATALOG.find(
      (c) =>
        (c.type === 'tv' || c.type === 'film') &&
        (norm(c.title) === norm(show) || norm(c.title) === norm(title)),
    );
    if (!it) {
      it =
        /season|episode|chapter|limited series|part \d|vol\./i.test(title) || title.includes(':')
          ? addExtra('tv', show, '', '')
          : addExtra('film', title, '', '');
      unm[show] = (unm[show] || 0) + 1;
    }
    const dstr = parseDay(di >= 0 ? r[di] : '') || today();
    const r0 = rec(it.id);
    if (
      it.type === 'tv' &&
      r0 &&
      r0.detail &&
      r0.detail.eps != null &&
      r0.detail.epsFrom !== 'netflix'
    ) {
      conf[it.id] = (conf[it.id] || 0) + 1;
      return;
    }
    const key = 'nf|' + title + '|' + (di >= 0 ? r[di] : '');
    if (seen.has(key)) {
      dupe++;
      return;
    }
    seen.add(key);
    S.playKeys.push(key);
    const a = agg[it.id] || (agg[it.id] = { n: 0, day: dstr, first: dstr });
    a.n++;
    if (dstr > a.day) a.day = dstr;
    if (dstr < a.first) a.first = dstr;
  });
  Object.entries(agg).forEach(([id, a]) => {
    const it = ITEM[id],
      r = rec(id);
    if (it.type === 'film') {
      if (!r)
        S.records.push({
          id: 'r_' + id,
          itemId: id,
          status: 'done',
          rating: null,
          date: a.day,
          started: a.first,
          detail: {},
          stood: [],
          note: '',
          source: 'import',
          sourceDetail: label,
        });
      return;
    }
    if (!r) {
      S.records.push({
        id: 'r_' + id,
        itemId: id,
        status: 'done',
        rating: null,
        date: a.day,
        started: a.first,
        detail: { eps: a.n, epsFrom: 'netflix', platform: 'Netflix' },
        stood: [],
        note: '',
        source: 'import',
        sourceDetail: label,
      });
      return;
    }
    const d = r.detail || (r.detail = {});
    d.eps = (d.epsFrom === 'netflix' ? d.eps : 0) + a.n;
    d.epsFrom = 'netflix';
    d.platform = d.platform || 'Netflix';
    if (!r.date || r.date < a.day) r.date = a.day;
  });
  save();
  const lines = Object.entries(agg).map(
    ([id, a]) =>
      `<b>${esc(ITEM[id].title)}</b>: ${a.n} viewing row${a.n > 1 ? 's' : ''} added${ITEM[id].type === 'tv' ? ' as episodes (no rating; saved as watched history, not in Continue)' : ''}.`,
  );
  if (!lines.length) lines.push('No new rows were added.');
  else
    lines.push(
      'Everything in the file was read. Netflix’s file does not say whether you finished a show, so imported titles are saved as Finished and nothing goes into Continue. To put a show in Continue, change its status to In progress in the Library (Select, then Move to).',
    );
  if (dupe) lines.push(`<b>${dupe}</b> rows were already counted and skipped.`);
  Object.keys(conf).forEach((id) =>
    lines.push(
      `<b>${esc(ITEM[id].title)}</b>: you entered episodes yourself, so your number was kept and ${conf[id]} file rows were not added.`,
    ),
  );
  if (old)
    lines.push(
      `<b>${old}</b> rows older than ${win} days were left out, as you chose. Change “How far back” and upload again to bring in more.`,
    );
  if (short) lines.push(`${short} rows under one minute (previews or trailers) were skipped.`);
  const uk = Object.keys(unm);
  if (uk.length)
    lines.push(
      `${uk.reduce((x, k) => x + unm[k], 0)} rows were for titles outside the sample catalog (${uk.slice(0, 4).map(esc).join('; ')}); they were added with no taste tags. Netflix’s file does not say whether a title is a show or a film, so I guessed from the text (a colon or the word Season means show); check them in the library.`,
    );
  ui.importMsg = { title: 'Netflix file read: ' + n + ' rows', lines };
}

/* Songs: song ratings, song recommendations, music links, favorite lyrics. */
function songSeedRows() {
  const out = [];
  Object.keys(S.parts || {}).forEach((aid) => {
    (S.parts[aid] || []).forEach((p) => {
      if (p.rating == null || p.rating < 4 || !TRACKS[aid] || !ITEM[aid]) return;
      const t = TRACKS[aid][p.track - 1];
      if (!t) return;
      out.push({ aid, n: p.track, rating: p.rating, date: p.date || '' });
    });
  });
  return out
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 2)
    .map((o) => {
      const from = songItem(o.aid, o.n);
      if (!from.tags.length) return '';
      const cands = CATALOG.filter(
        (c) => c.id !== o.aid && !rec(c.id) && !S.dismissed.includes(c.id),
      )
        .map((c) => {
          const m = songSim(from, c);
          return m && Object.assign({ c }, m);
        })
        .filter((y) => y && y.score >= 0.2)
        .sort((a, b) => b.score - a.score)
        .slice(0, 8);
      const sgs = allSongItems()
        .filter(
          (sg) =>
            !(sg.album === o.aid && sg.n === o.n) &&
            !(S.parts[sg.album] || []).find((x) => x.track === sg.n && x.rating != null),
        )
        .map((sg) => {
          const m = songSim(from, sg);
          return m && Object.assign({ sg }, m);
        })
        .filter((y) => y && y.score >= 0.3)
        .sort((a, b) => b.score - a.score)
        .slice(0, 2);
      const cards = cands.map((x) => poster(x.c, tagLine(x))).concat(sgs.map(songRailCard));
      return cards.length
        ? railSec(
            'bws-' + o.aid + o.n,
            `Because you rated the song ${esc(from.title)} ★${o.rating}`,
            'Matched on the mood and theme labels of that song, which are demo labels.',
            cards,
            '',
          )
        : '';
    });
}
const songItem = (id, n) => ({
  id: 'song:' + id + ':' + n,
  album: id,
  n,
  type: 'music',
  title: TRACKS[id][n - 1],
  by: ITEM[id].by,
  tags: songTags(id, n),
});
function fitOf(c, P) {
  /* how well a title or song matches your taste: the same scoring as recommendations */
  let score = 0,
    n = 0;
  c.tags.forEach((t) => {
    const o = ov(t);
    if (o.blocked) return;
    n++;
    const own = (P.byType[c.type][t] || { score: 0 }).score,
      tot = (P.all[t] || { score: 0 }).score,
      other = tot - own;
    const tr = o.noTransfer
      ? 0
      : grp(t) === 'mood'
        ? 0.35
        : grp(t) === 'genre'
          ? isMG(t)
            ? 0
            : 0.6
          : 0.8;
    score +=
      own +
      other * tr +
      (P.expAll[t] ? 1 : 0) +
      (P.expType[c.type][t] ? 1 : 0) +
      (o.pinned ? 1 : 0);
  });
  return n ? score / Math.sqrt(n) : 0;
}
const songSim = (a, sg) => {
  const w = (t) => (grp(t) === 'mood' || grp(t) === 'genre' ? 0.7 : 1),
    sh = a.tags.filter((t) => sg.tags.includes(t));
  if (!sh.length) return null;
  const na = a.tags.reduce((x, t) => x + w(t) ** 2, 0),
    nb = sg.tags.reduce((x, t) => x + w(t) ** 2, 0);
  return {
    score: sh.reduce((x, t) => x + w(t) ** 2, 0) / Math.sqrt(na * nb),
    shared: sh,
    nonMood: sh.filter((t) => grp(t) !== 'mood'),
  };
};
const allSongItems = () =>
  Object.keys(SONGTAGS).flatMap((aid) =>
    (TRACKS[aid] || [])
      .map((t, i) => i + 1)
      .filter((n) => songTags(aid, n).length)
      .map((n) => songItem(aid, n)),
  );
const songRailCard = (y) => {
  const sg = y.sg,
    al = ITEM[sg.album];
  return `<div class="card" style="flex:0 0 232px;scroll-snap-align:start;align-content:start"><div class="row between">${chipSong()}</div><b>${esc(sg.title)}</b><div class="muted"><button class="linkbtn" data-act="open" data-v="${al.id}">${esc(al.title)}</button> · ${esc(al.by)}</div><div class="note">${tagLine(y)}</div><div class="note">Mood from ${SONGSRC[sg.album] || 'my own reading (demo label)'}</div><div class="row"><button class="btn sm" data-act="songrate" data-v="${al.id}|${sg.n}">Rate it</button>${musicLinks(sg.title + ' ' + al.by)}</div></div>`;
};
function songRecs(o) {
  o = o || {};
  const P = compute(),
    out = [];
  Object.keys(SONGTAGS).forEach((id) => {
    (TRACKS[id] || []).forEach((t, i) => {
      const n = i + 1,
        tg = songTags(id, n);
      if (!tg.length) return;
      const p = (S.parts[id] || []).find((x) => x.track === n);
      if (p && p.rating != null) return;
      if (o.mood && !tg.includes(o.mood)) return;
      const it = songItem(id, n),
        sc = fitOf(it, P);
      if (sc <= (o.mood ? -9 : 0.35)) return;
      out.push({ it, score: sc, own: !!rec(id) });
    });
  });
  return out.sort((a, b) => b.score - a.score);
}
function songCard(x) {
  const it = x.it,
    al = ITEM[it.album];
  return `<div class="card"><div class="row between">${chipSong()}</div>
 <h3>${esc(it.title)}</h3><div class="muted"><button class="linkbtn" data-act="open" data-v="${al.id}">${esc(al.title)}</button> · ${esc(al.by)}</div>
 <div class="row">${it.tags.map((t) => `<span class="tag">${tn(t)}</span>`).join('')}</div>
 ${bridgeHtml(it)}
 <div class="row"><button class="btn sm" data-act="songrate" data-v="${al.id}|${it.n}">Rate it</button>${musicLinks(it.title + ' ' + al.by)}</div></div>`;
}
function vSongsHome() {
  const L = songRecs().slice(0, 4);
  if (!L.length) return '';
  return `<section class="panel"><div><h2>Songs for you</h2><p class="muted">Songs within albums fit differently, so these are picked song by song. Mood and theme labels on songs are my own reading, typed in by hand for a small set of albums, and may not match how you hear them.</p></div><div class="grid">${L.map(songCard).join('')}</div></section>`;
}
const musicLinks = (q) => {
  const e = encodeURIComponent(q);
  return `<a class="btn sm ghost" style="text-decoration:none" target="_blank" rel="noopener" href="https://open.spotify.com/search/${e}">Spotify</a><a class="btn sm ghost" style="text-decoration:none" target="_blank" rel="noopener" href="https://music.apple.com/us/search?term=${e}">Apple Music</a>`;
};
function lyField(sg) {
  const ex = lyOf(sg.id, sg.n),
    full = !ex && (S.lyrics || []).length >= LYMAX;
  return `<label style="display:block;margin-top:10px">Favorite lyric (optional)<textarea id="sg-lyric" maxlength="200" rows="2" ${full ? 'disabled' : ''} placeholder="Type or paste one or two lines" style="width:100%;border:1px solid var(--line);background:var(--surface);border-radius:6px;padding:6px 9px">${esc(ex ? ex.text : '')}</textarea></label><p class="note">${full ? 'You already have 3 favorite lyrics from 3 songs. Remove one on your profile to add another.' : 'One or two lines. A real version would let you scroll the lyrics and tap a line, through a licensed lyrics provider.'}</p>`;
}
function vSong() {
  const sg = ui.song,
    c = ITEM[sg.id],
    ep = sg.s != null;
  const t = ep
    ? 'Season ' +
      sg.s +
      ', Episode ' +
      sg.e +
      (epName(sg.id, sg.s, sg.e) ? ' · ' + epName(sg.id, sg.s, sg.e) : '')
    : c && TRACKS[sg.id] && sg.n + '. ' + TRACKS[sg.id][sg.n - 1];
  if (!c || !t || (!ep && !TRACKS[sg.id][sg.n - 1])) {
    ui.song = null;
    return '';
  }
  const p = (S.parts[sg.id] || []).find((x) =>
      ep ? x.season === sg.s && x.ep === sg.e : x.track === sg.n,
    ),
    ttl = p && p.name && p.name.indexOf(' · ') > -1 ? p.name.split(' · ').slice(1).join(' · ') : '';
  return `<div class="sheet-bg" data-act="cancel"></div><div class="sheet" style="max-height:88vh" role="dialog" aria-label="Rate ${esc(t)}"><div class="row between"><h3>${esc(t)}</h3><button class="btn sm ghost" data-act="cancel">Close</button></div><div class="muted">${esc(c.title)} · ${esc(c.by)}</div>
 <label>Your rating (drag or tap the stars)</label><div>${starPicker('sg-r', p ? p.rating : null, 'Your rating')}</div>
 ${ep ? `<label style="display:block;margin-top:10px">Episode title (optional)<input id="sg-title" maxlength="80" value="${esc(ttl)}" style="width:100%"></label>` : ''}
 ${ep ? '' : lyField(sg)}${ep ? '' : `<label style="display:block;margin-top:10px">Song length (optional, like 3:45)<input id="sg-len" maxlength="6" value="${S.rt && S.rt[sg.id + '#' + sg.n] != null ? fmtSong(S.rt[sg.id + '#' + sg.n]) : ''}" style="width:90px" inputmode="numeric" placeholder="m:ss"></label>`}<label style="display:block;margin-top:10px">Note (optional)</label><textarea id="sg-note" maxlength="300" rows="2" placeholder="Anything you want to remember" aria-label="Note" style="width:100%;border:1px solid var(--line);background:var(--surface);border-radius:6px;padding:6px 9px">${esc((p && p.note) || '')}</textarea>
 <div class="row" style="margin-top:10px"><button class="btn" data-act="songsave">Save</button>${p ? `<button class="btn ghost" data-act="songclear">Clear rating</button>` : ''}${ep ? '' : musicLinks(TRACKS[sg.id][sg.n - 1] + ' ' + c.by)}</div></div>`;
}
const LYMAX = 3,
  lyKey = (id, n) => id + '#' + n,
  lyOf = (id, n) => (S.lyrics || []).find((x) => x.key === lyKey(id, n));
const lyClean = (t) =>
  String(t || '')
    .split(/\r?\n/)
    .map((x) => x.trim())
    .filter(Boolean)
    .slice(0, 2)
    .join('\n')
    .slice(0, 200);
function lySet(id, n, text) {
  const t = lyClean(text);
  S.lyrics = S.lyrics || [];
  const i = S.lyrics.findIndex((x) => x.key === lyKey(id, n));
  if (!t) {
    if (i >= 0) S.lyrics.splice(i, 1);
    return true;
  }
  if (i >= 0) {
    S.lyrics[i].text = t;
    return true;
  }
  if (S.lyrics.length >= LYMAX) return false;
  S.lyrics.push({ key: lyKey(id, n), itemId: id, n, text: t });
  return true;
}
const lyInfo = (x) => {
  const c = ITEM[x.itemId];
  return { song: (TRACKS[x.itemId] && TRACKS[x.itemId][x.n - 1]) || '', by: c ? c.by : '' };
};
function vLyrics() {
  const L = S.lyrics || [];
  const cards = L.map((x) => {
    const t = lyInfo(x);
    return `<figure class="lyq"><blockquote>“${esc(x.text)}”</blockquote><figcaption>${esc(t.song)} · ${esc(t.by)} <button class="btn sm ghost" data-act="lydel" data-v="${esc(x.key)}" aria-label="Remove lyric from ${esc(t.song)}">Remove</button></figcaption></figure>`;
  }).join('');
  const songs = CATALOG.filter((c) => c.type === 'music' && TRACKS[c.id])
    .flatMap((c) =>
      TRACKS[c.id].map(
        (t, i) => `<option value="${c.id}|${i + 1}">${esc(t)} · ${esc(c.by)}</option>`,
      ),
    )
    .join('');
  const form = ui.lyForm
    ? `<div class="card"><label>Song<select id="ly-song" style="width:100%">${songs}</select></label><label style="display:block;margin-top:8px">Your favorite lyric<textarea id="ly-text" maxlength="200" rows="2" placeholder="Type or paste one or two lines" style="width:100%;border:1px solid var(--line);background:var(--surface);border-radius:6px;padding:6px 9px"></textarea></label>${ui.lyMsg ? `<p class="bad" role="alert">${esc(ui.lyMsg)}</p>` : ''}<div class="row" style="margin-top:8px"><button class="btn sm" data-act="lysave">Save lyric</button><button class="btn sm ghost" data-act="lyadd">Cancel</button></div></div>`
    : '';
  return `<div style="display:grid;gap:8px"><div class="row between"><h3>Favorite lyrics <span class="muted">· ${L.length} of ${LYMAX}</span></h3>${L.length < LYMAX && !ui.lyForm ? '<button class="btn sm ghost" data-act="lyadd">Add a lyric</button>' : ''}</div>${cards || (ui.lyForm ? '' : '<p class="muted">Add up to three lines you love, from three different songs. You can also add one while rating a song.</p>')}${form}<p class="note">You type or paste your own line (one or two lines). A real version would let you scroll the song’s lyrics and tap a line, which needs a licensed lyrics provider.</p></div>`;
}
const ratedSongs = () => {
  const o = [];
  Object.entries(S.parts || {}).forEach(([id, a]) => {
    if (!ITEM[id] || ITEM[id].type !== 'music' || !TRACKS[id]) return;
    a.forEach((p) => {
      if (p.track && p.rating != null)
        o.push({
          key: id + '#' + p.track,
          id,
          n: p.track,
          title: TRACKS[id][p.track - 1] || p.name,
          rating: p.rating,
          date: p.date || '',
        });
    });
  });
  return o.sort((a, b) => b.rating - a.rating || b.date.localeCompare(a.date));
};
const allSongs = () =>
  Object.keys(TRACKS)
    .filter((id) => ITEM[id] && ITEM[id].type === 'music')
    .flatMap((id) =>
      TRACKS[id].map((t, i) => {
        const p = (S.parts[id] || []).find((x) => x.track === i + 1);
        return {
          key: id + '#' + (i + 1),
          id,
          n: i + 1,
          title: t,
          rating: p && p.rating != null ? p.rating : null,
          date: (p && p.date) || '',
        };
      }),
    );
function topSongs() {
  const rated = ratedSongs(),
    all = allSongs(),
    f = ((S.profile.favs || {}).song || [])
      .map((k) => all.find((x) => x.key === k))
      .filter(Boolean);
  if (!f.length) return { list: rated.slice(0, 5), auto: true, all };
  return {
    list: f.concat(rated.filter((x) => !f.some((y) => y.key === x.key))).slice(0, 5),
    auto: false,
    all,
  };
}
function songsBlock() {
  const pm = pmode(),
    all = allSongs(),
    cur = (S.profile.favs || {}).song || [],
    byAlbum = {};
  all.forEach((x) => (byAlbum[x.id] = byAlbum[x.id] || []).push(x));
  const list =
    pm === 'rated'
      ? ratedSongs().slice(0, 5)
      : pm === 'picks'
        ? cur
            .map((k) => all.find((x) => x.key === k))
            .filter(Boolean)
            .slice(0, 5)
        : [];
  const ed =
    ui.editSongs && pm === 'picks'
      ? `<div class="row" id="sfavsel">${[0, 1, 2, 3, 4]
          .map(
            (i) =>
              `<select id="sfav-${i}" aria-label="Top five songs, slot ${i + 1}"><option value="">Slot ${i + 1}: empty</option>${Object.entries(
                byAlbum,
              )
                .map(
                  ([id, l]) =>
                    `<optgroup label="${esc(ITEM[id].title)} · ${esc(ITEM[id].by)}">${l.map((x) => `<option value="${x.key}" ${cur[i] === x.key ? 'selected' : ''}>${esc(x.title)}${x.rating != null ? ' (★' + x.rating + ')' : ''}</option>`).join('')}</optgroup>`,
                )
                .join('')}</select>`,
          )
          .join(
            '',
          )}</div><p class="note">You can pick any song from the sample albums. Songs you have not rated show without stars.</p>`
      : '';
  const empty =
    pm === 'consumed'
      ? '<p class="muted">Play counts per song need a streaming connection with song-level history. The sample data has none, so most consumed is shown for albums only.</p>'
      : pm === 'picks'
        ? `<p class="muted">No song picks yet. Tap Choose to pick your favorites.</p>${ratedSongs().length ? '<div class="row"><button class="btn sm" data-act="songseed">Start from my top rated</button></div>' : ''}`
        : '<p class="muted">Rate a few songs from an album’s page and your top songs fill in here.</p>';
  return `<div style="display:grid;gap:8px"><div class="row between"><h3>${pm === 'picks' ? 'My top five songs' : pm === 'rated' ? 'Top rated songs' : 'Most played songs'}</h3>${pm === 'picks' ? `<button class="btn sm ghost" data-act="editsongs">${ui.editSongs ? 'Done' : 'Choose'}</button>` : ''}</div>${ed}${list.length ? list.map((x, i) => `<div class="row between"><span class="muted">${i + 1}.</span><span style="flex:1"><b>${esc(x.title)}</b> <span class="muted">${esc(ITEM[x.id].by)} · <button class="linkbtn" data-act="open" data-v="${x.id}">${esc(ITEM[x.id].title)}</button></span></span><span>${x.rating != null ? '★ ' + x.rating : ''}</span></div>`).join('') : empty}</div>`;
}
function vSongMood() {
  const m = ui.songMood,
    moods = ['mood:melancholy', 'mood:hopeful', 'mood:warm', 'mood:eerie', 'mood:tense'],
    L = m ? songRecs({ mood: m }).slice(0, 5) : [];
  return `<section class="panel"><h2>Pick a song by mood</h2><p class="muted">Different songs on one album feel different. Choose a mood to see labeled songs, best fit for your taste first. Labels are my own reading, for a small set of albums.</p>
 <div class="row">${moods.map((t) => `<button class="chip" aria-pressed="${m === t}" data-act="songmood" data-v="${t}">${tn(t)}</button>`).join('')}</div>
 ${m ? (L.length ? `<div class="grid">${L.map(songCard).join('')}</div>` : '<p class="muted">No unrated labeled songs with that mood right now.</p>') : ''}</section>`;
}

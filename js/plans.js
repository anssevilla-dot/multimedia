/* Run times, book length, series finder, and plan schedules. */
const epsDone = (id) => {
  const r = rec(id),
    SE = seasonsOf(id);
  if (r && r.status === 'done' && SE) return SE.reduce((a, b) => a + b, 0);
  return (r && r.detail && r.detail.eps) || 0;
};
function vBookLen(c) {
  const id = c.id,
    pg = bkPages(id),
    au = bkAudio(id);
  return `<section class="panel"><div class="row between"><h3>Length</h3><span class="badge">${pg || au ? 'hand-entered' : 'not entered'}</span></div><p>${pg ? `<b>${pg} pages</b>` : '<span class="note">No page count yet.</span>'}${au ? ` · <b>Audiobook ${fmtDur(au)}</b>` : ' <span class="note">No audiobook length yet.</span>'}</p>
 ${bkEnter(id, 'pages')}${bkEnter(id, 'audio')}
 <p class="note">Plans use these to work out pages or listening time per day. Editions differ, so enter the one you have. A real build could fill page counts from a book catalog such as Open Library or Google Books; I have not confirmed a source for audiobook lengths.</p></section>`;
}
function vRuntime(c) {
  if (c.type === 'book') return vBookLen(c);
  const id = c.id,
    own = S.rt && S.rt[id] != null,
    v = rtOf(id),
    src = !own && RT0[id] ? RT0[id].src : '';
  const lab = {
    film: 'Run time (minutes)',
    tv: 'Typical episode length (minutes)',
    pod: 'Typical episode length (minutes)',
    music: 'Album length (minutes)',
  }[c.type];
  let body;
  if (c.type === 'music') {
    const a = albumLen(id);
    body = a
      ? `<p><b>${fmtDur(a.m)}</b> <span class="note">${a.from === 'songs' ? '(added up from the song lengths you entered)' : '(entered by you)'}</span></p>`
      : '<p class="note">No length yet. Enter the album length, or enter each song’s length from its Rate it sheet and it is added up.</p>';
  } else if (c.type === 'film')
    body =
      v != null
        ? `<p><b>${fmtDur(v)}</b> <span class="note">${own ? '(entered by you)' : ''}</span></p>`
        : '<p class="note">No run time yet.</p>';
  else if (c.type === 'pod')
    body =
      v != null
        ? `<p><b>About ${fmtDur(v)} per episode</b> <span class="note">${own ? '(entered by you)' : ''}</span></p><p class="note">Podcast episodes vary a lot in length, so this is only a typical figure.</p>`
        : '<p class="note">No typical length yet. Episodes vary, so enter what a usual one runs.</p>';
  else {
    const SE = seasonsOf(id);
    if (!SE)
      body =
        '<p class="note">The prototype does not have episode counts for this show, so it cannot add up watch time.</p>';
    else if (v == null)
      body = `<p class="note">${SE.reduce((a, b) => a + b, 0)} episodes across ${SE.length} season${SE.length > 1 ? 's' : ''}. Enter a typical episode length below to see how long it takes to watch.</p>`;
    else {
      const tot = SE.reduce((a, b) => a + b, 0);
      body = `<p><b>Whole series: ${fmtDur(tot * v)}</b> <span class="note">(${tot} episodes × ${fmtDur(v)})</span></p><div class="card" style="padding:8px"><table class="rttab" style="width:100%;border-collapse:collapse">${SE.map((n, i) => `<tr><td>Season ${i + 1}</td><td>${n} episodes</td><td style="text-align:right"><b>${fmtDur(n * v)}</b></td></tr>`).join('')}</table></div><p class="note">Estimate: episode count × a typical episode length. Real episodes differ, so treat it as approximate.${src ? ' ' + esc(src) + '; check it against your service.' : ''}</p>`;
    }
  }
  return `<section class="panel"><div class="row between"><h3>How long it takes</h3><span class="badge">${src || own ? 'hand-entered' : 'not entered'}</span></div>${body}
 <div class="row"><label for="rt-${id}" class="note">${lab}</label><input type="number" id="rt-${id}" min="1" max="3000" step="1" value="${own ? S.rt[id] : ''}" placeholder="${v != null && !own ? v : ''}" style="width:90px"><button class="btn sm" data-act="rtsave" data-v="${id}">Save</button>${own ? `<button class="btn sm ghost" data-act="rtclear" data-v="${id}">Clear</button>` : ''}</div>
 <p class="note">A real build would fill this in automatically from a catalog such as TMDB or MusicBrainz. For now you can type it in.</p></section>`;
}
const PLAN_FRIENDS = Object.keys(FRIENDS);
function planGoal(p) {
  const SE = seasonsOf(p.itemId);
  if (!SE) return null;
  const k = Math.min(p.through || SE.length, SE.length);
  return { goal: SE.slice(0, k).reduce((a, b) => a + b, 0), k, SE };
}
function planCalc(p) {
  const g = planGoal(p);
  if (!g) return null;
  const mine = Math.min(epsDone(p.itemId), g.goal),
    rem = g.goal - mine;
  const days = Math.max(1, dayDiff(today(), p.end) + 1),
    late = dayDiff(today(), p.end) < 0,
    per = rem / days,
    rt = rtOf(p.itemId);
  const tot = Math.max(1, dayDiff(p.start, p.end) + 1),
    el = Math.min(tot, Math.max(0, dayDiff(p.start, today()))),
    exp = p.startEps + ((g.goal - p.startEps) * el) / tot;
  return {
    ...g,
    mine,
    rem,
    days,
    late,
    per,
    perMin: rt != null ? per * rt : null,
    remMin: rt != null ? rem * rt : null,
    exp,
    ahead: mine - exp,
    rt,
  };
}
const perPhrase = (per) =>
  per >= 1
    ? `${Math.round(per * 10) / 10} episode${Math.round(per * 10) / 10 === 1 ? '' : 's'} a day`
    : per > 0
      ? `1 episode every ${Math.round((1 / per) * 10) / 10} days`
      : 'nothing left';
function planThrough(p) {
  const g = planGoal(p);
  return g.k === g.SE.length ? 'the whole series' : 'through Season ' + g.k;
}
const tickC = (on, act, v, label) =>
  `<button class="tickc ${on ? 'on' : ''}" data-act="${act}" data-v="${v}" aria-pressed="${on}" aria-label="${esc(label)}">${on ? '<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M3.5 8.5l3 3 6-7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>' : ''}</button>`;
const tickedEp = (p, n) =>
  (p.ticks || []).includes(n) || (n > (p.startEps || 0) && n <= epsDone(p.itemId));
function vEpChecks(p) {
  const g = planGoal(p);
  if (!g) return '';
  const SE = g.SE.slice(0, g.k);
  let base = 0,
    nextS = null;
  const rows = SE.map((cnt, si) => {
    const eps = Array.from({ length: cnt }, (_, j) => base + j + 1);
    base += cnt;
    return { si, eps };
  });
  {
    const nx = Math.min(g.goal, epsDone(p.itemId) + 1),
      fi = rows.find((r) => r.eps.includes(nx));
    nextS = fi ? fi.si : 0;
  }
  const op = ui.plSeas || {};
  return (
    `<div class="card"><b>Episodes</b><p class="note">Tick what you watched. Ticking an episode past your furthest one moves your Continue progress up to it. Ticking one you have already passed only logs another watch and never moves your progress back.</p>` +
    rows
      .map((r) => {
        const k = p.id + '|' + r.si,
          isOpen = op[k] != null ? op[k] : r.si === nextS,
          n = r.eps.filter((x) => tickedEp(p, x)).length;
        return `<div style="border-top:1px solid var(--line);padding-top:8px;margin-top:8px"><button class="linkbtn" style="width:100%;display:flex;justify-content:space-between;text-decoration:none" data-act="plseas" data-v="${k}" aria-expanded="${isOpen}"><b>Season ${r.si + 1}</b><span class="note">${n} of ${r.eps.length} ${isOpen ? '▴' : '▾'}</span></button>${isOpen ? `<div class="epgrid">${r.eps.map((x, j) => `<button class="epb ${tickedEp(p, x) ? 'on' : ''}" data-act="eptick" data-v="${p.id}|${x}" aria-pressed="${tickedEp(p, x)}" aria-label="Season ${r.si + 1} episode ${j + 1}">${j + 1}</button>`).join('')}</div>` : ''}</div>`;
      })
      .join('') +
    `<div class="row" style="margin-top:8px"><button class="btn sm ghost" data-act="qrate" data-v="${p.itemId}">Rate it</button><span class="note">Rating is optional.</span></div></div>`
  );
}
function vFilmChecks(p) {
  return `<div class="card"><b>Films</b><p class="note">Tick each film as you watch it. It is added to your library as watched, or counted as another watch if you have seen it. Your rating stays as it is.</p><div style="display:grid;gap:8px;margin-top:6px">${p.items
    .map((id) => ITEM[id])
    .filter(Boolean)
    .map((c) => {
      const on = (p.seen || []).includes(c.id);
      return `<div style="display:flex;align-items:center;gap:10px">${tickC(on, 'plseen', p.id + '|' + c.id, (on ? 'Unmark ' : 'Mark ') + c.title + ' as watched')}<span style="flex:1;min-width:0">${esc(c.title)}</span>${on ? `<button class="btn sm ghost" data-act="qrate" data-v="${c.id}">Rate it</button>` : ''}</div>`;
    })
    .join('')}</div></div>`;
}
function vPlanShow(p) {
  const c = ITEM[p.itemId],
    m = planCalc(p);
  if (!c || !m) return '';
  const fm = p.friend ? Math.min(p.fEps, m.goal) : null,
    frem = p.friend ? m.goal - fm : 0;
  const lbl = (n) => epLabel(p.itemId, n);
  const bar = (n) =>
    `<span class="pbar" aria-hidden="true"><i style="width:${Math.round((n / m.goal) * 100)}%"></i></span>`;
  const pace =
    m.rem === 0
      ? '<b>Done.</b> You reached the goal.'
      : m.late
        ? `<b>The deadline has passed.</b> ${m.rem} episodes were left.`
        : Math.abs(m.ahead) < 0.5
          ? 'You are right on pace.'
          : m.ahead > 0
            ? `You are about ${Math.round(m.ahead * 10) / 10} episode${Math.round(m.ahead * 10) / 10 === 1 ? '' : 's'} ahead of pace.`
            : `You are about ${Math.round(-m.ahead * 10) / 10} episode${Math.round(-m.ahead * 10) / 10 === 1 ? '' : 's'} behind pace.`;
  const sharedFinish = lbl(m.goal);
  return `<section class="panel"><div class="row between"><h3>${esc(c.title)} ${planTag(p)} ${p.friend ? '<span class="badge sample">with ' + esc(FRIENDS[p.friend]) + ' · simulated</span>' : ''}</h3>${delBtn(p)}</div>
 <p>Finish <b>${planThrough(p)}</b> (${m.goal} episodes, ending ${esc(sharedFinish)}) by <b>${fmtDay(p.end)}</b>.</p>
 ${
   p.sch
     ? vSched(p) + (p.club || (p.shared && p.shared.length) ? vClubProg(p) : '')
     : `<div class="card"><b>You</b>: ${m.mine} of ${m.goal} episodes ${bar(m.mine)}
 ${m.rem ? `<p>${m.late ? '' : `You need <b>${perPhrase(m.per)}</b> from today${m.days > 1 ? ` (${m.days} days, counting today and the deadline)` : ''}${m.days > 1 ? ', about ' + Math.ceil(m.rem / Math.max(1, m.days / 7)) + ' a week' : ''}.`}${m.perMin != null ? ` That is about <b>${fmtDur(m.perMin)}</b> a day, ${fmtDur(m.remMin)} in total.` : ' Add a typical episode length on the show’s page to see time per day.'}</p>` : ''}
 <p class="note">${pace} Next up: ${esc(lbl(m.mine + 1 <= m.goal ? m.mine + 1 : m.goal))}.</p>
 <div class="row"><button class="btn sm" data-act="prog" data-v="${p.itemId}">Update my progress</button></div></div>`
 }
 ${vEpChecks(p)}
 ${
   p.friend
     ? `<div class="card"><b>${esc(FRIENDS[p.friend])}</b> <span class="badge sample">simulated</span>: ${fm} of ${m.goal} episodes ${bar(fm)}
 <p>${fm === m.mine ? 'You are at the same episode.' : fm > m.mine ? `${esc(FRIENDS[p.friend])} is ${fm - m.mine} episode${fm - m.mine === 1 ? '' : 's'} ahead of you. Watch ${fm - m.mine} to catch up.` : `You are ${m.mine - fm} episode${m.mine - fm === 1 ? '' : 's'} ahead of ${esc(FRIENDS[p.friend])}. Hold off on spoilers.`}</p>
 ${m.rem && frem && !m.late ? `<p><b>To reach ${esc(sharedFinish)} together by ${fmtDay(p.end)}:</b> you need ${m.rem} more (${perPhrase(m.per)}) and ${esc(FRIENDS[p.friend])} needs ${frem} more (${perPhrase(frem / m.days)}).</p>` : ''}
 <div class="row"><button class="btn sm ghost" data-act="plfriend" data-v="${p.id}">Log 1 episode for ${esc(FRIENDS[p.friend])} (simulated)</button></div>
 <p class="note">${esc(FRIENDS[p.friend])}’s progress is invented for this demo. A real build would need her to have an account, accept the shared plan and let the app read her progress.</p></div>`
     : ''
 }
 </section>`;
}
function marathonSched(p) {
  const it = p.items.map((id) => ITEM[id]).filter(Boolean),
    miss = it.filter((c) => rtOf(c.id) == null);
  const [h, m] = (p.startTime || '18:00').split(':').map(Number);
  let t = h * 60 + m;
  const rows = it.map((c, i) => {
    const len = rtOf(c.id);
    if (len == null) return { c, len: null };
    const a = t;
    t += len;
    const row = { c, len, a, b: t };
    t += i < it.length - 1 ? +p.brk || 0 : 0;
    return row;
  });
  return {
    rows,
    miss,
    total: it.reduce((a, c) => a + (rtOf(c.id) || 0), 0),
    end: t,
    known: miss.length === 0,
  };
}
function vPlanMarathon(p) {
  const S2 = marathonSched(p);
  return `<section class="panel"><div class="row between"><h3>Movie marathon · ${fmtDay(p.date)} ${planTag(p)} ${p.friend ? '<span class="badge sample">with ' + esc(FRIENDS[p.friend]) + ' · simulated</span>' : ''}</h3>${delBtn(p)}</div>
 <p class="note">Starts ${fmtClock((p.startTime || '18:00').split(':')[0] * 60 + +(p.startTime || '18:00').split(':')[1])}, with ${p.brk || 0} minutes between films.</p>
 ${S2.rows.map((r) => `<div class="card"><div class="row between"><b>${esc(r.c.title)}</b><span>${r.len != null ? fmtClock(r.a) + ' – ' + fmtClock(r.b) : 'run time needed'}</span></div>${r.len != null ? `<span class="note">${fmtDur(r.len)}</span>` : `<div class="row"><label class="note" for="rt-${r.c.id}">Run time (minutes)</label><input type="number" id="rt-${r.c.id}" min="1" max="600" style="width:90px"><button class="btn sm" data-act="rtsave" data-v="${r.c.id}">Save</button></div>`}<div style="display:flex;align-items:center;gap:10px">${tickC((p.seen || []).includes(r.c.id), 'plseen', p.id + '|' + r.c.id, ((p.seen || []).includes(r.c.id) ? 'Unmark ' : 'Mark ') + r.c.title + ' as watched')}<span class="note" style="flex:1">${(p.seen || []).includes(r.c.id) ? 'Watched' : 'Tick when watched'}</span>${(p.seen || []).includes(r.c.id) ? `<button class="btn sm ghost" data-act="qrate" data-v="${r.c.id}">Rate it</button>` : ''}</div></div>`).join('')}
 <p class="note">${(p.seen || []).filter((x) => p.items.includes(x)).length} of ${p.items.length} watched. Ticking a film adds it to your library, or counts another watch if you have seen it. Your rating stays as it is.</p>
 <p>${S2.known ? `<b>Total: ${fmtDur(S2.total)} of films, finishing around ${fmtClock(S2.end)}.</b>` : `Enter the missing run times to see the total and the end time. ${S2.total ? 'So far: ' + fmtDur(S2.total) + '.' : ''}`}</p>
 ${p.friend ? `<p class="note">Sharing this list with ${esc(FRIENDS[p.friend])} is simulated. A real build would send the plan to her and show what each of you has watched.</p>` : ''}</section>`;
}
const bkPages = (id) => {
  const v = S.bk.pages[id];
  if (v) return v;
  const r = rec(id);
  return (r && r.detail && r.detail.pages) || null;
};
const bkAudio = (id) => S.bk.audio[id] || null;
const bkTotal = (id, mode) => (mode === 'audio' ? bkAudio(id) : bkPages(id));
function bkDone(id, mode) {
  const tot = bkTotal(id, mode),
    r = rec(id);
  if (!r || !tot) return 0;
  if (r.status === 'done') return tot;
  const d = r.detail || {};
  if (mode === 'pages' && d.page != null) return Math.min(tot, d.page);
  return Math.min(tot, Math.round(((d.pct || 0) * tot) / 100));
}
const bkItems = (sel) => {
  sel = String(sel || '');
  if (sel.startsWith('ids:'))
    return sel
      .slice(4)
      .split(',')
      .filter((x) => ITEM[x]);
  return ITEM[sel] ? [sel] : [];
};
function bkCalc(sel, mode, end) {
  const ids = Array.isArray(sel) ? sel : bkItems(sel);
  const rows = ids.map((id) => ({ id, tot: bkTotal(id, mode), done: bkDone(id, mode) }));
  const miss = rows.filter((r) => !r.tot),
    total = rows.reduce((a, r) => a + (r.tot || 0), 0),
    done = rows.reduce((a, r) => a + r.done, 0),
    rem = total - done,
    diff = dayDiff(today(), end),
    days = Math.max(1, diff + 1);
  return {
    ids,
    rows,
    miss,
    total,
    done,
    rem,
    days,
    late: diff < 0,
    per: rem / days,
    known: !miss.length && rows.length > 0,
  };
}
const bkUnit = (mode, n) =>
  mode === 'audio'
    ? fmtDur(Math.round(n))
    : Math.round(n) + ' page' + (Math.round(n) === 1 ? '' : 's');
const bkTime = (mode, per) =>
  mode === 'audio' || !S.bk.speed ? null : fmtDur(Math.round((per / S.bk.speed) * 60));
const bkEnter = (id, mode) =>
  `<div class="row"><label class="note" for="${mode === 'audio' ? 'bk-h-' : 'bk-p-'}${id}">${esc(ITEM[id].title)} ${mode === 'audio' ? '(audiobook)' : '(pages)'}</label>${mode === 'audio' ? `<input type="number" id="bk-h-${id}" min="0" max="99" placeholder="hours" style="width:70px" aria-label="Hours"><input type="number" id="bk-m-${id}" min="0" max="59" placeholder="min" style="width:70px" aria-label="Minutes">` : `<input type="number" id="bk-p-${id}" min="1" max="9999" placeholder="pages" style="width:90px">`}<button class="btn sm" data-act="bksave" data-v="${id}|${mode}">Save</button></div>`;
const bkName = (ids) => {
  const x = serOf('book').find((x) => {
    const r = serRes(x).map((i) => i.id);
    return r.join() === ids.join();
  });
  return x ? x.n : ids.map((i) => ITEM[i].title).join(', ');
};
function vPlanBook(p) {
  const c = bkCalc(p.ids, p.mode, p.end),
    tot = Math.max(1, dayDiff(p.start, p.end) + 1),
    el = Math.min(tot, Math.max(0, dayDiff(p.start, today()))),
    exp = p.startDone + ((c.total - p.startDone) * el) / tot,
    ahead = c.done - exp;
  const cur = c.rows.find((r) => r.tot && r.done < r.tot),
    unit = (n) => bkUnit(p.mode, n),
    bar = (a, b) =>
      `<span class="pbar" aria-hidden="true"><i style="width:${b ? Math.round((a / b) * 100) : 0}%"></i></span>`;
  const pace =
    c.rem <= 0
      ? '<b>Done.</b> You reached the goal.'
      : c.late
        ? `<b>The deadline has passed.</b> ${unit(c.rem)} were left.`
        : Math.abs(ahead) < (p.mode === 'audio' ? 10 : 5)
          ? 'You are right on pace.'
          : ahead > 0
            ? `You are about ${unit(ahead)} ahead of pace.`
            : `You are about ${unit(-ahead)} behind pace.`;
  const tm = bkTime(p.mode, c.per);
  return `<section class="panel"><div class="row between"><h3>${esc(bkName(p.ids))} ${planTag(p)} <span class="badge">${p.mode === 'audio' ? 'audiobook' : 'reading'}</span>${(p.friends || []).length ? ' <span class="badge sample">book club · simulated</span>' : ''}</h3>${delBtn(p)}</div>
 <p>${p.ids.length > 1 ? 'Finish all ' + p.ids.length + ' books' : 'Finish the book'} by <b>${fmtDay(p.end)}</b>.</p>
 ${
   p.sch
     ? vSched(p) + (p.club || (p.shared && p.shared.length) ? vClubProg(p) : '')
     : `<div class="card"><b>You</b>: ${unit(c.done)} of ${unit(c.total)} ${bar(c.done, c.total)}
 ${c.rem > 0 && !c.late ? `<p>You need <b>${unit(c.per)} a day</b> from today (${c.days} day${c.days > 1 ? 's' : ''}, counting today and the deadline)${tm ? `, about <b>${tm}</b> of reading a day at your speed` : ''}.</p>` : ''}
 ${c.rows.map((r) => `<div class="row between"><span>${esc(ITEM[r.id].title)}</span><span class="muted">${r.tot ? unit(r.done) + ' / ' + unit(r.tot) : 'length needed'}</span></div>`).join('')}
 <p class="note">${pace}${cur ? ' Up next: ' + esc(ITEM[cur.id].title) + '.' : ''}</p>
 ${cur ? `<div class="row"><button class="btn sm" data-act="prog" data-v="${cur.id}">Update my progress</button></div>` : ''}</div>`
 }
 ${(p.friends || [])
   .map((x) => {
     const n = FRIENDS[x.f],
       rem = Math.max(0, p.total - x.done),
       diff = x.done - c.done;
     return `<div class="card"><b>${esc(n)}</b> <span class="badge sample">simulated</span>: ${unit(x.done)} of ${unit(p.total)} ${bar(x.done, p.total)}
 <p>${diff === 0 ? 'You are at the same spot.' : diff > 0 ? `${esc(n)} is ${unit(diff)} ahead of you. Read ${unit(diff)} to catch up.` : `You are ${unit(-diff)} ahead of ${esc(n)}. Hold off on spoilers.`}</p>
 ${rem > 0 && !c.late ? `<p class="note">To finish together by ${fmtDay(p.end)}, ${esc(n)} needs about ${unit(rem / c.days)} a day.</p>` : ''}
 <div class="row"><button class="btn sm ghost" data-act="plbfriend" data-v="${p.id}|${x.f}">Log a day of reading for ${esc(n)} (simulated)</button></div></div>`;
   })
   .join('')}
 ${(p.friends || []).length ? `<p class="note">A book club would need real accounts: each member accepts the plan and their progress comes from their own entries. The friends here are invented, and their progress is made up for this demo.</p>` : ''}</section>`;
}
function serPanel(x) {
  const r = serRes(x);
  return `<div class="card"><b>${esc(x.n)}</b> <span class="muted">· ${r.length} ${x.type === 'film' ? 'films' : 'books'}</span><ol style="margin:6px 0 6px 18px;padding:0">${r.map((i) => `<li>${esc(i.t)}${i.y ? ' (' + i.y + ')' : ''}${i.id ? '' : ' <span class="note">will be added to your library list</span>'}</li>`).join('')}</ol>
 <div class="row"><button class="btn sm" data-act="plserplan" data-v="${x.k}">Plan this series</button><button class="btn sm ghost" data-act="plser" data-v="${x.k}">Close</button></div>
 <p class="note">Series lists are typed in by hand and could be incomplete or wrong. Check them, and run times and lengths still come from you.</p></div>`;
}
function serUI(type) {
  const defs = serOf(type),
    op = defs.find((x) => x.k === ui.plOpen);
  return `<h3>Find a series</h3><label class="fld" style="max-width:none">Search<input id="pl-q" type="search" autocomplete="off" placeholder="${type === 'film' ? 'Try Harry Potter, or a film title' : 'Try Harry Potter, or a book title'}" value="${esc(ui.plq || '')}" aria-controls="pl-sug"></label><div id="pl-sug" aria-live="polite"></div>
 <div class="row">${defs.map((x) => `<button class="chip" aria-pressed="${ui.plOpen === x.k}" aria-expanded="${ui.plOpen === x.k}" data-act="plser" data-v="${x.k}">${esc(x.n)} (${x.items.length})</button>`).join('')}</div>${op ? serPanel(op) : ''}`;
}
function drawShowSug() {
  const el = document.getElementById('pl-ssug');
  if (!el) return;
  const q = (ui.plsq || '').trim().toLowerCase(),
    words = q.split(/\s+/).filter(Boolean);
  if (!words.length) {
    el.innerHTML = '';
    return;
  }
  const L = CATALOG.filter(
    (c) =>
      c.type === 'tv' && seasonsOf(c.id) && words.every((w) => c.title.toLowerCase().includes(w)),
  ).slice(0, 6);
  el.innerHTML = L.length
    ? L.map(
        (c) =>
          `<button class="card" style="text-align:left;display:block;width:100%;color:inherit;font:inherit" data-act="plshow" data-v="${c.id}"><b>${esc(c.title)}</b> <span class="muted">${esc(c.by || '')}${c.year ? ' · ' + c.year : ''}</span></button>`,
      ).join('') + '<p class="note">Searching the sample catalog only.</p>'
    : '<p class="muted">No show with episode counts matches. The prototype only plans shows whose seasons it knows.</p>';
}
function drawPlSug() {
  const el = document.getElementById('pl-sug');
  if (!el) return;
  const d = ui.pl,
    q = (ui.plq || '').trim().toLowerCase();
  if (!d || !q) {
    el.innerHTML = '';
    return;
  }
  const type = d.kind === 'book' ? 'book' : 'film',
    ser = serOf(type)
      .filter(
        (x) => x.n.toLowerCase().includes(q) || x.items.some((i) => i[0].toLowerCase().includes(q)),
      )
      .slice(0, 3);
  const one = CATALOG.filter((c) => c.type === type && c.title.toLowerCase().includes(q)).slice(
    0,
    6,
  );
  const act = type === 'film' ? 'plchip' : 'plbsel';
  el.innerHTML =
    ser.length || one.length
      ? `<div class="row">${ser.map((x) => `<button class="btn sm ghost" data-act="plser" data-v="${x.k}">Series: ${esc(x.n)}</button>`).join('')}${one.map((c) => `<button class="btn sm ghost" data-act="${act}" data-v="${c.id}">${type === 'film' ? (d.items.includes(c.id) ? '✓ ' : '+ ') : ''}${esc(c.title.replace(/\s*\(\d{4}\)$/, ''))}${c.year ? ' (' + c.year + ')' : ''}</button>`).join('')}</div>`
      : '<p class="note">No match in the sample catalog or the series list.</p>';
}
const WDN = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const wdOf = (x) => (Dt(x).getDay() + 6) % 7;
const addD = (x, n) => {
  const d = Dt(x);
  d.setDate(d.getDate() + n);
  return (
    d.getFullYear() +
    '-' +
    String(d.getMonth() + 1).padStart(2, '0') +
    '-' +
    String(d.getDate()).padStart(2, '0')
  );
};
const weekOK = (from, x, gw) =>
  gw <= 1 || Math.floor(dayDiff(addD(from, -wdOf(from)), x) / 7) % gw === 0;
const firstDay = (from, days) => {
  for (let x = from, g = 0; g < 8; x = addD(x, 1), g++) if (days[wdOf(x)]) return x;
  return from;
};
const schDates = (from, end, days, gw) => {
  gw = +gw || 1;
  const f0 = firstDay(from, days),
    o = [];
  for (let d = from, g = 0; d <= end && g < 900; d = addD(d, 1), g++)
    if (days[wdOf(d)] && weekOK(f0, d, gw)) o.push(d);
  return o;
};
function schForward(d, T, D) {
  const pace = +d.pace || (d.kind === 'marathon' ? 1 : 0);
  if (!pace || T - D <= 0 || !d.days.some(Boolean)) return null;
  const need = Math.ceil((T - D) / pace),
    gw = +d.gap || 1,
    f0 = firstDay(d.from, d.days),
    o = [];
  for (let x = d.from, g = 0; o.length < need && g < 5000; x = addD(x, 1), g++)
    if (d.days[wdOf(x)] && weekOK(f0, x, gw)) o.push(x);
  return { need, dates: o, finish: o.length ? o[o.length - 1] : null, pace };
}
function noDateHTML(d) {
  const td = draftTD(d);
  if (!td) return '<p class="note">Pick what to plan first.</p>';
  if (td.T - td.D <= 0) return '<p class="note">Nothing left to plan.</p>';
  const pace = +d.pace || (d.kind === 'marathon' ? 1 : 0);
  if (!pace)
    return '<div class="card"><b>The math</b><p class="note">Enter an amount per session and the app tells you when you will finish. Or add a finish date.</p></div>';
  const f = schForward(d, td.T, td.D);
  if (!f || !f.finish) return '<p class="note">Pick at least one day.</p>';
  return `<div class="card" role="status"><b>The math</b><p>${td.T - td.D} left at ${pace} per session on ${esc(daysTxt(d.days))}${+d.gap > 1 ? ', every ' + d.gap + ' weeks' : ''}: ${f.need} session${f.need > 1 ? 's' : ''}.</p><p><b>At this pace you would finish on ${fmtDay(f.finish)}.</b></p><p class="note">This assumes you keep to the schedule.</p></div><div class="row"><button class="btn" data-act="plsave">Save this plan</button></div>`;
}
const schTargets = (done, T, N) =>
  Array.from({ length: N }, (_, k) => done + Math.round(((T - done) * (k + 1)) / N));
const daysTxt = (days) =>
  days.every(Boolean) ? 'every day' : WDN.filter((_, i) => days[i]).join(', ');
/* chapters: start pages typed in by the user (or an even split from a chapter count, marked as an estimate) */
const chapOf = (id) => ((S.bk && S.bk.chap) || {})[id] || null;
const chapPos = (ch, tot, pg) => {
  let i = 0;
  while (i + 1 < ch.length && ch[i + 1] - 1 <= pg) i++;
  const a = ch[i] - 1,
    b = i + 1 < ch.length ? ch[i + 1] - 1 : tot;
  return i + (b > a ? Math.min(1, Math.max(0, (pg - a) / (b - a))) : 0);
};
const hasChap = (ids) => ids.length > 0 && ids.every((id) => chapOf(id) && bkPages(id));
function chapSpan(ids, from, to) {
  let off = 0,
    sum = 0;
  for (const id of ids) {
    const tot = bkPages(id),
      ch = chapOf(id);
    if (!tot || !ch) return null;
    const a = Math.max(from, off),
      b = Math.min(to, off + tot);
    if (b > a) sum += chapPos(ch, tot, b - off) - chapPos(ch, tot, a - off);
    off += tot;
  }
  return sum;
}
function pageRange(ids, from, to) {
  let off = 0;
  const o = [];
  for (const id of ids) {
    const tot = bkPages(id) || 0,
      a = Math.max(from, off),
      b = Math.min(to, off + tot);
    if (b > a)
      o.push(
        (ids.length > 1 ? ITEM[id].title.replace(/^Harry Potter and the /, '') + ', ' : '') +
          (b - a === 1 ? 'page ' + (a - off + 1) : 'pages ' + (a - off + 1) + ' to ' + (b - off)),
      );
    off += tot;
  }
  return o.join('; ');
}
const halfTxt = (x) => {
  const r = Math.round(x * 2) / 2;
  return r <= 0 ? 'less than half a chapter' : r === 1 ? '1 chapter' : r + ' chapters';
};
/* adapters: how much, how far, and how to move progress, for each kind of plan */
const schUnits = (p) =>
  p.kind === 'films'
    ? { T: p.items.length, D: (p.seen || []).filter((x) => p.items.includes(x)).length }
    : p.kind === 'show'
      ? { T: planGoal(p).goal, D: Math.min(epsDone(p.itemId), planGoal(p).goal) }
      : (() => {
          const c = bkCalc(p.ids, p.mode, p.end);
          return { T: c.total, D: c.done };
        })();
function schAmount(p, from, to) {
  if (p.kind === 'films') {
    const n = to - from;
    return `${n} film${n === 1 ? '' : 's'}: ${p.items
      .slice(from, to)
      .map((id) => (ITEM[id] ? ITEM[id].title.replace(/\s*\(\d{4}\)$/, '') : '?'))
      .join(', ')}`;
  }
  if (p.kind === 'show') {
    const n = to - from;
    return `${n} episode${n === 1 ? '' : 's'}: ${epLabel(p.itemId, from + 1)}${n > 1 ? ' to ' + epLabel(p.itemId, to) : ''}`;
  }
  if (p.mode === 'audio')
    return `${fmtDur(to - from)} (listen from ${fmtDur(from)} to ${fmtDur(to)})`;
  const n = to - from,
    pr = pageRange(p.ids, from, to);
  if (p.sch.unit === 'ch' && hasChap(p.ids)) {
    const c = chapSpan(p.ids, from, to);
    return `${halfTxt(c)} (${pr})`;
  }
  return `${n} page${n === 1 ? '' : 's'} (${pr})`;
}
/* Ticking a film adds a watch to the library: new titles are added as watched today (unrated); already-watched ones get another pass, keeping rating and notes, and the date moves to today. */
function libWatch(id) {
  let r = rec(id);
  if (!r) {
    S.records.push({
      id: 'r_' + id,
      itemId: id,
      status: 'done',
      rating: null,
      date: today(),
      detail: {},
      stood: [],
      note: '',
      source: 'manual',
    });
    return;
  }
  if (r.status === 'done') {
    (r.rounds = r.rounds || []).push({ s: r.started || null, f: r.date || today() });
    r.date = today();
  } else {
    r.status = 'done';
    r.date = today();
  }
}
function schSetDone(p, n) {
  if (p.kind === 'films') {
    const nx = p.items.slice(0, Math.max(0, Math.min(p.items.length, n)));
    nx.forEach((id) => {
      if (!(p.seen || []).includes(id)) libWatch(id);
    });
    p.seen = nx;
    return;
  }
  if (p.kind === 'show') {
    const g = planGoal(p);
    n = Math.max(0, Math.min(g.goal, n));
    let r = rec(p.itemId);
    if (!r) {
      r = {
        id: 'r_' + p.itemId,
        itemId: p.itemId,
        status: 'progress',
        rating: null,
        date: today(),
        detail: {},
        stood: [],
        note: '',
        source: 'manual',
      };
      S.records.push(r);
    }
    r.detail = r.detail || {};
    r.detail.eps = n;
    r.date = today();
    const tot = g.SE.reduce((a, b) => a + b, 0);
    if (n >= tot) r.status = 'done';
    else if (r.status === 'planned' || r.status === 'stopped' || r.status === 'done')
      r.status = 'progress';
    return;
  }
  let left = Math.max(0, n);
  p.ids.forEach((id) => {
    const tot = bkTotal(id, p.mode) || 0,
      take = Math.min(tot, left);
    left -= take;
    let r = rec(id);
    if (!r && take > 0) {
      r = {
        id: 'r_' + id,
        itemId: id,
        status: 'progress',
        rating: null,
        date: today(),
        detail: p.mode === 'audio' ? { format: 'Audiobook' } : {},
        stood: [],
        note: '',
        source: 'manual',
      };
      S.records.push(r);
    }
    if (!r) return;
    r.detail = r.detail || {};
    if (tot && take >= tot) {
      if (r.status !== 'done') {
        r.status = 'done';
        r.date = today();
      }
    } else {
      if (r.status === 'done' || r.status === 'planned' || r.status === 'stopped')
        r.status = take > 0 ? 'progress' : r.status;
      if (p.mode === 'audio') {
        r.detail.pct = tot ? Math.round((take / tot) * 100) : 0;
      } else r.detail.page = take;
      if (take > 0) r.date = today();
    }
  });
}
function schState(p) {
  const s = p.sch,
    U = schUnits(p),
    t = today();
  const ses = s.dates.map((d, i) => ({
    i,
    d,
    from: i ? s.targets[i - 1] : s.base,
    to: s.targets[i],
  }));
  ses.forEach((x) => {
    x.done = U.D >= x.to;
    x.past = x.d < t;
    x.today = x.d === t;
  });
  const missed = ses.filter((x) => x.past && !x.done),
    behind = missed.length,
    cur = ses.find((x) => !x.done) || null;
  const dueNow = ses.filter((x) => x.d <= t),
    exp = dueNow.length ? dueNow[dueNow.length - 1].to : s.base;
  const behindAmt = behind ? Math.max(0, missed[missed.length - 1].to - U.D) : 0,
    ahead = Math.max(0, U.D - exp);
  const left = ses.filter((x) => x.d >= t && !x.past),
    futureOpen = ses.filter((x) => x.d > t && !x.done);
  return { ...U, ses, behind, behindAmt, cur, exp, ahead, left, futureOpen, fin: U.D >= U.T };
}
const schUnitWord = (p, n) =>
  p.kind === 'films'
    ? Math.round(n) === 1
      ? '1 film'
      : Math.round(n) + ' films'
    : p.kind === 'show'
      ? Math.round(n) === 1
        ? '1 episode'
        : Math.round(n) + ' episodes'
      : p.mode === 'audio'
        ? fmtDur(Math.round(n))
        : Math.round(n) === 1
          ? '1 page'
          : Math.round(n) + ' pages';
function vSched(p) {
  const s = p.sch,
    st = schState(p),
    t = today(),
    pid = p.id;
  const bar = `<span class="pbar" aria-hidden="true"><i style="width:${st.T ? Math.round((st.D / st.T) * 100) : 0}%"></i></span>`;
  if (st.behind === 0 && s.ack) s.ack = 0;
  let h = `<div class="card"><b>Your schedule</b> <span class="note">${esc(daysTxt(s.days))} · ${fmtDay(p.start)} to ${fmtDay(p.end)}</span>
 <p><b>${schUnitWord(p, st.D)}</b> of ${schUnitWord(p, st.T)} done ${bar}</p>`;
  if (st.fin) h += `<p><b>Plan complete.</b> You reached the end.</p>`;
  else {
    if (st.behind > 0 && st.behind > (s.ack || 0)) {
      const M = st.left.length,
        np = M ? Math.ceil((st.T - st.D) / M) : 0;
      h += `<div class="card" role="status"><b>You are ${st.behind} session${st.behind > 1 ? 's' : ''} behind.</b> <span class="note">About ${schUnitWord(p, st.behindAmt)} to catch up. Nothing has been checked off or changed for you.</span>
   <div style="display:grid;gap:8px;margin-top:6px"><div><button class="btn sm ghost" data-act="schkeep" data-v="${pid}">Keep the plan as is</button><div class="note">The plan stays exactly the same. You catch up on your own, for example with a double session.</div></div>
   ${M ? `<div><button class="btn sm" data-act="schadjust" data-v="${pid}">Adjust the plan</button><div class="note">Spreads what is left over the ${M} session${M > 1 ? 's' : ''} you have left: about ${schUnitWord(p, np)} each.</div></div>` : `<div class="note">Your last session has passed. Pick a new end date and the rest is spread from today.</div><div class="row"><input type="date" id="se-${pid}" value="${addD(t, 14)}" min="${t}" style="width:auto"><button class="btn sm" data-act="schextend" data-v="${pid}">Spread to this date</button></div>`}</div></div>`;
    } else if (st.ahead > 0 && st.futureOpen.length && st.ahead > (s.ackA || 0)) {
      const M = st.left.length,
        np = M ? Math.ceil((st.T - st.D) / M) : 0;
      h += `<div class="card" role="status"><b>You are ahead by ${schUnitWord(p, st.ahead)}.</b> <span class="note">Nothing in the plan has changed.</span>
   <div style="display:grid;gap:8px;margin-top:6px"><div><button class="btn sm ghost" data-act="schkeep" data-v="${pid}">Keep the plan as is</button><div class="note">Sessions you have already covered tick off by themselves.</div></div>
   <div><button class="btn sm" data-act="schadjust" data-v="${pid}">Adjust the plan</button><div class="note">Lightens the ${M} session${M > 1 ? 's' : ''} left: about ${schUnitWord(p, np)} each.</div></div></div></div>`;
    }
    const c = st.cur;
    if (c) {
      h += `<p><b>${c.today ? 'Today' : c.past ? 'Next up (missed ' + fmtDay(c.d) + ')' : 'Next session, ' + fmtDay(c.d)}:</b> ${esc(schAmount(p, Math.max(c.from, st.D), c.to))}</p>
   <div class="row"><button class="btn sm" data-act="schcheck" data-v="${pid}|${c.i}">${c.to >= st.T ? 'Finish plan' : 'Mark this session done'}</button></div>
   <div class="row"><label class="note" for="sl-${pid}">Did a different amount? Add ${p.kind === 'films' ? 'films' : p.kind === 'show' ? 'episodes' : p.mode === 'audio' ? 'minutes' : 'pages'}</label><input type="number" id="sl-${pid}" min="1" max="9999" style="width:90px"><button class="btn sm ghost" data-act="schlog" data-v="${pid}">Add</button></div>`;
    }
  }
  const lastDone = [...st.ses].reverse().find((x) => x.done);
  h += `<details><summary>All sessions (${st.ses.length})</summary><div style="display:grid;gap:4px;margin-top:6px">${st.ses.map((x) => `<div class="row between" style="${x.done ? 'opacity:.6' : ''}"><span>${x.done ? '✓ ' : x.past ? '! ' : ''}${fmtDay(x.d)}: ${esc(schAmount(p, x.from, x.to))}</span>${x.done && lastDone && x.i === lastDone.i ? `<button class="btn sm ghost" data-act="schundo" data-v="${pid}|${x.i}">Undo</button>` : ''}</div>`).join('')}</div></details>
 <div class="row"> <label class="note" style="display:flex;align-items:center;gap:8px"><input type="checkbox" data-act="schrem" data-v="${pid}" ${s.remind && s.remind.on ? 'checked' : ''}> Remind me${s.remind && s.remind.on ? ' at ' + fmtClock(s.remind.time.split(':')[0] * 60 + +s.remind.time.split(':')[1]) : ''}</label>${s.remind && s.remind.on ? '<span class="badge sample">simulated</span>' : ''}</div>
 ${s.remind && s.remind.on ? '<p class="note">The reminder is a saved setting only. This prototype cannot send notifications; a real app would need push notifications on the phone.</p>' : ''}
 ${s.adj && s.adj.length ? `<p class="note">Adjusted ${s.adj.length} time${s.adj.length > 1 ? 's' : ''}. Latest: ${fd(s.adj[s.adj.length - 1].on)}.</p>` : ''}
 <p class="note">${p.kind === 'films' ? 'Checking a session adds those films to your library as watched, or counts another watch.' : 'Progress here is your library progress for ' + (p.kind === 'show' ? 'the show' : 'the book') + '. Checking a session updates it.'}</p></div>`;
  return h;
}
const mkSch = (d, T, D, unit) => {
  let dates = schDates(d.from, d.end, d.days, d.gap),
    targets = schTargets(D, T, dates.length);
  if (!d.end) {
    const p0 = +d.pace || (unit === 'film' ? 1 : 0),
      f = schForward(d, T, D);
    if (f && p0) {
      dates = f.dates;
      targets = dates.map((_, k) => Math.min(T, D + p0 * (k + 1)));
    }
  }
  const pc = +d.pace || (unit === 'film' ? 1 : 0);
  if (pc > 0) {
    const need = Math.max(1, Math.ceil((T - D) / pc));
    if (dates.length >= need) {
      dates = dates.slice(0, need);
      targets = dates.map((_, k) => Math.min(T, D + pc * (k + 1)));
    }
  }
  return {
    days: d.days.slice(),
    dates,
    targets,
    base: D,
    pace: pc || null,
    unit,
    remind: { on: !!d.remind, time: d.rtime },
    ack: 0,
    ackA: 0,
    adj: [],
  };
};
const chapEnter = (id) => {
  const ch = chapOf(id),
    est = S.bk.chapEst && S.bk.chapEst[id];
  return `<div class="row"><label class="note" for="ch-${id}">${esc(ITEM[id].title)}: ${ch ? ch.length + ' chapters entered' + (est ? ' (even split, an estimate)' : '') : 'no chapters entered'}</label>${bkPages(id) ? `<input type="text" id="ch-${id}" placeholder="chapter start pages, or a chapter count" style="width:210px"><button class="btn sm" data-act="chapsave" data-v="${id}">Save</button>` : '<span class="note">Enter the page count first.</span>'}${ch ? `<button class="btn sm ghost" data-act="chapclear" data-v="${id}">Clear</button>` : ''}</div>`;
};
const bkUnitUI = (d, ids) => {
  if (d.bmode === 'audio' || !ids.length) return '';
  const ok = hasChap(ids),
    eff = d.unit === 'ch' && ok;
  return `<div><b>Show each session as</b><div class="row" style="margin-top:6px"><button class="chip" aria-pressed="${eff}" data-act="plunit" data-v="ch">Chapters</button><button class="chip" aria-pressed="${!eff}" data-act="plunit" data-v="pg">Pages</button></div>${d.unit === 'ch' && !ok ? '<p class="note">Chapters need chapter start pages for every book. Until then the plan uses pages.</p>' : ''}<details><summary>Chapter details${ids.every((id) => chapOf(id)) ? ' (entered)' : ''}</summary><div style="display:grid;gap:6px;margin-top:6px">${ids.map(chapEnter).join('')}<p class="note">I have no chapter data and chapter pages differ by edition. Type your edition's start pages, like 1, 14, 31, or just the number of chapters for an even-split estimate.</p></div></details></div>`;
};
const draftTD = (d) => {
  if (d.kind === 'show') {
    const g = planGoal({ itemId: d.itemId, through: d.through });
    return g ? { T: g.goal, D: Math.min(epsDone(d.itemId), g.goal) } : null;
  }
  if (d.kind === 'book') {
    const c = bkCalc(bkItems(d.bsel), d.bmode, d.end);
    return c.known ? { T: c.total, D: c.done } : null;
  }
  if (d.kind === 'marathon' && d.spread && d.items.length) return { T: d.items.length, D: 0 };
  return null;
};
function schSuggest(d, T, D) {
  const pace = +d.pace || 0;
  if (!pace || T - D <= 0) return null;
  const rem = T - D,
    needed = Math.max(1, Math.ceil(rem / pace)),
    ds = schDates(today(), d.end, d.days, d.gap),
    avail = ds.length;
  if (needed <= avail) return { ok: true, needed, avail, start: ds[avail - needed] };
  let fin = null,
    cnt = 0;
  for (let x = today(), g = 0; g < 2000 && !fin; x = addD(x, 1), g++) {
    if (d.days[wdOf(x)] && ++cnt >= needed) fin = x;
  }
  let addDay = null;
  for (let k = 0; k < 7 && addDay == null; k++) {
    if (!d.days[k]) {
      const d2 = d.days.slice();
      d2[k] = 1;
      if (schDates(today(), d.end, d2, d.gap).length >= needed) addDay = k;
    }
  }
  return { ok: false, needed, avail, needPace: avail ? Math.ceil(rem / avail) : null, fin, addDay };
}
const paceHTML = (d, T, D, u) => {
  const sg = schSuggest(d, T, D);
  if (!sg) return '';
  if (sg.ok)
    return `<div class="card" role="status"><b>Suggested start: ${fmtDay(sg.start)}</b><p class="note">${sg.needed} session${sg.needed > 1 ? 's' : ''} of ${d.pace} ${+d.pace === 1 ? u.replace(/s$/, '') : u} on ${esc(daysTxt(d.days))} gets you there by ${fmtDay(d.end)}. This is the latest start that still works, and it assumes you keep to the schedule.</p>${d.from > sg.start ? '<p class="note"><b>Your start date is later than the suggested start.</b> The plan would then spread things out more than your pace, or run past your finish date.</p>' : ''}${d.from !== sg.start ? `<div class="row"><button class="btn sm" data-act="plsug" data-v="${sg.start}">Use the suggested start</button></div>` : ''}</div>`;
  return `<div class="card" role="status"><b>That pace does not fit.</b> <span class="note">${sg.needed} sessions are needed, but only ${sg.avail} fall on ${esc(daysTxt(d.days))} from today to ${fmtDay(d.end)}. Options:</span><ul style="margin:6px 0 6px 18px;padding:0">${sg.needPace ? `<li>Faster pace: about ${sg.needPace} ${u} per session.</li>` : ''}${sg.addDay != null ? `<li>Add ${WDN[sg.addDay]}.</li>` : ''}${sg.fin ? `<li>Later finish: starting today, you would finish ${fmtDay(sg.fin)}.</li>` : ''}</ul><div class="row">${sg.needPace ? `<button class="btn sm ghost" data-act="plfast" data-v="${sg.needPace}">Use the faster pace</button>` : ''}${sg.addDay != null ? `<button class="btn sm ghost" data-act="plday" data-v="${sg.addDay}">Add ${WDN[sg.addDay]}</button>` : ''}${sg.fin ? `<button class="btn sm ghost" data-act="plfin" data-v="${sg.fin}">Move the finish date</button>` : ''}</div></div>`;
};
const schDraftOK = (d) => {
  if (!d.end) {
    const td = draftTD(d);
    return !!td && !!schForward(d, td.T, td.D);
  }
  const ds = schDates(d.from, d.end, d.days, d.gap);
  return ds.length > 0 && d.end >= d.from;
};
function schForm(d, u) {
  return `<div><b>Which days?</b><div class="row" style="margin-top:6px">${WDN.map((n, i) => `<button class="chip" aria-pressed="${!!d.days[i]}" data-act="plday" data-v="${i}">${n}</button>`).join('')}</div></div>
 <div class="row"><span class="note">${d.end ? 'You set a finish date.' : 'No finish date. The app will tell you when you will finish.'}</span><button class="btn sm ghost" data-act="plnoend">${d.end ? 'No finish date' : 'Add a finish date'}</button></div><div class="form"><label>Repeat<select id="pl-gap">${[1, 2, 3, 4].map((n) => `<option value="${n}" ${(+d.gap || 1) === n ? 'selected' : ''}>${n === 1 ? 'Every week' : 'Every ' + n + ' weeks'}</option>`).join('')}</select></label><label>Start date<input type="date" id="pl-from" value="${d.from}" min="${today()}"></label><label>${esc(u || 'Amount')} per session (optional)<input type="number" id="pl-pace" min="1" max="9999" value="${d.pace || ''}" placeholder="optional"></label></div><p class="note">With a finish date and no amount, the app spreads everything across your days. With an amount and a finish date, it suggests when to start. With an amount and no finish date, it tells you when you will finish. One film every two weeks: pick one day, choose Every 2 weeks, amount 1.</p>
 <div class="row"> <label class="note" style="display:flex;align-items:center;gap:8px"><input type="checkbox" id="pl-rem" ${d.remind ? 'checked' : ''}> Remind me (simulated)</label>${d.remind ? `<input type="time" id="pl-rtime" value="${d.rtime}" style="width:auto">` : ''}</div>`;
}
function schPreview(d, T, D, kind, ids, mode) {
  const ds = schDates(d.from, d.end, d.days, d.gap),
    N = ds.length;
  if (d.end < d.from)
    return '<p class="note">The end date has to be on or after the start date.</p>';
  if (!N)
    return '<p class="note">No session falls on those days between those dates. Pick other days or dates.</p>';
  const rem = T - D,
    per = rem / N,
    wk = Math.round(per * d.days.filter(Boolean).length * 10) / 10;
  let amt;
  if (kind === 'show')
    amt =
      per >= 1
        ? `about ${Math.round(per * 10) / 10} episodes`
        : `1 episode every ${Math.round((1 / per) * 10) / 10} sessions`;
  else if (kind === 'films')
    amt =
      per >= 1
        ? `about ${Math.round(per * 10) / 10} film${Math.round(per * 10) / 10 === 1 ? '' : 's'}`
        : `1 film every ${Math.round((1 / per) * 10) / 10} sessions`;
  else if (mode === 'audio') amt = `about ${fmtDur(Math.round(per))}`;
  else if (d.unit === 'ch' && hasChap(ids)) {
    const c = chapSpan(ids, D, T);
    amt = `about ${halfTxt(c / N)} (about ${Math.ceil(per)} pages)`;
  } else amt = `about ${Math.ceil(per)} pages`;
  return `<p><b>${N}</b> session${N > 1 ? 's' : ''} (${esc(daysTxt(d.days))}) from ${fmtDay(d.from)} to ${fmtDay(d.end)}.</p><p>That is <b>${amt}</b> per session${d.days.filter(Boolean).length < 7 ? ', so a bit more on each reading day than a daily plan' : ''}.</p><p class="note">About ${wk} ${kind === 'show' ? 'episodes' : kind === 'films' ? 'films' : mode === 'audio' ? 'minutes' : 'pages'} a week.</p>`;
}
function planDraft() {
  const d = new Date(),
    y = d.getFullYear(),
    xm = new Date(y, 11, 25);
  return {
    club: '',
    gap: 1,
    sh: [],
    spread: false,
    pace: null,
    days: [true, true, true, true, true, true, true],
    from: today(),
    remind: false,
    rtime: '08:00',
    unit: 'ch',
    kind: 'show',
    itemId: 't7',
    through: 99,
    end: (xm < new Date(y, d.getMonth(), d.getDate()) ? y + 1 : y) + '-12-25',
    friend: '',
    bsel: '',
    bmode: 'pages',
    bfr: [],
    items: [],
    date: today(),
    startTime: '18:00',
    brk: 10,
  };
}
const planDone = (p) => {
  if (p.sch) return schState(p).fin;
  if (p.kind === 'show') {
    const m = planCalc(p);
    return !!m && m.rem === 0;
  }
  if (p.kind === 'book') {
    const c = bkCalc(p.ids, p.mode, p.end);
    return c.known && c.rem <= 0;
  }
  if (p.kind === 'marathon')
    return p.items.length > 0 && p.items.every((x) => (p.seen || []).includes(x));
  return false;
};
const planName = (p) =>
  p.kind === 'show'
    ? ITEM[p.itemId]
      ? ITEM[p.itemId].title
      : 'Show'
    : p.kind === 'book'
      ? bkName(p.ids)
      : p.kind === 'films'
        ? 'Films over time'
        : 'Movie marathon';
const delBtn = (p) =>
  `<button class="btn sm ghost" data-act="pldel" data-v="${p.id}">${p.by && p.by !== 'me' ? 'Remove from my Plans' : 'Delete plan'}</button>`;
const planTag = (p) => {
  const c = p.club && (S.clubs || []).find((x) => x.id === p.club);
  return (
    (c ? `<span class="badge">${esc(c.name)}</span> ` : '') +
    (p.shared && p.shared.length
      ? `<span class="badge sample">with ${esc(p.shared.map((f) => FRIENDS[f]).join(', '))} · simulated</span> `
      : '') +
    (p.by && p.by !== 'me' && FRIENDS[p.by]
      ? `<span class="badge sample">started by ${esc(FRIENDS[p.by])} · simulated</span>`
      : '')
  );
};
const planCard = (p) =>
  p.kind === 'marathon'
    ? vPlanMarathon(p)
    : p.kind === 'films'
      ? vPlanFilms(p)
      : p.kind === 'book'
        ? vPlanBook(p)
        : vPlanShow(p);
function vPlanFilms(p) {
  const names = p.items.map((id) => ITEM[id]).filter(Boolean);
  return `<section class="panel"><div class="row between"><h3>Films over time ${planTag(p)}</h3>${delBtn(p)}</div><p>${names.length} films, to finish by <b>${fmtDay(p.end)}</b>.</p>${vSched(p)}${p.club || (p.shared && p.shared.length) ? vClubProg(p) : ''}${vFilmChecks(p)}</section>`;
}
function vPlanDoneOld(p) {
  const end = p.end || p.date,
    dd = end && p.doneOn ? dayDiff(p.doneOn, end) : 0,
    v =
      dd > 0
        ? `Finished ${dd} day${dd > 1 ? 's' : ''} early.`
        : dd === 0
          ? 'Finished on time.'
          : `Finished ${-dd} day${-dd > 1 ? 's' : ''} after the planned end.`;
  return `<section class="panel"><div class="row between"><h3>${esc(planName(p))} ${planTag(p)}</h3><span class="badge">Completed</span></div><p>Ran ${fd(p.start || p.date || p.doneOn)} to ${fd(p.doneOn)}. ${v}</p><details><summary>Open plan</summary>${planCard(p)}</details></section>`;
}
const planProg = (p) => {
  if (p.sch) {
    const U = schUnits(p);
    return { D: U.D, T: U.T };
  }
  if (p.kind === 'show') {
    const m = planCalc(p);
    return m ? { D: m.mine, T: m.goal } : { D: 0, T: 0 };
  }
  if (p.kind === 'book') {
    const c = bkCalc(p.ids, p.mode, p.end || today());
    return { D: c.done, T: c.total };
  }
  if (p.kind === 'marathon')
    return { D: (p.seen || []).filter((x) => p.items.includes(x)).length, T: p.items.length };
  return { D: 0, T: 0 };
};
function vPlanMini(p, doneView) {
  const pr = planProg(p),
    pct = pr.T ? Math.round((pr.D / pr.T) * 100) : 0,
    open = ui.plExp === p.id,
    uw =
      p.kind === 'show'
        ? 'episodes'
        : p.kind === 'book'
          ? p.mode === 'audio'
            ? 'min'
            : 'pages'
          : 'films';
  let next,
    beh = '';
  if (doneView) {
    const end = p.end || p.date,
      dd = end && p.doneOn ? dayDiff(p.doneOn, end) : 0;
    next = `Ran ${fd(p.start || p.date || p.doneOn)} to ${fd(p.doneOn)}. ${dd > 0 ? 'Finished ' + dd + ' day' + (dd > 1 ? 's' : '') + ' early.' : dd === 0 ? 'Finished on time.' : 'Finished ' + -dd + ' day' + (-dd > 1 ? 's' : '') + ' after the planned end.'}`;
  } else if (p.sch) {
    const st = schState(p);
    if (st.behind > 0)
      beh = `<span class="badge">${st.behind} session${st.behind > 1 ? 's' : ''} behind</span>`;
    if (st.cur) {
      next = 'Next: ' + fmtDay(st.cur.d) + ', ' + schAmount(p, st.cur.from, st.cur.to);
    } else next = 'All sessions done';
  } else {
    next = 'On ' + fmtDay(p.end || p.date);
  }
  return `<div class="plmini"><div style="display:flex;align-items:center;gap:12px"><button class="plmain" data-act="plexp" data-v="${p.id}" aria-expanded="${open}"><span class="row between" style="gap:6px"><b>${esc(planName(p))}</b><span class="chev" aria-hidden="true">${open ? '⌃' : '›'}</span></span><span>${planTag(p)}${beh}</span>${doneView ? '' : `<span class="pbar" aria-hidden="true"><i style="width:${pct}%"></i></span><span class="note">${pr.D} of ${pr.T} ${uw}</span>`}<span class="note">${esc(next)}</span></button></div></div>`;
}
const planRow = (p, d) => vPlanMini(p, d) + (ui.plExp === p.id ? planCard(p) : '');
function clJoinDraft() {
  const j = ui.clJoin;
  if (!j) return null;
  const c = (S.clubs || []).find((x) => x.id === j.c),
    src = S.plans.find((x) => x.id === j.p);
  if (!c || !src) return null;
  const d = planDraft();
  d.club = c.id;
  d.from = today();
  const e = src.end && src.end >= today() ? src.end : addD(today(), 28);
  if (src.kind === 'show') {
    d.kind = 'show';
    d.itemId = src.itemId;
    d.through = src.through || 99;
  } else if (src.kind === 'book') {
    d.kind = 'book';
    d.bsel = src.ids.length > 1 ? 'ids:' + src.ids.join(',') : src.ids[0];
    d.bmode = src.mode || 'pages';
    d.unit = src.sch && src.sch.unit === 'ch' ? 'ch' : 'pg';
  } else if (src.kind === 'films') {
    d.kind = 'marathon';
    d.spread = true;
    d.items = src.items.slice();
  } else return null;
  d.end = e;
  if (src.sch) d.days = src.sch.days.slice();
  return d;
}
const clubPlanFor = (c, id, mine) =>
  S.plans.find(
    (p) =>
      p.club === c.id &&
      (mine ? p.by === 'me' : p.by !== 'me') &&
      (p.itemId === id || (p.ids || []).includes(id) || (p.items || []).includes(id)),
  );
function vJoinPrev(c) {
  const j = ui.clJoin,
    src = j && S.plans.find((x) => x.id === j.p);
  if (!src) return '';
  const s0 = src.sch,
    per = s0 && s0.targets.length ? schUnitWord(src, s0.targets[0] - s0.base) : '';
  return `<div class="card" role="region" aria-label="Plan preview"><b>${esc(planName(src))}</b> ${planTag(src)}<p class="note">This is the club's plan. Nothing changes until you choose below.</p><ul style="margin:6px 0 6px 18px;padding:0"><li>Days: ${s0 ? esc(daysTxt(s0.days)) : 'one day'}</li><li>${fmtDay(src.start || src.date)} to ${fmtDay(src.end || src.date)}</li>${per ? `<li>About ${per} per session</li>` : ''}</ul><p class="note">If you join, your own copy is added to your Plans, starting from your progress. Your schedule and progress stay yours, even if you move at a different pace. The club view still shows everyone side by side.</p><div class="row"><button class="btn" data-act="cljoinyes">Yes, join this plan</button><button class="btn ghost" data-act="clstart" data-v="${c.id}|${j.it}">Make my own version</button><button class="btn sm ghost" data-act="cljoinx">Cancel</button></div></div>`;
}
function vPlans() {
  ensureClubSample();
  let ch = false;
  S.plans.forEach((p) => {
    let dn = false;
    try {
      dn = planDone(p);
    } catch (e) {}
    if (dn && !p.doneOn) {
      p.doneOn = today();
      ch = true;
    } else if (!dn && p.doneOn) {
      delete p.doneOn;
      ch = true;
    }
  });
  if (ch) save();
  const actP = S.plans.filter((p) => !p.doneOn),
    doneP = S.plans.filter((p) => p.doneOn),
    pv = ui.plv === 'done' ? 'done' : 'active';
  const d = ui.pl || (ui.pl = planDraft());
  const films = CATALOG.filter((c) => c.type === 'film');
  const fsel = `<label>Watching with<select id="pl-friend"><option value="">Just me</option>${PLAN_FRIENDS.map((f) => `<option value="${f}"${d.friend === f ? ' selected' : ''}>${esc(FRIENDS[f])} (sample friend)</option>`).join('')}</select></label>`;
  let form, prev;
  if (d.kind === 'show') {
    const SE = seasonsOf(d.itemId) || [1],
      k = Math.min(d.through, SE.length);
    const tmp = {
        itemId: d.itemId,
        through: k,
        end: d.end,
        start: today(),
        startEps: epsDone(d.itemId),
        friend: d.friend || null,
        fEps: 0,
      },
      m = planCalc(tmp);
    form = `<div style="display:grid;gap:6px"><label>Show<input id="pl-sq" type="search" autocomplete="off" placeholder="Start typing a show" value="${esc(ui.plsq || '')}" aria-controls="pl-ssug"></label><div id="pl-ssug" aria-live="polite"></div><p><b>Selected:</b> ${esc(ITEM[d.itemId] ? ITEM[d.itemId].title : 'none')}</p></div><div class="form">
  <label>Finish<select id="pl-through">${SE.map((n, i) => `<option value="${i + 1}"${k === i + 1 ? ' selected' : ''}>${i + 1 === SE.length ? 'The whole series' : 'Through Season ' + (i + 1)}</option>`).join('')}</select></label>
  <label>By this date (optional)<input type="date" id="pl-end" value="${d.end || ''}" min="${today()}"></label>${d.club ? '' : fsel}</div>${schForm(d, 'Episodes')}${clubSel(d)}`;
    const nS = schDates(d.from, d.end, d.days, d.gap).length;
    prev = m
      ? m.late || d.end < today()
        ? '<p class="note">Pick a date that is today or later.</p>'
        : `<div class="card"><b>The math</b><p>${m.mine} of ${m.goal} episodes watched, so <b>${m.rem}</b> to go.</p>${+d.pace ? paceHTML(d, m.goal, m.mine, 'episodes') : schPreview(d, m.goal, m.mine, 'show')}${m.rt != null && nS ? `<p>About <b>${fmtDur(Math.round((m.rt * m.rem) / nS))}</b> of watching per session (${fmtDur(m.remMin)} in total).</p>` : m.rt == null ? '<p class="note">Add a typical episode length on the show’s page to see time per session.</p>' : ''}</div>`
      : '';
    if (schDraftOK(d) && d.end >= today())
      prev += `<div class="row"><button class="btn" data-act="plsave">Save this plan</button></div>`;
  } else if (d.kind === 'book') {
    const ids = bkItems(d.bsel),
      c = bkCalc(ids, d.bmode, d.end),
      au = d.bmode === 'audio';
    form =
      serUI('book') +
      `<p>${ids.length ? `<b>Selected:</b> ${esc(bkName(ids))}${ids.length > 1 ? ' (' + ids.length + ' books)' : ''}` : '<span class="note">Pick a series above, or search for a single book.</span>'}</p><div class="form"><label>Format<select id="pl-bmode"><option value="pages"${au ? '' : ' selected'}>Reading (pages)</option><option value="audio"${au ? ' selected' : ''}>Audiobook (length)</option></select></label><label>By this date (optional)<input type="date" id="pl-end" value="${d.end || ''}" min="${today()}"></label></div>${bkUnitUI(d, ids)}${schForm(d, au ? 'Minutes' : 'Pages')}${clubSel(d)}${d.club ? '' : `<div><b>Reading with (book club)</b><div class="row" style="margin-top:6px">${PLAN_FRIENDS.map((f) => `<button class="chip" aria-pressed="${(d.bfr || []).includes(f)}" data-act="plbfr" data-v="${f}">${esc(FRIENDS[f])}</button>`).join('')}</div><p class="note">Sample friends only. Their progress is simulated.</p></div>`}`;
    prev = !ids.length
      ? ''
      : c.late
        ? '<p class="note">Pick a date that is today or later.</p>'
        : c.miss.length
          ? `<div class="card"><b>I need ${au ? 'audiobook lengths' : 'page counts'}</b><p class="note">The prototype does not have ${au ? 'audiobook lengths' : 'page counts'} for ${c.miss.map((r) => esc(ITEM[r.id].title)).join(', ')}. Editions differ, so enter yours once and it is remembered.</p>${c.miss.map((r) => bkEnter(r.id, d.bmode)).join('')}</div>`
          : `<div class="card"><b>The math</b><p>${bkUnit(d.bmode, c.done)} of ${bkUnit(d.bmode, c.total)} done, so <b>${bkUnit(d.bmode, c.rem)}</b> to go.</p>${+d.pace ? paceHTML(d, c.total, c.done, au ? 'minutes' : 'pages') : schPreview(Object.assign({}, d, { unit: d.unit === 'ch' && hasChap(ids) ? 'ch' : 'pg' }), c.total, c.done, 'book', ids, d.bmode)}${au ? '' : `<label class="note">Your reading speed (pages per hour, optional)<input type="number" id="bk-speed" min="1" max="500" value="${S.bk.speed || ''}" style="width:90px"></label>`}</div>${schDraftOK(d) ? '<div class="row"><button class="btn" data-act="plsave">Save this plan</button></div>' : ''}`;
  } else {
    form =
      serUI('film') +
      `<div><b>Your marathon (${d.items.length})</b><div class="row" style="margin-top:6px">${
        d.items.length
          ? d.items
              .map((id) => ITEM[id])
              .filter(Boolean)
              .map(
                (c) =>
                  `<button class="chip" aria-pressed="true" data-act="plchip" data-v="${c.id}" aria-label="Remove ${esc(c.title)}">${esc(c.title)} ✕</button>`,
              )
              .join('')
          : '<span class="note">Nothing yet. Search or open a series above.</span>'
      }</div></div><details><summary>Or pick from every film in your library</summary><div class="row" style="margin-top:8px">${films.map((c) => `<button class="chip" aria-pressed="${d.items.includes(c.id)}" data-act="plchip" data-v="${c.id}">${esc(c.title)}</button>`).join('')}</div></details>
  <div class="row"><button class="chip" aria-pressed="${!d.spread}" data-act="plspread" data-v="0">All in one day</button><button class="chip" aria-pressed="${!!d.spread}" data-act="plspread" data-v="1">Spread over days</button></div>${clubSel(d)}${d.spread ? `<div class="form"><label>Finish all by<input type="date" id="pl-end" value="${d.end || ''}" min="${today()}"></label></div>${schForm(d, 'Films')}` : `<div class="form"><label>Day<input type="date" id="pl-date" value="${d.date}" min="${today()}"></label><label>Start time<input type="time" id="pl-start" value="${d.startTime}"></label><label>Break between films (minutes)<input type="number" id="pl-brk" min="0" max="120" value="${d.brk}"></label>${d.club ? '' : fsel}</div>`}`;
    const tmp = { items: d.items, startTime: d.startTime, brk: d.brk },
      S2 = marathonSched(tmp);
    prev = d.spread
      ? d.items.length
        ? `<div class="card"><b>The math</b><p>${d.items.length} film${d.items.length > 1 ? 's' : ''}.</p>${paceHTML(Object.assign({}, d, { pace: +d.pace || 1 }), d.items.length, 0, 'films')}</div>${schDraftOK(d) && d.end >= today() && ((x) => x && x.ok)(schSuggest(Object.assign({}, d, { pace: +d.pace || 1 }), d.items.length, 0)) ? '<div class="row"><button class="btn" data-act="plsave">Save this plan</button></div>' : ''}`
        : '<p class="note">Choose at least one film.</p>'
      : d.items.length
        ? `<div class="card"><b>The math</b><p>${S2.known ? `${d.items.length} film${d.items.length > 1 ? 's' : ''}, <b>${fmtDur(S2.total)}</b> of watching. Starting at ${fmtClock(d.startTime.split(':')[0] * 60 + +d.startTime.split(':')[1])}, you would finish around <b>${fmtClock(S2.end)}</b>.` : `Run times are missing for: ${S2.miss.map((c) => esc(c.title)).join(', ')}. You can enter them after you save the plan, or on each film’s page.`}</p></div><div class="row"><button class="btn" data-act="plsave">Save this plan</button></div>`
        : '<p class="note">Choose at least one film.</p>';
  }
  if (!d.end && !(d.kind === 'marathon' && !d.spread)) prev = noDateHTML(d);
  return `<h2 style="margin:6px 0 0">Plans</h2><p class="note">Friends and clubs in plans are simulated sample data.</p>
 <div class="row subnav"><button class="chip" aria-pressed="${pv === 'active'}" data-act="plview" data-v="active">Active (${actP.length})</button><button class="chip" aria-pressed="${pv === 'done'}" data-act="plview" data-v="done">Completed (${doneP.length})</button></div>
 ${pv === 'done' ? (doneP.length ? doneP.map((x) => planRow(x, true)).join('') : '<section class="panel"><p class="muted">No completed plans yet. When you finish one it moves here.</p></section>') : actP.length ? actP.map((x) => planRow(x, false)).join('') : '<section class="panel"><p class="muted">No active plans. Tap New plan to start one.</p></section>'}
 ${ui.plNew ? `<div class="sheet-bg" data-act="plnewclose"></div><div class="sheet plnew" role="dialog" aria-label="New plan"><div class="row between"><h3>New plan</h3><button class="btn sm ghost" data-act="plnewclose">Close</button></div><div class="row"><button class="chip" aria-pressed="${d.kind === 'show'}" data-act="plkind" data-v="show">Finish a show by a date</button><button class="chip" aria-pressed="${d.kind === 'marathon'}" data-act="plkind" data-v="marathon">Movie marathon</button><button class="chip" aria-pressed="${d.kind === 'book'}" data-act="plkind" data-v="book">Read a book or series</button></div>${form}${prev}</div>` : ''}
 ${pv === 'active' && !ui.plNew ? '<button class="fab plfab" data-act="plnew"><b>+</b> New plan</button>' : ''}`;
}

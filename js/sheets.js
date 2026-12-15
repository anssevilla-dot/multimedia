/* Pop-up sheets: quick log, progress, quick rating, episode rating, finish and change notices. */
function vNfm() {
  const c = ITEM[ui.nfm];
  if (!c) {
    ui.nfm = null;
    return '';
  }
  const tg = ui.nfmTags || [];
  const tags = c.tags.filter((t) => !ov(t).blocked);
  return `<div class="sheet-bg" data-act="cancel"></div><div class="sheet" style="max-height:88vh" role="dialog" aria-label="Not for me: ${esc(c.title)}"><div class="row between"><h3>Not for me: ${esc(c.title)}</h3><button class="btn sm ghost" data-act="cancel">Close</button></div>
 <p class="muted">Hiding it is always fine. If something about it put you off, tell me which part and I will show fewer ${TYPES[c.type].l.toLowerCase()} picks like that. It only affects ${TYPES[c.type].l.toLowerCase()}, since what you want from one format may differ from another.</p>
 <div class="note">Show me less of (optional)</div><div class="row">${tags.map((t) => `<button class="chip" aria-pressed="${tg.includes(t)}" data-act="nfmtag" data-v="${t}">${tn(t)}</button>`).join('')}</div>
 <div class="row" style="margin-top:12px"><button class="btn" data-act="nfmsave">${tg.length ? 'Hide it and show less of that' : 'Hide it'}</button></div>
 <p class="note">You can undo this right after, or later on your taste.</p></div>`;
}
function finSnap(id) {
  const r = rec(id);
  if (r)
    ui.fin = {
      id,
      prev: { status: r.status, date: r.date, detail: JSON.parse(JSON.stringify(r.detail || {})) },
    };
}
function vFin() {
  const f = ui.fin;
  if (!f || !ITEM[f.id]) return '';
  return `<div class="chg" role="status"><div class="row between"><b>Marked ${esc(ITEM[f.id].title)} as finished.</b><button class="btn sm ghost" data-act="finclose" aria-label="Dismiss">✕</button></div><div class="note">Tapped by mistake? Undo puts it back to how it was.</div><div class="row"><button class="btn sm" data-act="finundo">Undo</button></div></div>`;
}
function vChange() {
  const ch = ui.change;
  if (!ch) return '';
  const c = ITEM[ch.id];
  if (!c) return '';
  const nm = () => ch.out.map((i) => `“${esc(ITEM[i].title)}”`).join(', ');
  return `<div class="chg" role="status"><div class="row between"><b>Got it. ${esc(c.title)} is hidden.</b><button class="btn sm ghost" data-act="chgclose" aria-label="Dismiss">✕</button></div>
 ${ch.tags.length ? `<div>You will see fewer ${TYPES[ch.type].l.toLowerCase()} picks tagged ${ch.tags.map((t) => `<span class="tag">${tn(t)}</span>`).join(' ')}.</div>` : ''}
 ${ch.out.length ? `<div class="note">Also dropped out of your top picks: ${nm()}.</div>` : ch.tags.length ? `<div class="note">None of your other top picks changed.</div>` : ''}
 ${ch.inn.length ? `<div class="note">Moved up to fill the gap: ${ch.inn.map((i) => `“${esc(ITEM[i].title)}”`).join(', ')}.</div>` : ''}
 <div class="row"><button class="btn sm ghost" data-act="nfmundo">Undo</button></div></div>`;
}
function vQlog() {
  const it = ITEM[ui.qlog];
  if (!it) {
    ui.qlog = null;
    return '';
  }
  return `<div class="sheet-bg" data-act="cancel"></div><div class="sheet" style="max-height:88vh" role="dialog" aria-label="Log ${esc(it.title)}">${ui.fin && ui.fin.id === it.id ? vFin() : ''}${logForm(it, ui.qlogDone === it.id ? 'done' : null)}</div>`;
}
const niceEp = (l) => l.replace(/^S(\d+) E(\d+)$/, 'Season $1, Episode $2');
function progLine(c, d) {
  if (c.type === 'tv' || c.type === 'pod') {
    const n = d.eps || 0;
    return ` · ${n} ep done · next ${epLabel(c.id, n + 1)}`;
  }
  if (c.type === 'book' || c.type === 'film') {
    if (d.pct == null) return ' · no progress yet';
    return ` · ${d.pct}%${c.type === 'book' && d.page != null ? ' · p. ' + d.page + (d.pages ? ' of ' + d.pages : '') : ''}<span class="pbar" aria-hidden="true"><i style="width:${d.pct}%"></i></span>`;
  }
  return '';
}
function vProg() {
  const id = ui.prog,
    it = ITEM[id],
    r = rec(id);
  if (!it || !r || r.status !== 'progress') {
    ui.prog = null;
    return '';
  }
  const d = r.detail || {},
    t = it.type;
  let body;
  if (t === 'tv' || t === 'pod') {
    const n = d.eps || 0,
      next = epLabel(id, n + 1),
      SE = SEASONS[id],
      known = t === 'tv' && SE && SE.every((x) => x != null),
      total = known ? SE.reduce((a, b) => a + b, 0) : null;
    const just = ui.progLast && ui.progLast === n && n > 0,
      jl = just ? epLabel(id, n) : '',
      jp = just
        ? (S.parts[id] || []).find((p) => p.name && p.name.indexOf(jl) === 0 && p.rating != null)
        : null,
      rateBtn = just
        ? `<div class="card" role="status" style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-bottom:8px"><span>✓ Finished <b>${esc(jl)}</b>${jp ? ` · <span style="color:var(--star)">★</span> ${jp.rating}` : ''}</span><button class="btn sm" data-act="eprateopen" data-v="${id}">${jp ? 'Edit rating' : 'Rate it'}</button></div>`
        : '';
    body = `${rateBtn}<p>${n ? `You have finished <b>${n}</b> ${n === 1 ? 'episode' : 'episodes'}, through <b>${esc(epLabel(id, n))}</b>.` : 'No episodes finished yet.'}</p>
  <div class="nextup"><div class="note">Next up</div><div style="font-weight:600;margin-bottom:8px">${esc(niceEp(next))}${total != null && n >= total ? ' (past the seasons I have listed)' : ''}</div>
  <div class="row"><button class="btn" data-act="epfin" data-v="${id}">Finished ${esc(next)}</button>${n > 0 ? `<button class="btn sm ghost" data-act="epundo" data-v="${id}">Undo last</button>` : ''}</div></div>
  <details style="margin-top:10px"><summary>I am at a different spot</summary><div class="form" style="margin-top:8px">${known ? `<label>Finished through season<select id="pg-season">${SE.map((c, i) => `<option value="${i + 1}">Season ${i + 1}</option>`).join('')}</select></label><label>Episode<select id="pg-ep">${Array.from({ length: SE[0] }, (_, i) => `<option value="${i + 1}">Episode ${i + 1}</option>`).join('')}</select></label>` : `<label>Episodes finished so far<input type="number" id="pg-n" min="0" value="${n}"></label>`}</div><div class="row" style="margin-top:8px"><button class="btn sm" data-act="epset" data-v="${id}">Set my place</button></div></details>`;
  } else {
    const pct = d.pct ?? 0,
      book = t === 'book' && d.format !== 'Audiobook';
    body = `<label for="pg-pct">How far in <output id="pg-out" style="font-weight:700">${pct}%</output></label><div class="arow"><input type="range" class="slide" id="pg-pct" min="0" max="100" step="1" value="${pct}" aria-label="Percent complete"></div>
  ${book ? `<div class="form"><label>Page you are on<input type="number" id="pg-page" min="0" value="${d.page ?? ''}"></label><label>Total pages (optional)<input type="number" id="pg-total" min="1" value="${d.pages ?? ''}"></label></div><p class="note">Fill in the total pages and the page and percent follow each other.</p>` : ''}
  <div class="row" style="margin-top:8px"><button class="btn" data-act="progsave" data-v="${id}">Save progress</button></div>`;
  }
  return `<div class="sheet-bg" data-act="cancel"></div><div class="sheet" style="max-height:88vh" role="dialog" aria-label="Update progress for ${esc(it.title)}"><div class="row between"><h3>Update progress: ${esc(it.title)}</h3><button class="btn sm ghost" data-act="cancel">Close</button></div>${(r.rounds || []).length ? `<p class="note"><b>Round ${(r.rounds || []).length + 1 + (r.prior || 0)}.</b> Finishing it again will count as time ${(r.rounds || []).length + 1 + (r.prior || 0)}.</p>` : ''}${body}
  <div class="row" style="margin-top:12px;border-top:1px solid var(--line);padding-top:10px"><button class="btn ghost" data-act="progdone" data-v="${id}">I finished it</button></div></div>`;
}
function vQrate() {
  const id = ui.qrate,
    it = ITEM[id],
    r = rec(id);
  if (!it || !r) {
    ui.qrate = null;
    return '';
  }
  return `<div class="sheet-bg" data-act="cancel"></div><div class="sheet" style="max-height:88vh" role="dialog" aria-label="Rate ${esc(it.title)}"><div class="row between"><h3>Rate ${esc(it.title)}</h3><button class="btn sm ghost" data-act="cancel">Close</button></div>
 <label>Your rating (drag or tap the stars)</label><div>${starPicker('qr-r', r.rating, 'Your rating')}</div>
 <label style="margin-top:10px;display:block">Review (optional)</label><textarea id="qr-note" maxlength="2000" rows="3" placeholder="What did you think?" aria-label="Review" style="width:100%;border:1px solid var(--line);background:var(--surface);border-radius:6px;padding:6px 9px">${esc(r.note || '')}</textarea>
 <div class="row" style="margin-top:10px"><button class="btn" data-act="qratesave" data-v="${id}">Save rating</button></div></div>`;
}
const fkey = (f, id, a) => f + '-' + id + '-' + a;
function fbox(k) {
  S.fb = S.fb || {};
  return (S.fb[k] = S.fb[k] || { liked: false, comments: [] });
}
function fbRow(k) {
  const b = (S.fb || {})[k] || { liked: false, comments: [] },
    open = ui.fopen === k,
    n = b.comments.length;
  return `<div class="row"><button class="btn sm ${b.liked ? '' : 'ghost'}" aria-pressed="${b.liked}" data-act="flike" data-v="${esc(k)}">${b.liked ? '♥ Liked' : '♡ Like'}</button><button class="btn sm ghost" aria-expanded="${open}" data-act="fcom" data-v="${esc(k)}">Comment${n ? ' (' + n + ')' : ''}</button></div>
 ${open || n ? `<div style="display:grid;gap:8px">${b.comments.map((c) => `<div class="cmt"><span class="av" style="margin:0">${esc(((S.acct || {}).name || (S.acct || {}).username || 'Y')[0].toUpperCase())}</span><div class="cmtb"><span class="note"><b>You</b> · ${esc(fd(c.d))}</span><span>${esc(c.t)}</span></div></div>`).join('')}${open ? `<div class="cmtin"><input type="text" id="fc-input" data-k="${esc(k)}" maxlength="300" placeholder="Add a comment" aria-label="Comment"><button class="btn sm" data-act="fpost" data-v="${esc(k)}">Post</button></div>` : ''}</div>` : ''}`;
}
function vEpRate() {
  const id = ui.epRate,
    it = ITEM[id],
    r = rec(id);
  if (!it || !r) {
    ui.epRate = null;
    return '';
  }
  const w = it.type === 'pod' ? 'episode' : 'episode',
    n = (r.detail || {}).eps;
  return `<div class="sheet-bg" data-act="cancel"></div><div class="sheet" role="dialog" aria-label="Rate ${esc(it.title)}"><div class="row between"><h3>${it.type === 'tv' && n ? epLabel(it.id, n).replace(/^S(\d+) E(\d+)$/, 'Season $1, Episode $2') : w[0].toUpperCase() + w.slice(1) + ' ' + (n || '')} logged for ${esc(it.title)}</h3><button class="btn sm ghost" data-act="cancel">Skip</button></div><p class="note">Want to rate it? Both are optional.</p>
 <div style="display:grid;gap:10px"><div><label>Rate this ${w}</label><div>${starPicker('er-ep', null, 'Rate this episode')}</div><textarea id="er-ep-note" maxlength="300" rows="2" placeholder="Thoughts on this episode (optional)" aria-label="Review of this episode" style="width:100%;margin-top:6px;border:1px solid var(--line);background:var(--surface);border-radius:6px;padding:6px 9px"></textarea></div><div><label>Rate the whole show so far${r.rating != null ? ' (now ★ ' + r.rating + ')' : ''}</label><div>${starPicker('er-show', r.rating, 'Rate the whole show')}</div><textarea id="er-show-note" maxlength="2000" rows="2" placeholder="Your review of the whole show so far (optional)" aria-label="Review of the whole show" style="width:100%;margin-top:6px;border:1px solid var(--line);background:var(--surface);border-radius:6px;padding:6px 9px">${esc(r.note || '')}</textarea></div></div>
 <div class="row"><button class="btn" data-act="eprate" data-v="${id}">Save rating</button><button class="btn ghost" data-act="epdone" data-v="${id}">I finished it</button></div></div>`;
}

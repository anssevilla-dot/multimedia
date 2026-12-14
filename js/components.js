/* Shared UI pieces: badges, chips, stars, posters, rails, rating sliders and pickers. */
const star = (r) => (r == null ? 'No rating' : '★ ' + r + ' / 5');
const dot = (t) => `<span class="dot d-${t}" aria-hidden="true"></span>`;
const chipT = (t) =>
  `<span class="row" style="gap:5px;font-size:13px">${dot(t)}${TYPES[t].s}</span>`;
const chipSong = () =>
  `<span class="row" style="gap:5px;font-size:13px">${dot('music')}Song</span>`;
const ATTRS = [
  ['spice', 'Spice level (0 to 5)', 'book film tv'],
  ['chars', 'Character development', 'book film tv pod'],
  ['pace', 'Pacing', 'book film tv pod'],
  ['feels', 'Emotional impact', 'book film tv music pod'],
];
const SRC = {
  sample: 'Sample activity',
  manual: 'Entered by you',
  import: 'Imported file',
  simulated: 'Simulated import',
};
const badge = (r) =>
  `<span class="badge ${r.source === 'sample' || r.source === 'simulated' ? 'sample' : ''}">${SRC[r.source] || r.source}${r.sourceDetail ? ' · ' + esc(r.sourceDetail) : ''}</span>`;
const typeChips = (cur, act) =>
  `<div class="row">${['all', ...TK].map((t) => `<button class="chip" aria-pressed="${cur === t}" data-act="${act}" data-v="${t}">${t === 'all' ? 'All formats' : dot(t) + TYPES[t].l}</button>`).join('')}</div>`;
const poster = (c, why, extra) => {
  const r = rec(c.id),
    sv = isSaved(c.id);
  return `<div class="poster">${coverEl(c, { open: 1 })}
 <div class="pwhy">${why || ''}</div>${extra || ''}
 <div class="row" style="gap:4px">${r ? `<span class="badge">${STATUS[c.type][r.status]}</span>` : `<button class="btn sm ghost" data-act="logthis" data-v="${c.id}">Log</button>`}<button class="btn sm ${sv ? '' : 'ghost'}" data-act="pick" data-v="${c.id}">${sv ? 'Saved ✓' : 'Save to list'}</button></div></div>`;
};
const railSec = (key, title, sub, items, link) =>
  !items.length
    ? ''
    : `<section class="rail-sec"><div class="row between"><h2>${title}</h2>${link || ''}</div>${sub ? `<div class="sub">${sub}</div>` : ''}<div class="rail" data-rail="${key}">${items.join('')}</div></section>`;
const tagLine = (x) => {
  const t = x.shared
    .filter((t) => grp(t) !== 'mood')
    .concat(x.shared.filter((t) => grp(t) === 'mood'))
    .slice(0, 3);
  return t.length ? 'Shares ' + esc(t.map(tn).join(', ')) : '';
};
const attrSlider = (k, label, val) =>
  `<div class="attr"><label for="ar-${k}">${label}</label><div class="arow"><input type="range" class="slide attr-range" id="ar-${k}" data-k="${k}" min="0" max="5" step="0.5" value="${val == null ? 0 : val}" aria-label="${label}"><output id="ao-${k}" class="muted">${val == null ? 'Not rated' : val + ' / 5'}</output><button type="button" class="btn sm ghost" data-act="aclear" data-v="${k}">Clear</button></div><input type="hidden" id="a-${k}" value="${val == null ? '' : val}"></div>`;
const starPicker = (id, val, label) =>
  `<span class="starwrap"><span class="stars" id="sp-${id}" data-sp="${id}" role="slider" tabindex="0" aria-label="${label}" aria-valuemin="0" aria-valuemax="5" aria-valuenow="${val || 0}" aria-valuetext="${val ? val + ' of 5' : 'no rating'}">${[0, 1, 2, 3, 4].map((i) => `<span class="star">★<i style="width:${Math.round(Math.max(0, Math.min(1, (val || 0) - i)) * 100)}%">★</i></span>`).join('')}</span><input type="hidden" id="${id}" value="${val == null ? '' : val}"><output id="${id}-out" class="muted">${val ? val + ' / 5' : 'No rating'}</output><button type="button" class="btn sm ghost" data-act="spclear" data-v="${id}">Clear</button></span>`;
function setSP(id, v) {
  const el = document.getElementById('sp-' + id),
    inp = document.getElementById(id),
    out = document.getElementById(id + '-out');
  if (!el || !inp) return;
  inp.value = v == null ? '' : v;
  [...el.children].forEach((st, i) => {
    st.firstElementChild &&
      (st.querySelector('i').style.width =
        Math.round(Math.max(0, Math.min(1, (v || 0) - i)) * 100) + '%');
  });
  el.setAttribute('aria-valuenow', v || 0);
  el.setAttribute('aria-valuetext', v ? v + ' of 5' : 'no rating');
  if (out) out.textContent = v ? v + ' / 5' : 'No rating';
}
const spValue = (el, x) => {
  const r = el.getBoundingClientRect();
  return Math.max(
    0.25,
    Math.min(5, Math.ceil(Math.max(0, Math.min(1, (x - r.left) / r.width)) * 20) / 4),
  );
};
let spDrag = null;
const ratingOpts = (sel) =>
  Array.from({ length: 20 }, (_, i) => (i + 1) * 0.25)
    .map((v) => `<option ${v === sel ? 'selected' : ''}>${v}</option>`)
    .join('');

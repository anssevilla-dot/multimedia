/* Cover art: generated placeholder art, built-in demo covers, and automatic cover lookup. */
/* Covers: no licensed artwork is available to this page, so each title gets a generated cover whose shape and pattern depend on the format. Users can add their own image. */
const hashN = (str) => {
  let h = 2166136261;
  for (const ch of str) {
    h ^= ch.charCodeAt(0);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
};
function artSvg(c) {
  const h = hashN(c.id + c.title),
    q = (i) => ((h >>> (i * 4)) & 255) / 255;
  let g;
  if (c.type === 'book') {
    g = `<rect x="0" y="0" width="13" height="100" fill="#000" opacity=".28"/><rect x="13" y="0" width="2" height="100" fill="#fff" opacity=".25"/><circle cx="${50 + q(1) * 20}" cy="${28 + q(2) * 8}" r="${16 + q(3) * 10}" fill="#fff" opacity=".14"/><rect x="26" y="${12 + q(4) * 6}" width="52" height="2" fill="#fff" opacity=".35"/><rect x="26" y="${17 + q(4) * 6}" width="34" height="2" fill="#fff" opacity=".25"/>`;
  } else if (c.type === 'film') {
    g =
      Array.from(
        { length: 9 },
        (_, i) =>
          `<rect x="${4 + i * 11}" y="3" width="6" height="5" rx="1" fill="#000" opacity=".35"/><rect x="${4 + i * 11}" y="92" width="6" height="5" rx="1" fill="#000" opacity=".35"/>`,
      ).join('') +
      `<circle cx="${30 + q(1) * 40}" cy="${35 + q(2) * 15}" r="${22 + q(3) * 12}" fill="#fff" opacity=".14"/><circle cx="${40 + q(4) * 30}" cy="${40 + q(5) * 15}" r="${12 + q(6) * 10}" fill="#000" opacity=".18"/>`;
  } else if (c.type === 'tv') {
    g =
      Array.from(
        { length: 12 },
        (_, i) => `<rect x="0" y="${i * 9}" width="100" height="3" fill="#fff" opacity=".07"/>`,
      ).join('') +
      `<rect x="8" y="8" width="84" height="84" rx="6" fill="none" stroke="#fff" opacity=".3" stroke-width="1.5"/><path d="M${10 + q(1) * 20} 70 L${40 + q(2) * 20} ${30 + q(3) * 15} L${90} 70 Z" fill="#fff" opacity=".12"/>`;
  } else if (c.type === 'music') {
    const cx = 40 + q(1) * 30,
      cy = 35 + q(2) * 25;
    g =
      [38, 28, 19, 10]
        .map(
          (r, i) =>
            `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#fff" opacity="${0.12 + i * 0.07}" stroke-width="2"/>`,
        )
        .join('') + `<circle cx="${cx}" cy="${cy}" r="4" fill="#fff" opacity=".5"/>`;
  } else {
    g = Array.from({ length: 17 }, (_, i) => {
      const hh = 10 + ((h >>> (i % 7)) & 31) + q(i % 6) * 22;
      return `<rect x="${6 + i * 5.4}" y="${42 - hh / 2}" width="3" height="${hh}" rx="1.5" fill="#fff" opacity=".3"/>`;
    }).join('');
  }
  return `<svg class="art" viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${g}</svg>`;
}
/* Automatic cover art. Looks each title up once (Open Library for books, Apple's public search for music, podcasts, films and TV) and remembers only the image address in this browser. Needs a page allowed to contact those sites; where it can't, tiles stay. Your own uploaded cover always wins. */
const COVKEY = 'throughline-autocov';
let COV = {};
try {
  COV = JSON.parse(localStorage.getItem(COVKEY) || '{}');
} catch (e) {}
let covOff = false,
  covBusy = 0;
const covQ = [],
  covSeen = new Set();
let BUILTIN = {};
const autoCov = (id) => BUILTIN[id] || (S.autoCovers === false ? '' : (COV[id] && COV[id].u) || '');
function covBuilt() {
  try {
    fetch('covers.json')
      .then((r) => (r.ok ? r.json() : {}))
      .then((j) => {
        if (j && typeof j === 'object') {
          BUILTIN = j;
          Object.keys(j).forEach((id) => {
            if (!S.covers[id]) covApply(id);
          });
        }
      })
      .catch(() => {});
  } catch (e) {}
}
const covNorm = (t) =>
  String(t || '')
    .toLowerCase()
    .replace(/&/g, 'and')
    .replace(/^the /, '')
    .replace(/[^a-z0-9]/g, '');
const covOK = (want, got) => {
  const a = covNorm(want),
    b = covNorm(got);
  return !!a && !!b && (b.includes(a) || a.includes(b));
};
async function covGet(u) {
  const ac = new AbortController(),
    t = setTimeout(() => ac.abort(), 8000);
  try {
    const r = await fetch(u, { signal: ac.signal });
    if (!r.ok) throw new Error('http ' + r.status);
    return await r.json();
  } finally {
    clearTimeout(t);
  }
}
async function covFind(c) {
  const T = c.title,
    q = encodeURIComponent;
  if (c.type === 'book') {
    const j = await covGet(
      `https://openlibrary.org/search.json?title=${q(T)}&author=${q(String(c.by || '').split(/,|&| and /)[0])}&limit=5&fields=title,cover_i`,
    );
    const h = (j.docs || []).find((d) => d.cover_i && covOK(T, d.title));
    return h ? `https://covers.openlibrary.org/b/id/${h.cover_i}-M.jpg` : '';
  }
  const by = {
    music: ['music', 'album', 'collectionName', '400x400'],
    pod: ['podcast', 'podcast', 'collectionName', '400x400'],
    film: ['movie', 'movie', 'trackName', '400x600'],
    tv: ['tvShow', 'tvSeason', 'collectionName', '400x300'],
  }[c.type];
  if (!by) return '';
  const j = await covGet(
    `https://itunes.apple.com/search?term=${q(T + ' ' + (c.type === 'music' || c.type === 'pod' ? c.by : ''))}&media=${by[0]}&entity=${by[1]}&limit=8`,
  );
  const h = (j.results || []).find(
    (d) => d.artworkUrl100 && covOK(T, d[by[2]] || d.collectionName || d.trackName),
  );
  return h ? h.artworkUrl100.replace(/\d+x\d+bb/, by[3] + 'bb') : '';
}
function covApply(id) {
  const u = autoCov(id);
  if (!u) return;
  document.querySelectorAll('.cover[data-cid="' + id + '"]').forEach((el) => {
    if (el.querySelector('img.cimg')) return;
    const im = document.createElement('img');
    im.className = 'cimg';
    im.alt = '';
    im.referrerPolicy = 'no-referrer';
    im.src = u;
    const art = el.querySelector('svg.art');
    if (art) art.replaceWith(im);
    else el.prepend(im);
    el.classList.add('hasimg');
  });
}
function covPump() {
  while (!covOff && covBusy < 3 && covQ.length) {
    const id = covQ.shift(),
      c = ITEM[id];
    if (!c) continue;
    covBusy++;
    covFind(c)
      .then((u) => {
        COV[id] = { u: u || '', t: Date.now() };
        try {
          localStorage.setItem(COVKEY, JSON.stringify(COV));
        } catch (e) {}
        covApply(id);
      })
      .catch(() => {
        covOff = true;
        covQ.length = 0;
      })
      .finally(() => {
        covBusy--;
        covPump();
      });
  }
}
function covScan() {
  if (S.autoCovers === false || covOff) return;
  document.querySelectorAll('.cover[data-cid]').forEach((el) => {
    const id = el.dataset.cid;
    if (S.covers[id] || BUILTIN[id] || COV[id] || covSeen.has(id) || !ITEM[id]) return;
    covSeen.add(id);
    covQ.push(id);
  });
  covPump();
}
document.addEventListener(
  'error',
  (e) => {
    const im = e.target;
    if (im && im.tagName === 'IMG' && im.classList.contains('cimg')) {
      const el = im.closest('.cover'),
        id = el && el.dataset.cid;
      if (id && !S.covers[id]) {
        delete COV[id];
        covSeen.add(id);
        try {
          localStorage.setItem(COVKEY, JSON.stringify(COV));
        } catch (x) {}
      }
      im.remove();
      if (el) {
        el.classList.remove('hasimg');
        if (!el.querySelector('svg.art') && ITEM[id])
          el.insertAdjacentHTML('afterbegin', artSvg(ITEM[id]));
      }
    }
  },
  true,
);
function coverEl(c, o) {
  o = o || {};
  const img = S.covers[c.id] || autoCov(c.id);
  return `<div class="cover cv-${c.type}${o.mini ? ' mini' : ''}${img ? ' hasimg' : ''}" data-cid="${c.id}" ${o.open ? `data-act="open" data-v="${c.id}" role="button" tabindex="0" aria-label="Open ${esc(c.title)}"` : ''} ${o.style ? `style="${o.style}"` : ''}>${img ? `<img class="cimg" alt="" referrerpolicy="no-referrer" src="${img}">` : artSvg(c)}<span class="ptype">${TYPES[c.type].s}</span><b>${esc(c.title)}</b><i>${esc(c.by)}</i></div>`;
}

/* App shell: top navigation, color themes, light/dark appearance, and render(). */
/* Top-level navigation. Each group opens its first page; groups with more than one page show a second row of buttons. */
const NAV = [
  ['recs', 'Home', ['recs']],
  ['gen', 'For you', ['gen', 'together', 'browse', 'pairs']],
  ['library', 'Library', ['library', 'saved', 'plans']],
  ['more', 'More', ['more', 'clubs', 'me', 'recap', 'activity', 'profile', 'data', 'account']],
];
const NAVIC = {
  recs: '<path d="M3 11l9-8 9 8v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
  gen: '<path d="M12 3l2.2 5.8L20 11l-5.8 2.2L12 19l-2.2-5.8L4 11l5.8-2.2z"/><path d="M19 3v4M17 5h4"/>',
  library: '<path d="M4 4h4v16H4zM10 4h4v16h-4z"/><path d="M16 6l3.8-1 3 14-3.8 1z"/>',
  more: '<circle cx="5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/>',
};
const SUBL = {
  gen: 'Generate',
  together: 'Pick together',
  browse: 'Genres',
  pairs: 'If you like…',
  plans: 'Plans',
  clubs: 'Clubs',
  activity: 'Activity',
  more: 'More',
  library: 'Library',
  saved: 'Lists',
  me: 'Profile',
  recap: 'Recap',
  profile: 'Your taste',
  data: 'Data & sources',
  account: 'Account',
};
const grpOf = (t) => NAV.find((n) => n[2].includes(t));
const subNav = () => {
  const g = grpOf(ui.tab);
  if (!g || ui.trail.length || ui.cr || ui.friend) return '';
  if (g[0] === 'more') {
    if (ui.tab === 'more') return '';
    const sib = ['me', 'recap'].includes(ui.tab)
      ? ['me', 'recap']
      : ['profile', 'data', 'account'].includes(ui.tab)
        ? ['profile', 'data', 'account']
        : [];
    if (!sib.length) return '';
    return `<div class="row subnav">${sib.map((k) => `<button class="chip" role="tab" aria-selected="${ui.tab === k}" aria-pressed="${ui.tab === k}" data-act="tab" data-v="${k}">${SUBL[k]}</button>`).join('')}</div>`;
  }
  if (g[2].length < 2) return '';
  return `<div class="row subnav" role="tablist" aria-label="${esc(g[1])} sections">${g[2].map((k) => `<button class="chip" role="tab" aria-selected="${ui.tab === k}" aria-pressed="${ui.tab === k}" data-act="tab" data-v="${k}">${SUBL[k]}${k === 'saved' && savedUnion().length ? ' (' + savedUnion().length + ')' : ''}</button>`).join('')}</div>`;
};
function drawStatus() {
  document.getElementById('savestate').textContent = canSave
    ? 'Changes saved in this browser only'
    : 'Browser storage blocked: changes last until you close this page';
}
function drawChrome() {
  const hasSample = S.records.some((r) => r.source === 'sample' || r.source === 'simulated');
  {
    const bn = document.getElementById('banner'),
      was = bn.querySelector('details') && bn.querySelector('details').open;
    bn.innerHTML = `<details${was ? ' open' : ''}><summary><b>Prototype</b> · sample data · simulated sign-in <span class="note">(tap for details)</span></summary><div class="bnotes"><span><b>Prototype.</b> Sample catalog of ${CATALOG.length} well-known titles; the tags on them are demo labels I assigned.</span>${hasSample ? '<span><b>Sample activity</b> is loaded (marked on each entry). It is not a real person’s history.</span>' : ''}<span>Friends on Home are <b>invented sample accounts</b>. Social features are an idea to test, not a confirmed requirement.</span><span>Sign-in is simulated: no real account or outside service is contacted.</span></div></details>`;
  }
  document.getElementById('nav').innerHTML =
    !S.session || !S.onboarded
      ? ''
      : NAV.map(
          ([k, l, leaves]) =>
            `<button role="tab" aria-selected="${k === 'more' ? !!ui.moreOpen || leaves.includes(ui.tab) : leaves.includes(ui.tab) && !ui.moreOpen}" aria-expanded="${k === 'more' ? !!ui.moreOpen : 'false'}" data-act="tab" data-v="${leaves[0]}"><svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${NAVIC[k]}</svg><span>${l}</span></button>`,
        ).join('');
  drawStatus();
  {
    const gb = document.getElementById('gsbtn');
    if (gb) gb.hidden = !S.session || !S.onboarded;
  }
}
/* Color themes: the default violet is the stylesheet itself; every other palette is generated from one hue and injected as an override. Accent shades are picked per palette so white (light mode) or dark (dark mode) text on buttons stays readable. */
const PALS = [
  ['violet', 'Violet', null, '#5B3DF5'],
  ['ocean', 'Ocean', 212, '#1F5FD1', '#8FB8FF'],
  ['teal', 'Teal', 175, '#0B7A70', '#5FD6C8'],
  ['forest', 'Forest', 140, '#26793F', '#7FD49A'],
  ['sunset', 'Sunset', 18, '#C2410C', '#FFA06B'],
  ['rose', 'Rose', 338, '#C21E56', '#FF8FB3'],
  ['graphite', 'Graphite', 215, '#3A4553', '#B8C2D0'],
];
function palCSS(pl) {
  const h = pl[2],
    g = pl[0] === 'graphite' ? 0.35 : 1,
    hs = (a, b) => `hsl(${h},${Math.round(a * g)}%,${b}%)`;
  const L = `--bg:${hs(35, 96)};--surface:#FFFFFF;--surface2:${hs(28, 92)};--fg:${hs(38, 12)};--muted:${hs(14, 40)};--line:${hs(24, 86)};--accent:${pl[3]};--accent-fg:#FFFFFF;--ink:${hs(38, 12)};--ink-fg:#FFFFFF;--shadow:0 6px 24px hsl(${h} 40% 30% / .09);--shadow2:0 2px 10px hsl(${h} 40% 30% / .08);--fabsh:hsl(${h} 50% 30% / .4)`;
  const D = `--bg:${hs(30, 8)};--surface:${hs(26, 12)};--surface2:${hs(24, 17)};--fg:${hs(40, 94)};--muted:${hs(14, 66)};--line:${hs(20, 23)};--accent:${pl[4]};--accent-fg:${hs(40, 9)};--ink:${hs(40, 94)};--ink-fg:${hs(40, 9)};--shadow:0 6px 24px rgba(0,0,0,.4);--shadow2:0 2px 10px rgba(0,0,0,.35);--fabsh:rgba(0,0,0,.45);color-scheme:dark`;
  return `:root:root{${L}}@media (prefers-color-scheme: dark){:root:root:not([data-theme="light"]){${D}}}:root:root[data-theme="dark"]{${D}}body .fab{box-shadow:0 8px 24px var(--fabsh,rgba(52,32,140,.4))}`;
}
function applyPal() {
  let pl = PALS.find((x) => x[0] === S.palette);
  if (!pl || pl[2] == null) pl = null;
  let el = document.getElementById('palstyle');
  if (!pl) {
    if (el) el.remove();
    return;
  }
  if (!el) {
    el = document.createElement('style');
    el.id = 'palstyle';
  }
  const css = palCSS(pl);
  if (el.textContent !== css) el.textContent = css;
  (document.body || document.head).appendChild(el);
}
/* Appearance: "Match device" leaves whatever the page host set (nothing, or the viewer's own light/dark choice); Light and Dark force data-theme, which the stylesheet already handles. */
let hostTheme = document.documentElement.getAttribute('data-theme'),
  forcedTheme = null;
function applyMode() {
  const m = S.mode === 'light' || S.mode === 'dark' ? S.mode : 'system',
    r = document.documentElement,
    cur = r.getAttribute('data-theme');
  if (cur !== forcedTheme) hostTheme = cur;
  const want = m === 'system' ? hostTheme : m;
  if (want == null) r.removeAttribute('data-theme');
  else if (cur !== want) r.setAttribute('data-theme', want);
  forcedTheme = want == null ? null : want;
}
try {
  new MutationObserver(() => {
    if (S && S.session !== undefined) applyMode();
  }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
} catch (e) {}
function vPal() {
  return `<h3>Appearance</h3><p class="note">Match device follows your phone or computer’s light and dark setting.</p><div class="row" role="group" aria-label="Appearance">${[
    ['system', 'Match device'],
    ['light', 'Light'],
    ['dark', 'Dark'],
  ]
    .map(
      (x) =>
        `<button class="chip" aria-pressed="${(S.mode || 'system') === x[0]}" data-act="mode" data-v="${x[0]}">${x[1]}</button>`,
    )
    .join(
      '',
    )}</div><h3>Cover art</h3><label class="inline"><input type="checkbox" id="autocov" ${S.autoCovers === false ? '' : 'checked'}> <span>Look up cover art online. Only the title and creator are sent, to Open Library (books) and Apple’s public search (music, podcasts, films, TV), and only the image address is kept in this browser. Covers you upload yourself always win. Where the page can’t reach those sites, you’ll see the plain title tiles. Most demo titles also ship with a stored cover from Open Library (books) and Wikipedia (film, TV and album posters); the artwork belongs to its publishers, studios and labels and is shown here for demonstration only.</span></label><h3>Color theme</h3><p class="note">Changes the accent and background tint, in light and dark. The format colors for books, films, TV, music and podcasts stay the same.</p><div class="row" role="group" aria-label="Color theme">${PALS.map((x) => `<button class="chip" aria-pressed="${(S.palette || 'violet') === x[0]}" data-act="pal" data-v="${x[0]}"><span aria-hidden="true" style="display:inline-block;width:12px;height:12px;border-radius:50%;background:${x[3]};border:1.5px solid color-mix(in srgb,var(--fg) 35%,transparent);margin-right:6px;vertical-align:-1px"></span>${x[1]}</button>`).join('')}</div>`;
}
function render() {
  applyMode();
  applyPal();
  drawChrome();
  const m = document.getElementById('main');
  if (!S.session) {
    m.innerHTML = vAuth();
    return;
  }
  if (!S.onboarded) {
    m.innerHTML = vIntro();
    return;
  }
  const pnS = document.querySelector('.plnew'),
    pnT = pnS ? pnS.scrollTop : 0;
  const sc = {};
  m.querySelectorAll &&
    m.querySelectorAll('[data-rail]').forEach((e) => (sc[e.dataset.rail] = e.scrollLeft));
  m.innerHTML =
    (ui.gs ? vSearch() : '') +
    (ui.pick ? vSheet() : '') +
    (ui.add ? vAdd() : '') +
    (ui.song ? vSong() : '') +
    (ui.qlog ? vQlog() : '') +
    (ui.nfm ? vNfm() : '') +
    (ui.next ? vNext() : '') +
    (ui.epRate ? vEpRate() : '') +
    (ui.prog ? vProg() : '') +
    (ui.moreOpen ? vMoreSheet() : '') +
    subNav() +
    vFin() +
    vChange() +
    (ui.friend
      ? vFriend
      : ui.cr
        ? vCreator
        : ui.trail.length
          ? vDetail
          : {
              recs: vRecs,
              activity: vActivity,
              gen: vGen,
              browse: vBrowse,
              season: vSeason,
              pairs: vPairs,
              together: vTogether,
              more: vMoreMenu,
              plans: vPlans,
              clubs: vClubs,
              library: vLibrary,
              profile: vProfile,
              recap: vRecap,
              saved: vSaved,
              data: vData,
              account: vAccount,
              me: vMe,
            }[ui.tab])();
  if (m.querySelectorAll)
    m.querySelectorAll('[data-rail]').forEach((e) => {
      if (sc[e.dataset.rail]) e.scrollLeft = sc[e.dataset.rail];
    });
  {
    const pn = document.querySelector('.plnew');
    if (pn && pnT) pn.scrollTop = pnT;
  }
  if (ui.add) drawLogResults();
  covScan();
  document.body.classList.toggle('gsopen', !!ui.gs);
  if (typeof syncHash === 'function') syncHash();
  if (ui.gs) {
    drawGs();
    if (ui.gsFocus) {
      ui.gsFocus = false;
      const q = document.getElementById('gs-q');
      if (q) q.focus();
    }
  }
  if (ui.tab === 'plans') {
    drawPlSug();
    drawShowSug();
  }
  {
    const fb = document.getElementById('fab');
    if (fb)
      fb.hidden =
        !S.onboarded ||
        !S.session ||
        ui.tab === 'plans' ||
        !!(
          ui.add ||
          ui.qlog ||
          ui.pick ||
          ui.prog ||
          ui.epRate ||
          ui.qrate ||
          ui.song ||
          ui.nfm ||
          ui.next
        );
  }
}

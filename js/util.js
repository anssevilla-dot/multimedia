/* Small formatting helpers: HTML escaping, dates, durations and song lengths. */
const esc = (s) =>
  String(s ?? '').replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
  );
const fd = (s) => {
  if (!s || !/^\d{4}-\d{2}-\d{2}/.test(s)) return s || '';
  const [y, m, d] = s.slice(0, 10).split('-'),
    f = (S && S.dateFmt) || 'auto';
  if (f === 'mdy') return m + '/' + d + '/' + y;
  if (f === 'dmy') return d + '/' + m + '/' + y;
  if (f === 'ymd') return y + '-' + m + '-' + d;
  try {
    return new Date(+y, +m - 1, +d).toLocaleDateString(navigator.language || 'en-US', {
      year: 'numeric',
      month: 'numeric',
      day: 'numeric',
    });
  } catch (e) {
    return m + '/' + d + '/' + y;
  }
};
const today = () => {
  const d = new Date();
  return (
    d.getFullYear() +
    '-' +
    String(d.getMonth() + 1).padStart(2, '0') +
    '-' +
    String(d.getDate()).padStart(2, '0')
  );
};
const fmtDur = (m) => {
  if (m == null || isNaN(m)) return '';
  const t = Math.round(m),
    h = Math.floor(t / 60),
    mm = t % 60;
  return h ? h + ' h' + (mm ? ' ' + mm + ' min' : '') : mm + ' min';
};
const fmtClock = (mins) => {
  mins = ((Math.round(mins) % 1440) + 1440) % 1440;
  const h = Math.floor(mins / 60),
    m = mins % 60,
    ap = h >= 12 ? 'PM' : 'AM';
  return (h % 12 || 12) + ':' + String(m).padStart(2, '0') + ' ' + ap;
};
const fmtSong = (m) => {
  const t = Math.round(m * 60);
  return Math.floor(t / 60) + ':' + String(t % 60).padStart(2, '0');
};
const parseSong = (v) => {
  const m = String(v || '')
    .trim()
    .match(/^(\d{1,3}):([0-5]\d)$/);
  return m ? (+m[1] * 60 + +m[2]) / 60 : null;
};
const Dt = (s) => {
  const [y, m, d] = String(s).split('-').map(Number);
  return new Date(y, m - 1, d);
};
const dayDiff = (a, b) => Math.round((Dt(b) - Dt(a)) / 864e5);
const fmtDay = (s) => Dt(s).toLocaleDateString(undefined, { weekday: 'short' }) + ', ' + fd(s);
const cleanUrl = (u) => {
  u = (u || '').trim();
  if (!u) return '';
  if (!/^https?:\/\//i.test(u)) u = 'https://' + u;
  try {
    const x = new URL(u);
    return (x.protocol === 'https:' || x.protocol === 'http:') && x.hostname.includes('.')
      ? x.href
      : '';
  } catch (e) {
    return '';
  }
};
const ymd = (d) =>
  d.getFullYear() +
  '-' +
  String(d.getMonth() + 1).padStart(2, '0') +
  '-' +
  String(d.getDate()).padStart(2, '0');
const dAdd = (s, n) => {
  const [y, m, d] = s.split('-').map(Number);
  return ymd(new Date(y, m - 1, d + n));
};

/* Pointer and keyboard handlers: drag to reorder Home, star rating drag, Enter-to-add fields. */
/* Drag to reorder Home sections (pointer events cover mouse, pen and touch). */
let orgDrag = null;
document.addEventListener('pointerdown', (e) => {
  const h = e.target.closest && e.target.closest('.dragh');
  if (!h) return;
  const row = h.closest('.orgrow');
  if (!row) return;
  e.preventDefault();
  orgDrag = { row, list: row.parentElement, id: e.pointerId, h };
  row.classList.add('dragging');
  try {
    h.setPointerCapture(e.pointerId);
  } catch (_) {}
});
document.addEventListener('pointermove', (e) => {
  if (!orgDrag || e.pointerId !== orgDrag.id) return;
  const { row, list } = orgDrag,
    y = e.clientY;
  if (y < 90) window.scrollBy(0, -14);
  else if (y > innerHeight - 90) window.scrollBy(0, 14);
  const sibs = [...list.children].filter((r) => r !== row);
  let before = null;
  for (const r of sibs) {
    const b = r.getBoundingClientRect();
    if (y < b.top + b.height / 2) {
      before = r;
      break;
    }
  }
  if (before !== row.nextElementSibling) list.insertBefore(row, before);
});
const orgEnd = (e) => {
  if (!orgDrag || e.pointerId !== orgDrag.id) return;
  const { row, list } = orgDrag;
  orgDrag = null;
  row.classList.remove('dragging');
  const order = [...list.children].map((r) => r.dataset.key);
  S.home.order = order;
  save();
  render();
};
document.addEventListener('pointerup', orgEnd);
document.addEventListener('pointercancel', orgEnd);
document.addEventListener('keydown', (e) => {
  const h = e.target.closest && e.target.closest('.dragh');
  if (!h || (e.key !== 'ArrowUp' && e.key !== 'ArrowDown')) return;
  e.preventDefault();
  const k = h.closest('.orgrow').dataset.key,
    o = homeOrder(),
    i = o.indexOf(k),
    j = e.key === 'ArrowUp' ? i - 1 : i + 1;
  if (j < 0 || j >= o.length) return;
  [o[i], o[j]] = [o[j], o[i]];
  S.home.order = o;
  save();
  render();
  const n = document.querySelector('.orgrow[data-key="' + k + '"] .dragh');
  if (n) n.focus();
});
document.addEventListener('keydown', (e) => {
  if (e.target.id !== 'fc-input' || e.key !== 'Enter') return;
  e.preventDefault();
  const k = e.target.dataset.k,
    t = e.target.value.trim().slice(0, 300);
  if (t) {
    fbox(k).comments.push({ t, d: today() });
    save();
    render();
    const n = document.getElementById('fc-input');
    if (n) n.focus();
  }
});
document.addEventListener('keydown', (e) => {
  if (e.target.id !== 'f-ctag-new' || e.key !== 'Enter') return;
  e.preventDefault();
  const name = e.target.value
    .trim()
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .replace(/^#/, '')
    .slice(0, 24);
  if (!name) return;
  const box = document.getElementById('ctagbox');
  let b = [...box.querySelectorAll('[data-ctag]')].find((x) => x.dataset.ctag === name);
  if (!b) {
    b = document.createElement('button');
    b.type = 'button';
    b.className = 'chip';
    b.dataset.ctag = name;
    b.dataset.act = 'ctagtoggle';
    b.textContent = '#' + name;
    box.insertBefore(b, e.target);
  }
  b.setAttribute('aria-pressed', 'true');
  if (!S.tagLib.includes(name)) {
    S.tagLib.push(name);
    save();
  }
  e.target.value = '';
});
document.addEventListener('pointerdown', (e) => {
  const el = e.target.closest && e.target.closest('.stars');
  if (!el || el.classList.contains('off')) return;
  spDrag = el;
  try {
    el.setPointerCapture(e.pointerId);
  } catch (x) {}
  setSP(el.dataset.sp, spValue(el, e.clientX));
  e.preventDefault();
});
document.addEventListener('pointermove', (e) => {
  if (spDrag) setSP(spDrag.dataset.sp, spValue(spDrag, e.clientX));
});
document.addEventListener('pointerup', () => {
  spDrag = null;
});
document.addEventListener('pointercancel', () => {
  spDrag = null;
});
document.addEventListener('keydown', (e) => {
  const el = e.target.closest && e.target.closest('.stars');
  if (!el) return;
  const id = el.dataset.sp,
    cur = Number(document.getElementById(id).value) || 0;
  let v;
  if (e.key === 'ArrowRight' || e.key === 'ArrowUp') v = Math.min(5, cur + 0.25);
  else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') v = Math.max(0, cur - 0.25);
  else if (e.key === 'Home') v = 0;
  else if (e.key === 'End') v = 5;
  else return;
  e.preventDefault();
  setSP(id, v || null);
});

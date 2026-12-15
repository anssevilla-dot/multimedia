/* The Add button on search results and its small pop-up menu.
   Tap Add to open the menu, then tap an option. Or press and hold Add, slide to an option and let go.
   The menu lives on <body>, outside #main, so a render() never removes it in the middle of a press. */
const ADD_VERBS = {
  book: { now: 'Currently reading', done: 'Read it' },
  film: { done: 'Watched it' },
  tv: { now: 'Currently watching', done: 'Watched it' },
  music: { done: 'Listened to it' },
  pod: { now: 'Currently listening', done: 'Listened to it' },
};
const HOLD_MS = 350;
const addMenu = { btn: null, hold: null, held: false, start: null, skipClick: false };

const addBtn = (c) => {
  const r = rec(c.id);
  return `<button class="btn sm addbtn${r ? ' ghost' : ''}" data-add="${c.id}" aria-haspopup="menu" aria-expanded="false" aria-label="${r ? esc(STATUS[c.type][r.status]) + ', change' : 'Add'} ${esc(c.title)}">${r ? esc(STATUS[c.type][r.status]) + ' ▾' : '+ Add'}</button>`;
};

function addMenuHTML(id) {
  const c = ITEM[id],
    r = rec(id),
    v = ADD_VERBS[c.type],
    item = (act, label, on) =>
      `<button role="menuitem" data-act="${act}" data-v="${id}">${label}${on ? ' <span aria-hidden="true">✓</span>' : ''}</button>`;
  return (
    `<p class="note">${esc(c.title)}</p>` +
    (v.now ? item('addnow', v.now, r && r.status === 'progress') : '') +
    item('adddone', v.done, r && r.status === 'done') +
    item('pick', isSaved(id) ? 'Saved to a list' : 'Add to a list', isSaved(id))
  );
}

function openAddMenu(btn) {
  closeAddMenu();
  const m = document.createElement('div');
  m.id = 'addmenu';
  m.className = 'addmenu';
  m.setAttribute('role', 'menu');
  m.innerHTML = addMenuHTML(btn.dataset.add);
  document.body.appendChild(m);
  const b = btn.getBoundingClientRect(),
    w = m.offsetWidth,
    h = m.offsetHeight,
    below = b.bottom + 6 + h <= window.innerHeight - 8;
  m.style.left = Math.max(8, Math.min(b.left, window.innerWidth - w - 8)) + 'px';
  m.style.top = (below ? b.bottom + 6 : Math.max(8, b.top - 6 - h)) + 'px';
  btn.setAttribute('aria-expanded', 'true');
  addMenu.btn = btn;
}

function closeAddMenu(refocus) {
  const m = document.getElementById('addmenu');
  if (m) m.remove();
  if (addMenu.btn) {
    addMenu.btn.setAttribute('aria-expanded', 'false');
    if (refocus && addMenu.btn.isConnected) addMenu.btn.focus();
  }
  addMenu.btn = null;
}

const menuItemAt = (x, y) => {
  const el = document.elementFromPoint(x, y);
  return el && el.closest('#addmenu [role="menuitem"]');
};
function markHot(item) {
  document
    .querySelectorAll('#addmenu [role="menuitem"]')
    .forEach((x) => x.classList.toggle('hot', x === item));
}

document.addEventListener('pointerdown', (e) => {
  addMenu.skipClick = false;
  const btn = e.target.closest('[data-add]');
  if (!btn) {
    if (!e.target.closest('#addmenu')) closeAddMenu();
    return;
  }
  if (e.button !== 0) return;
  addMenu.start = { x: e.clientX, y: e.clientY };
  clearTimeout(addMenu.hold);
  addMenu.hold = setTimeout(() => {
    addMenu.hold = null;
    addMenu.held = true;
    openAddMenu(btn);
    if (navigator.vibrate) navigator.vibrate(10);
  }, HOLD_MS);
});
document.addEventListener('pointermove', (e) => {
  if (addMenu.hold && Math.hypot(e.clientX - addMenu.start.x, e.clientY - addMenu.start.y) > 10) {
    clearTimeout(addMenu.hold);
    addMenu.hold = null;
  }
  if (addMenu.held) markHot(menuItemAt(e.clientX, e.clientY));
});
document.addEventListener('pointerup', (e) => {
  clearTimeout(addMenu.hold);
  addMenu.hold = null;
  if (!addMenu.held) return;
  addMenu.held = false;
  addMenu.skipClick = true;
  const item = menuItemAt(e.clientX, e.clientY);
  if (item) item.click();
  else markHot(null);
});
document.addEventListener('pointercancel', () => {
  clearTimeout(addMenu.hold);
  addMenu.hold = null;
  addMenu.held = false;
  markHot(null);
});
/* Holding a button would otherwise bring up the browser's own long-press menu. */
document.addEventListener('contextmenu', (e) => {
  if (e.target.closest('[data-add], #addmenu')) e.preventDefault();
});

document.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-add]');
  if (btn) {
    if (addMenu.skipClick) {
      addMenu.skipClick = false;
      return;
    }
    if (addMenu.btn === btn) closeAddMenu();
    else {
      openAddMenu(btn);
      document.querySelector('#addmenu [role="menuitem"]').focus({ preventScroll: true });
    }
    return;
  }
  /* A chosen option is handled by the shared data-act handler (events.js), which runs after this. */
  if (e.target.closest('#addmenu [role="menuitem"]')) closeAddMenu();
});

document.addEventListener('keydown', (e) => {
  if (!addMenu.btn) return;
  const items = [...document.querySelectorAll('#addmenu [role="menuitem"]')],
    i = items.indexOf(document.activeElement);
  if (e.key === 'Escape') {
    e.preventDefault();
    closeAddMenu(true);
  } else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
    e.preventDefault();
    const n = items.length,
      next = i < 0 ? 0 : (i + (e.key === 'ArrowDown' ? 1 : n - 1)) % n;
    items[next].focus();
  } else if (e.key === 'Tab') closeAddMenu();
});
/* The menu is placed against the button, so it closes when the results scroll or the window resizes. */
document.addEventListener('scroll', () => addMenu.held || closeAddMenu(), true);
window.addEventListener('resize', () => closeAddMenu());

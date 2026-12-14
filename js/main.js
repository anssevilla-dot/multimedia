/* Startup: load saved data, handle #friend links, first render, load built-in covers. */
load();
if (S.onboarded) ui.tab = 'recs';
const hashFriend = () => {
  try {
    const m = /^#friend-([a-z]+)$/.exec(location.hash);
    return m && FRIENDS[m[1]] ? m[1] : null;
  } catch (e) {
    return null;
  }
};
const syncHash = () => {
  try {
    const h = ui.friend ? '#friend-' + ui.friend : '';
    if (h && location.hash !== h) location.hash = h;
    else if (!h && /^#friend-/.test(location.hash))
      history.replaceState(null, '', location.href.split('#')[0]);
  } catch (e) {}
};
{
  const f0 = hashFriend();
  if (f0) {
    ui.friend = f0;
    ui.cr = null;
  }
}
window.addEventListener('hashchange', () => {
  const f = hashFriend();
  if (f && ui.friend !== f) {
    ui.friend = f;
    ui.cr = null;
    render();
  } else if (!f && ui.friend && !/^#friend-/.test(location.hash)) {
    ui.friend = null;
    render();
  }
});
render();
covBuilt();

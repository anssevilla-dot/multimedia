// Smoke test: signs up with sample data, then opens every screen.
// Each screen's visible text is compared with a stored snapshot, so a refactor
// that changes what the app shows fails here. After an intended UI change,
// refresh the snapshots with: npx playwright test --update-snapshots
const { test, expect } = require('@playwright/test');

const NOW = new Date('2026-12-14T12:00:00Z');

const SCREENS = [
  'recs',
  'gen',
  'together',
  'browse',
  'pairs',
  'library',
  'saved',
  'plans',
  'clubs',
  'me',
  'recap',
  'activity',
  'profile',
  'data',
  'account',
];

/** Fixed time, repeatable randomness, and no calls to outside sites. */
async function prepare(page) {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.route(/^https?:\/\/(?!localhost)/, (route) => route.abort());
  await page.addInitScript(() => {
    let seed = 42;
    Math.random = () => {
      seed = (seed * 1664525 + 1013904223) % 4294967296;
      return seed / 4294967296;
    };
  });
  await page.clock.install({ time: NOW });
  return errors;
}

const act = (page, name, value) =>
  page
    .locator(`[data-act="${name}"]${value === undefined ? '' : `[data-v="${value}"]`}`)
    .first()
    .click();

async function signUpWithSampleData(page) {
  await page.goto('/');
  await act(page, 'auprov', 'google');
  await page.fill('#au-user', 'smoketest');
  await act(page, 'auuser');
  await act(page, 'auprof');
  await act(page, 'aucreate');
  await act(page, 'inext');
  await act(page, 'iskip');
  await act(page, 'inext');
  await page.locator('[data-act="istart"]').first().check();
  await act(page, 'ifinish');
  await page.clock.runFor(3000);
  await expect(page.locator('#nav button').first()).toBeVisible();
}

async function openScreen(page, screen) {
  const direct = page.locator(`[data-act="tab"][data-v="${screen}"]`).first();
  if (!(await direct.isVisible())) await act(page, 'tab', 'more');
  await page.locator(`[data-act="tab"][data-v="${screen}"]`).first().click();
}

test('sign-up flow and every screen render as before', async ({ page }) => {
  const errors = await prepare(page);
  await signUpWithSampleData(page);

  for (const screen of SCREENS) {
    await openScreen(page, screen);
    const text = await page.locator('#main').innerText();
    expect(text.trim().length, `${screen} is empty`).toBeGreaterThan(0);
    expect(text, `${screen} text`).toMatchSnapshot(`${screen}.txt`);
  }
  expect(errors).toEqual([]);
});

test('built-in cover art loads', async ({ page }) => {
  const errors = await prepare(page);
  await signUpWithSampleData(page);
  await openScreen(page, 'recs');
  const covers = page.locator('#main img.cimg');
  await expect(covers.first()).toBeVisible();
  const broken = await covers.evaluateAll((imgs) =>
    imgs.filter((i) => !i.complete || i.naturalWidth === 0).map((i) => i.src.slice(0, 80)),
  );
  expect(broken).toEqual([]);
  expect(await covers.count()).toBeGreaterThan(5);
  expect(errors).toEqual([]);
});

test('data persists after reload', async ({ page }) => {
  const errors = await prepare(page);
  await signUpWithSampleData(page);
  await openScreen(page, 'library');
  const before = await page.locator('#main').innerText();
  await page.reload();
  await openScreen(page, 'library');
  expect(await page.locator('#main').innerText()).toBe(before);
  expect(errors).toEqual([]);
});

test('title page, imports and plans render as before', async ({ page }) => {
  const errors = await prepare(page);
  await signUpWithSampleData(page);
  const snap = async (name) =>
    expect(await page.locator('#main').innerText(), name).toMatchSnapshot(`${name}.txt`);

  await openScreen(page, 'recs');
  await page.locator('#main [data-act="open"]').first().click();
  await snap('title-detail');

  await openScreen(page, 'data');
  for (const sample of ['samplecsv', 'samplegr', 'samplenf', 'samplesp']) {
    await act(page, sample);
    await page.clock.runFor(3000);
  }
  await snap('data-after-imports');
  await openScreen(page, 'library');
  await snap('library-after-imports');

  await openScreen(page, 'plans');
  await act(page, 'plexp', 'p_clubsample');
  await snap('plan-expanded');
  await act(page, 'plview', 'done');
  await snap('plans-done');
  await act(page, 'plview', 'active');
  await act(page, 'plnew');
  await snap('plan-new');
  expect(errors).toEqual([]);
});

test('search finds titles by character and the Add menu logs them', async ({ page }) => {
  const errors = await prepare(page);
  await signUpWithSampleData(page);
  await page.locator('#fab').click();
  await page.fill('#gs-q', 'bella swan');
  const results = page.locator('#gsResults');
  await expect(results).toContainText('Twilight');
  await expect(results).toContainText('Matches “Bella Swan”');

  // Tap Add, then pick an option.
  await page.locator('[data-add="b19"]').click();
  await page.locator('#addmenu [data-act="addnow"]').click();
  await expect(page.locator('#addmenu')).toHaveCount(0);
  await expect(page.locator('[data-add="b19"]')).toHaveText('Reading ▾');

  // Press and hold Add, slide to an option, let go.
  const box = await page.locator('[data-add="f20"]').boundingBox();
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await page.clock.runFor(400);
  const item = await page.locator('#addmenu [data-act="adddone"]').boundingBox();
  await page.mouse.move(item.x + item.width / 2, item.y + item.height / 2, { steps: 4 });
  await page.mouse.up();
  await expect(page.locator('#f-status')).toHaveValue('done');
  expect(errors).toEqual([]);
});

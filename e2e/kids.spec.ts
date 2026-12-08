/**
 * Kids app specs: categories from the sheet, search, the allow-list on the watch page, the locked-down player,
 * the session timer and the grown-ups dialog. The catalog, the passcode check and YouTube's player are all
 * mocked in the browser (e2e/fixtures/kids.ts): nothing here calls Google or YouTube's player.
 */

import { expect, test } from '@playwright/test';
import { CATALOG_FIXTURE, mockCatalog, stubYouTubeApi, ytCalls } from './fixtures/kids';

test.beforeEach(async ({ page }) => {
  await mockCatalog(page);
  await stubYouTubeApi(page);
});

test('home lists the sheet tabs as categories, never GrownUpKey, with the first one selected', async ({ page }) => {
  await page.goto('/');
  const nav = page.getByRole('navigation', { name: 'Categories' });
  for (const category of CATALOG_FIXTURE.categories) {
    await expect(nav.getByRole('link', { name: category.name })).toBeVisible();
  }
  await expect(nav.getByText('GrownUpKey')).toHaveCount(0);
  await expect(nav.getByRole('link', { name: 'God Songs' })).toHaveAttribute('aria-current', 'page');
  await expect(page.getByRole('link', { name: /Song One/ })).toBeVisible();
});

test('switching category shows only that tab and keeps it in the URL', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('link', { name: 'Educational' }).click();
  await expect(page).toHaveURL(/\?c=educational$/);
  await expect(page.getByRole('link', { name: /Counting Fun/ })).toBeVisible();
  await expect(page.getByRole('link', { name: /Song One/ })).toHaveCount(0);
});

test('an empty tab shows the empty message; an unknown slug falls back to the first tab', async ({ page }) => {
  await page.goto('/?c=sports');
  await expect(page.getByText('No videos here yet. Ask a grown-up to add some!')).toBeVisible();
  await page.goto('/?c=does-not-exist');
  await expect(page.getByRole('link', { name: /Song One/ })).toBeVisible();
});

test('search only looks inside the list', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('searchbox', { name: 'Search my videos' }).fill('train');
  await page.getByRole('button', { name: 'Search my videos' }).click();
  await expect(page).toHaveURL(/\?q=train$/);
  await expect(page.getByRole('link', { name: /Alphabet Train/ })).toBeVisible();
  await expect(page.getByRole('link', { name: /Song One/ })).toHaveCount(0);
});

test('a video that is not on the list is blocked and no player is created', async ({ page }) => {
  await page.goto('/watch?v=ZZZZZZZZZZZ');
  await expect(page.getByRole('heading', { name: "This video isn't on your list" })).toBeVisible();
  await expect(page.getByRole('region', { name: /Video player/ })).toHaveCount(0);
  await page.getByRole('link', { name: 'Back to my videos' }).click();
  await expect(page).toHaveURL(/\/$/);
});

test('player has play, ±5 s and full screen, no seek bar, and only list videos up next', async ({ page }) => {
  await page.goto('/watch?v=AAAAAAAAAA1');
  const player = page.getByRole('region', { name: 'Video player: Song One' });
  await expect(player).toBeVisible();
  await expect(player.getByRole('button', { name: 'Play' })).toBeVisible();
  await expect(player.getByRole('button', { name: 'Back 5 seconds' })).toBeVisible();
  await expect(player.getByRole('button', { name: 'Forward 5 seconds' })).toBeVisible();
  await expect(player.getByRole('button', { name: 'Full screen' })).toBeVisible();
  await expect(player.getByRole('slider')).toHaveCount(0);
  await expect(player.locator('input[type="range"]')).toHaveCount(0);

  await player.getByRole('button', { name: 'Forward 5 seconds' }).click();
  await player.getByRole('button', { name: 'Forward 5 seconds' }).click();
  await player.getByRole('button', { name: 'Back 5 seconds' }).click();
  await player.getByRole('button', { name: 'Play' }).click();
  // Captions are unloaded when the player is ready and again when playback starts
  expect(await ytCalls(page)).toEqual([
    'unload:captions',
    'unload:cc',
    'load:AAAAAAAAAA1',
    'seek:5',
    'seek:10',
    'seek:5',
    'play',
    'unload:captions',
    'unload:cc',
  ]);

  const upNext = page.getByRole('complementary', { name: 'Up next' });
  await expect(upNext.getByRole('link')).toHaveCount(5);
  await expect(upNext.getByRole('link').first()).toContainText('Song Two');
});

test('when a video ends the next listed video loads in the same player', async ({ page }) => {
  await page.goto('/watch?v=AAAAAAAAAA3');
  await expect(page.getByRole('region', { name: 'Video player: Song Three' })).toBeVisible();
  await page.evaluate(() => (window as unknown as { __ytEnd: () => void }).__ytEnd());
  // Wraps to the start of the same category
  await expect(page).toHaveURL(/\/watch\?v=AAAAAAAAAA1$/);
  await expect(page.getByRole('region', { name: 'Video player: Song One' })).toBeVisible();
  expect((await ytCalls(page)).filter((call) => call.startsWith('load:'))).toEqual(['load:AAAAAAAAAA3', 'load:AAAAAAAAAA1']);
});

test('the session timer counts up and survives navigation', async ({ page }) => {
  await page.goto('/');
  const timer = page.getByTestId('session-timer');
  await expect(timer).not.toHaveText('0:00', { timeout: 5_000 });
  const before = await timer.textContent();
  await page.getByRole('link', { name: /Song One/ }).click();
  await expect(page.getByRole('region', { name: /Video player/ })).toBeVisible();
  const after = await page.getByTestId('session-timer').textContent();
  expect(after && before && after >= before).toBeTruthy();
});

test('grown-ups dialog: wrong passcode shows an error, right one opens the panel', async ({ page }) => {
  let attempts = 0;
  await page.route('**/api/grown-up/verify', (route) => {
    attempts += 1;
    return attempts === 1
      ? route.fulfill({ status: 403, json: { message: "That passcode isn't right." } })
      : route.fulfill({ json: { ok: true } });
  });
  await page.goto('/');
  await page.getByRole('button', { name: 'Grown-ups' }).click();
  const dialog = page.getByRole('dialog', { name: 'Grown-ups only' });
  await dialog.getByLabel('Passcode').fill('wrong');
  await dialog.getByRole('button', { name: 'Unlock' }).click();
  await expect(dialog.getByText("That passcode isn't right.")).toBeVisible();
  await dialog.getByLabel('Passcode').fill('right');
  await dialog.getByRole('button', { name: 'Unlock' }).click();
  await expect(dialog.getByText('Screen time this session')).toBeVisible();
  await dialog.getByRole('button', { name: 'Reset timer' }).click();
  await expect(dialog.getByText('Timer reset.')).toBeVisible();
});

test('full screen falls back to filling the window where element fullscreen is not available (iPhone)', async ({ page }) => {
  // iPhone WebKit: the request methods exist and "succeed", but nothing becomes fullscreen, and the document
  // reports element fullscreen as disabled. Each override is guarded so a non-configurable property can't throw.
  await page.addInitScript(() => {
    const noop = () => Promise.resolve();
    const override = (target: object, key: string, descriptor: PropertyDescriptor) => {
      try {
        Object.defineProperty(target, key, { configurable: true, ...descriptor });
      } catch {
        // Leave the browser's own property in place
      }
    };
    override(Element.prototype, 'requestFullscreen', { value: noop });
    override(Element.prototype, 'webkitRequestFullscreen', { value: noop });
    override(Document.prototype, 'fullscreenEnabled', { get: () => false });
    override(Document.prototype, 'webkitFullscreenEnabled', { get: () => false });
  });
  await page.goto('/watch?v=AAAAAAAAAA1');
  const player = page.getByRole('region', { name: 'Video player: Song One' });
  await player.getByRole('button', { name: 'Full screen' }).click();

  const viewport = page.viewportSize();
  const box = await player.boundingBox();
  expect(box && { x: Math.round(box.x), y: Math.round(box.y), width: Math.round(box.width), height: Math.round(box.height) }).toEqual({
    x: 0,
    y: 0,
    width: viewport?.width,
    height: viewport?.height,
  });
  expect(await page.evaluate(() => document.fullscreenElement)).toBeNull();

  await player.getByRole('button', { name: 'Exit full screen' }).click();
  await expect(player.getByRole('button', { name: 'Full screen' })).toBeVisible();
  const inline = await player.boundingBox();
  expect(inline && viewport && inline.height < viewport.height).toBeTruthy();
});

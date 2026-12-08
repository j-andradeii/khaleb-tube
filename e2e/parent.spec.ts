/**
 * Parent portal specs: sign-in (good and bad), the category list with remove, and YouTube search with add.
 * Every route handler is mocked in the browser (e2e/fixtures/kids.ts): nothing reads or writes the real sheet,
 * and no YouTube search quota is spent. The proxy only checks that a session cookie exists, so specs that open
 * `/parental` set a fake one; the mocked `GET /api/auth/self` stands in for the real session check.
 */

import { expect, test, type Page } from '@playwright/test';
import { CATALOG_FIXTURE, mockCatalog } from './fixtures/kids';

const PARENT_USER = { id: 'parent', email: 'parent@example.com', first_name: 'Grown-up', last_name: '', role: 'ADMIN' };

const signedIn = async (page: Page) => {
  await page.context().addCookies([{ name: 'ACCESS_TOKEN', value: 'e2e', domain: 'localhost', path: '/' }]);
  await page.route('**/api/auth/self', (route) => route.fulfill({ json: { data: PARENT_USER, statusCode: 200 } }));
  await mockCatalog(page);
};

test('sign-in with the right details opens the portal', async ({ page }) => {
  await mockCatalog(page);
  await page.route('**/api/auth/self', (route) => route.fulfill({ json: { data: PARENT_USER, statusCode: 200 } }));
  await page.route('**/api/auth/signin', async (route) => {
    // The real handler sets this cookie; the mock does it through the browser context instead
    await page.context().addCookies([{ name: 'ACCESS_TOKEN', value: 'e2e', domain: 'localhost', path: '/' }]);
    return route.fulfill({ json: { data: PARENT_USER, statusCode: 200 } });
  });
  await page.goto('/signin');
  await expect(page.getByRole('heading', { name: 'Grown-ups sign in' })).toBeVisible();
  await page.getByLabel('Email').fill('parent@example.com');
  await page.getByRole('textbox', { name: 'Password' }).fill('secret');
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page).toHaveURL(/\/parental$/);
  await expect(page.getByRole('navigation', { name: 'Parent portal' })).toBeVisible();
  const stored = await page.evaluate(() => localStorage.getItem('user-storage'));
  expect(stored).toContain('parent@example.com');
  expect(stored).not.toContain('e2e');
});

test('sign-in with a wrong password shows the error', async ({ page }) => {
  await page.route('**/api/auth/signin', (route) =>
    route.fulfill({ status: 401, json: { message: 'Invalid email or password.' } }),
  );
  await page.goto('/signin');
  await page.getByLabel('Email').fill('parent@example.com');
  await page.getByRole('textbox', { name: 'Password' }).fill('nope');
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page.getByText('Invalid email or password.')).toBeVisible();
  await expect(page).toHaveURL(/\/signin/);
});

test('my videos lists a category and removes a video after confirming', async ({ page }) => {
  await signedIn(page);
  let removed: URLSearchParams | null = null;
  await page.route('**/api/parent/videos?*', (route) => {
    removed = new URL(route.request().url()).searchParams;
    expect(route.request().method()).toBe('DELETE');
    return route.fulfill({ json: { ok: true } });
  });

  await page.goto('/parental?c=educational');
  await expect(page.getByRole('heading', { name: 'Educational' })).toBeVisible();
  await expect(page.getByText('2 videos')).toBeVisible();
  await page.getByRole('button', { name: 'Remove: Counting Fun' }).click();
  await expect(page.getByText('Remove this video?')).toBeVisible();
  await page.getByRole('dialog', { name: 'Remove this video?' }).getByRole('button', { name: 'Remove', exact: true }).click();
  await expect(page.getByText('Video removed.')).toBeVisible();
  expect(removed && Object.fromEntries(removed!)).toEqual({ videoId: 'BBBBBBBBBB1', categorySlug: 'educational' });
});

test('add videos: search, see what is already added, and add to the chosen category', async ({ page }) => {
  await signedIn(page);
  const songOne = CATALOG_FIXTURE.categories[0].videos[0];
  await page.route('**/api/parent/youtube/search?*', (route) =>
    route.fulfill({
      json: {
        results: [
          { id: songOne.id, title: songOne.title, channel: 'Test Channel', thumbnail: songOne.thumbnail },
          { id: 'DDDDDDDDDD1', title: 'Brand New Song', channel: 'New Channel', thumbnail: 'https://i.ytimg.com/vi/DDDDDDDDDD1/hqdefault.jpg' },
        ],
      },
    }),
  );
  let added: unknown = null;
  await page.route('**/api/parent/videos', (route) => {
    added = route.request().postDataJSON();
    return route.fulfill({ status: 201, json: { video: { ...songOne, id: 'DDDDDDDDDD1', categorySlug: 'educational' } } });
  });

  await page.goto('/parental/add?c=god-songs');
  await expect(page.getByRole('radio', { name: 'God Songs' })).toHaveAttribute('aria-checked', 'true');
  await page.getByRole('searchbox', { name: 'Search YouTube or paste a link' }).fill('songs');
  await page.getByRole('button', { name: 'Search YouTube or paste a link' }).click();

  await expect(page.getByText('Added', { exact: true })).toBeVisible();
  await page.getByRole('radio', { name: 'Educational' }).click();
  await expect(page.getByText('Also in:')).toBeVisible();
  await page.getByRole('button', { name: 'Add: Brand New Song' }).click();
  await expect(page.getByText('Added to Educational')).toBeVisible();
  expect(added).toEqual({ videoId: 'DDDDDDDDDD1', categorySlug: 'educational' });
});

test('search without a YouTube key explains that links still work', async ({ page }) => {
  await signedIn(page);
  await page.route('**/api/parent/youtube/search?*', (route) =>
    route.fulfill({
      status: 503,
      json: { message: 'YouTube search needs a YOUTUBE_API_KEY on the server. You can still paste a YouTube link.' },
    }),
  );
  await page.goto('/parental/add');
  await page.getByRole('searchbox', { name: 'Search YouTube or paste a link' }).fill('dinosaurs');
  await page.getByRole('button', { name: 'Search YouTube or paste a link' }).click();
  await expect(page.getByText(/You can still paste a YouTube link/)).toBeVisible();
});

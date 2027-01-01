/**
 * LAN specs: the app opened through this machine's network address, the way an iPad or phone opens it. On that
 * host the dev server can block its own scripts, which leaves only loading placeholders. Catalog and YouTube
 * are mocked (e2e/fixtures/kids.ts).
 */

import { expect, test } from '@playwright/test';
import { getLanHosts } from '../src/lib/lan-hosts';
import { mockCatalog, stubYouTubeApi } from './fixtures/kids';

const [lanHost] = getLanHosts();

test.use({ viewport: { width: 810, height: 1080 } });

test('a tablet on the same network sees the videos and can open one', async ({ page }) => {
  test.skip(!lanHost, 'This machine has no network address');
  await mockCatalog(page);
  await stubYouTubeApi(page);

  await page.goto(`http://${lanHost}:3205/`);
  await page.getByRole('link', { name: /Song One/ }).click();
  await expect(page.getByRole('region', { name: 'Video player: Song One' })).toBeVisible();
});

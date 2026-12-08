/**
 * Kids e2e fixtures
 *
 * Browser-side stand-ins so specs never touch the real sheet, the passcode or YouTube's player:
 * `mockCatalog` answers `GET /api/catalog`, `stubYouTubeApi` replaces the IFrame API script with a fake player
 * that records calls in `window.__ytCalls` and can end a video with `window.__ytEnd()`.
 */

import type { Page } from '@playwright/test';

const video = (id: string, title: string, categorySlug: string) => ({
  id,
  title,
  channel: 'Test Channel',
  thumbnail: `https://i.ytimg.com/vi/${id}/hqdefault.jpg`,
  categorySlug,
});

export const CATALOG_FIXTURE = {
  categories: [
    {
      slug: 'god-songs',
      name: 'God Songs',
      videos: [
        video('AAAAAAAAAA1', 'Song One', 'god-songs'),
        video('AAAAAAAAAA2', 'Song Two', 'god-songs'),
        video('AAAAAAAAAA3', 'Song Three', 'god-songs'),
      ],
    },
    {
      slug: 'educational',
      name: 'Educational',
      videos: [video('BBBBBBBBBB1', 'Counting Fun', 'educational'), video('BBBBBBBBBB2', 'Alphabet Train', 'educational')],
    },
    { slug: 'sports', name: 'Sports', videos: [] },
    { slug: 'random', name: 'Random', videos: [video('CCCCCCCCCC1', 'Silly Surprise', 'random')] },
  ],
};

export const mockCatalog = async (page: Page) => {
  await page.route('**/api/catalog', (route) => route.fulfill({ json: CATALOG_FIXTURE }));
};

const FAKE_IFRAME_API = `
  window.__ytCalls = [];
  window.YT = {
    Player: function (el, opts) {
      var self = this, t = 0, d = 120;
      var emit = function (state) { opts.events.onStateChange({ target: self, data: state }); };
      self.playVideo = function () { window.__ytCalls.push('play'); emit(1); };
      self.pauseVideo = function () { window.__ytCalls.push('pause'); emit(2); };
      self.seekTo = function (s) { t = s; window.__ytCalls.push('seek:' + s); };
      self.loadVideoById = function (id) { t = 0; window.__ytCalls.push('load:' + id); emit(2); };
      self.getCurrentTime = function () { return t; };
      self.getDuration = function () { return d; };
      self.destroy = function () {};
      self.unloadModule = function (name) { window.__ytCalls.push('unload:' + name); };
      window.__ytEnd = function () { emit(0); };
      setTimeout(function () { opts.events.onReady({ target: self, data: 0 }); }, 0);
    },
  };
  if (window.onYouTubeIframeAPIReady) window.onYouTubeIframeAPIReady();
`;

export const stubYouTubeApi = async (page: Page) => {
  await page.route('https://www.youtube.com/iframe_api', (route) =>
    route.fulfill({ contentType: 'text/javascript', body: FAKE_IFRAME_API }),
  );
};

export const ytCalls = (page: Page) => page.evaluate(() => (window as unknown as { __ytCalls: string[] }).__ytCalls);

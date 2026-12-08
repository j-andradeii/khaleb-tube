/**
 * Application Constants
 *
 * Routes, storage keys, HTTP codes and limits: one place to change each.
 */

// Form validation patterns
export const FORM_CONST = {
  EMAIL_PATTERN: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  PHONE_PATTERN: /^\+?[1-9]\d{1,14}$/,
} as const;

// PrimeIcons class names
export const ICON_CONSTANTS = {
  LOADING: 'pi pi-spin pi-spinner',
  USER: 'pi pi-user',
  DASHBOARD: 'pi pi-chart-bar',
  SETTINGS: 'pi pi-cog',
  LOGOUT: 'pi pi-sign-out',
  MENU: 'pi pi-bars',
  CLOSE: 'pi pi-times',
  CHECK: 'pi pi-check',
  LOCK: 'pi pi-lock',
  PLAY: 'pi pi-play',
  PAUSE: 'pi pi-pause',
  REPLAY: 'pi pi-replay',
  BACK: 'pi pi-backward',
  FORWARD: 'pi pi-forward',
  REFRESH: 'pi pi-refresh',
  FULLSCREEN: 'pi pi-window-maximize',
  EXIT_FULLSCREEN: 'pi pi-window-minimize',
  SEARCH: 'pi pi-search',
  CLOCK: 'pi pi-clock',
  BLOCKED: 'pi pi-ban',
  HOME: 'pi pi-home',
  VIDEO: 'pi pi-video',
} as const;

// Cookie and storage keys
export const CONST = {
  // httpOnly cookie set by the API; read only by src/proxy.ts, never by client JS
  ACCESS_TOKEN: 'ACCESS_TOKEN',
  USER_STORAGE: 'user-storage',
  // sessionStorage: the screen-time counter lives for one browser-tab session
  SESSION_TIMER_STORAGE: 'session-timer',
} as const;

// HTTP status codes
export const HTTP_STATUS = {
  OK: 200,
  CREATED: 201,
  NO_CONTENT: 204,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  TOO_MANY_REQUESTS: 429,
  INTERNAL_SERVER_ERROR: 500,
  SERVICE_UNAVAILABLE: 503,
} as const;

// App routes used by guards, redirects and navigation
export const ROUTES = {
  HOME: '/',
  ABOUT: '/about',
  SIGNIN: '/signin',
  DASHBOARD: '/dashboard',
  WATCH: '/watch',
} as const;

// URL query parameters the kids pages read
export const SEARCH_PARAMS = {
  CATEGORY: 'c',
  VIDEO: 'v',
  QUERY: 'q',
} as const;

// The Google Sheet layout: one tab per category, links in column A, the passcode tab excluded
export const CATALOG = {
  GROWN_UP_TAB: 'GrownUpKey',
  GROWN_UP_KEY_CELL: 'A1',
  LINK_COLUMN: 'A',
  // Short enough that a sheet edit shows up within a minute, long enough to stay far from the Sheets quota
  SHEET_CACHE_MS: 60_000,
  // Titles and availability rarely change; one lookup a day per video keeps YouTube calls tiny
  OEMBED_CACHE_MS: 24 * 60 * 60_000,
  OEMBED_TIMEOUT_MS: 5_000,
  UP_NEXT_LIMIT: 12,
} as const;

// Grown-up passcode attempts allowed per client before a cool-down
export const GROWN_UP_LIMIT = {
  MAX_ATTEMPTS: 5,
  WINDOW_MS: 5 * 60_000,
} as const;

// Player behaviour
export const PLAYER = {
  SKIP_SECONDS: 5,
  CONTROLS_HIDE_MS: 3_000,
  PROGRESS_POLL_MS: 500,
  // Forward skips stop this far before the end so a skip never jumps straight into the next video
  END_GUARD_SECONDS: 1,
} as const;

// Session timer tick
export const SESSION_TIMER = {
  TICK_MS: 1_000,
} as const;

// Pagination defaults
export const PAGINATION = {
  DEFAULT_PAGE: 1,
  DEFAULT_PAGE_SIZE: 10,
  PAGE_SIZE_OPTIONS: [10, 20, 50, 100],
} as const;

// Validation limits
export const VALIDATION = {
  PASSWORD_MIN_LENGTH: 8,
  NAME_MIN_LENGTH: 2,
  NAME_MAX_LENGTH: 50,
  GROWN_UP_KEY_MAX_LENGTH: 200,
} as const;

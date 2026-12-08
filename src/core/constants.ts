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
} as const;

// Cookie and storage keys
export const CONST = {
  // httpOnly cookie set by the API; read only by src/proxy.ts, never by client JS
  ACCESS_TOKEN: 'ACCESS_TOKEN',
  USER_STORAGE: 'user-storage',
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
} as const;

// App routes used by guards, redirects and navigation
export const ROUTES = {
  HOME: '/',
  ABOUT: '/about',
  SIGNIN: '/signin',
  DASHBOARD: '/dashboard',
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
} as const;

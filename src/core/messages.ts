/**
 * Application Messages
 *
 * User-facing strings (toasts, banners, guard screens) in one place.
 */

export const Messages = {
  // Headers
  HEADER_GENERIC_ERROR: 'Error',
  HEADER_SUCCESS: 'Success',
  HEADER_ACCESS_DENIED: 'Access Denied',

  // Authentication
  MESSAGE_LOGIN_SUCCESSFUL: 'Welcome back.',
  MESSAGE_SESSION_EXPIRED: 'Your session has expired. Please sign in again.',
  MESSAGE_INVALID_CREDENTIALS: 'Invalid email or password.',
  MESSAGE_UNAUTHORIZED: "You don't have permission to access this page.",
  MESSAGE_TOO_MANY_ATTEMPTS: 'Too many sign-in attempts. Please wait and try again.',

  // Generic
  MESSAGE_GENERIC_ERROR: 'Something went wrong. Please try again.',
  MESSAGE_NETWORK_ERROR: 'Network error. Please check your connection.',
  MESSAGE_LOADING: 'Loading...',
  MESSAGE_AUTHENTICATING: 'Authenticating...',
  MESSAGE_REDIRECTING: 'Redirecting...',

  // Kids catalog and player
  MESSAGE_CATALOG_UNAVAILABLE: "We couldn't load the videos right now.",
  MESSAGE_CATALOG_EMPTY: 'No videos here yet. Ask a grown-up to add some!',
  MESSAGE_NO_SEARCH_RESULTS: 'No videos match that search.',
  MESSAGE_VIDEO_BLOCKED_TITLE: "This video isn't on your list",
  MESSAGE_VIDEO_BLOCKED: 'Pick one of your videos instead.',
  MESSAGE_TRY_AGAIN: 'Try again',
  MESSAGE_BACK_HOME: 'Back to my videos',
  MESSAGE_UP_NEXT: 'Up next',
  MESSAGE_WATCH_AGAIN: 'Watch again',
  MESSAGE_SEARCH_PLACEHOLDER: 'Search my videos',
  MESSAGE_SEARCH_RESULTS: 'Results for',
  MESSAGE_SCREEN_TIME: 'Screen time this session',
  MESSAGE_VIDEO_ONE: 'video',
  MESSAGE_VIDEO_MANY: 'videos',

  // Grown-ups panel
  MESSAGE_GROWN_UPS: 'Grown-ups',
  MESSAGE_GROWN_UPS_ONLY: 'Grown-ups only',
  MESSAGE_GROWN_UP_PROMPT: 'Enter the grown-up passcode to open settings.',
  MESSAGE_GROWN_UP_WRONG_KEY: "That passcode isn't right.",
  MESSAGE_GROWN_UP_TOO_MANY: 'Too many tries. Please wait and try again.',
  MESSAGE_GROWN_UP_NOT_SET: 'The passcode is not set up yet.',
  MESSAGE_GROWN_UP_UNLOCK: 'Unlock',
  MESSAGE_RESET_TIMER: 'Reset timer',
  MESSAGE_TIMER_RESET_DONE: 'Timer reset.',
  MESSAGE_RELOAD_VIDEOS: 'Reload video list',
  MESSAGE_RELOAD_VIDEOS_HINT: 'Changes to the sheet show up within a minute.',
  MESSAGE_RELOAD_VIDEOS_DONE: 'Video list reloaded.',
} as const;

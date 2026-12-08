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
  MESSAGE_PARENT_NOT_SET: "Parent sign-in isn't set up yet. Add an email in GrownUpKey!B1 and a password in B2.",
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
  MESSAGE_OPEN_PORTAL: 'Open parent portal',

  // Parent portal
  MESSAGE_PORTAL_TITLE: 'Parent portal',
  MESSAGE_PORTAL_SIGNIN: 'Grown-ups sign in',
  MESSAGE_PORTAL_SIGNIN_HINT: 'Manage the videos your kids can watch.',
  MESSAGE_SIGN_IN: 'Sign in',
  MESSAGE_SIGN_OUT: 'Sign out',
  MESSAGE_NAV_MY_VIDEOS: 'My videos',
  MESSAGE_NAV_ADD_VIDEOS: 'Add videos',
  MESSAGE_NAV_KIDS_VIEW: 'Kids view',
  MESSAGE_PREVIEW: 'Preview',
  MESSAGE_REMOVE: 'Remove',
  MESSAGE_REMOVE_CONFIRM_TITLE: 'Remove this video?',
  MESSAGE_REMOVE_CONFIRM: 'It will be deleted from the sheet and disappear from the kids app.',
  MESSAGE_REMOVED: 'Video removed.',
  MESSAGE_ADD: 'Add',
  MESSAGE_ADDED: 'Added',
  MESSAGE_ADDED_TO: 'Added to',
  MESSAGE_ALSO_IN: 'Also in',
  MESSAGE_SAVE_TO: 'Save to',
  MESSAGE_YOUTUBE_SEARCH_PLACEHOLDER: 'Search YouTube or paste a link',
  MESSAGE_YOUTUBE_SEARCH_START: 'Find a video to add',
  MESSAGE_YOUTUBE_SEARCH_START_HINT: 'Search YouTube, or paste a YouTube link, then choose a category and press Add.',
  MESSAGE_YOUTUBE_NO_RESULTS: 'No videos found. Try other words.',
  MESSAGE_YOUTUBE_KEY_MISSING: 'YouTube search needs a YOUTUBE_API_KEY on the server. You can still paste a YouTube link.',
  MESSAGE_YOUTUBE_UNAVAILABLE: "That video can't be played inside other apps, so it can't be added.",
  MESSAGE_NOT_A_YOUTUBE_LINK: "That doesn't look like a YouTube video link.",
  MESSAGE_CATEGORY_GONE: 'That category no longer exists. Reload the page.',
  MESSAGE_ALREADY_IN_CATEGORY: 'That video is already in this category.',
  MESSAGE_VIDEO_NOT_IN_CATEGORY: "That video isn't in this category any more.",
  MESSAGE_ADD_VIDEOS_HINT: 'Add videos to this category from YouTube.',
} as const;

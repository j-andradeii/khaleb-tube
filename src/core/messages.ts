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
} as const;

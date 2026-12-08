/**
 * API Client
 *
 * The one place the app calls `fetch`. Picks the base URL by target ('app' = this app's route handlers,
 * 'api' = the external API), sends cookies (`credentials: 'include'`), tracks in-flight requests in the
 * loading store, turns non-2xx responses into `ApiError`, and on a 401 tries one cookie refresh (this app's
 * `POST /api/auth/refresh`) before signing the user out.
 */

import { useLoadingStore } from '@/stores/loading.store';
import { useUserStore } from '@/stores/user.store';
import { config } from '@/core/config';
import { HTTP_STATUS, ROUTES } from '@/core/constants';
import { Messages } from '@/core/messages';
import { getBrowserTimezone } from '@/core/date-utils';
import type { ApiError } from '@/models/api.types';

export type { ApiError, ApiResponse } from '@/models/api.types';

export interface FetchOptions extends Omit<RequestInit, 'body'> {
  body?: unknown;
  /** 'app' (default): this app's `src/app/api` route handlers · 'api': the external API (`NEXT_PUBLIC_API_URL`). */
  target?: 'app' | 'api';
  /** Where a failed session refresh sends the browser (default `ROUTES.SIGNIN`). */
  signInPath?: string;
  /** Internal: set on the retry after a refresh so a second 401 does not loop. */
  _retried?: boolean;
}

// Endpoints whose 401 means "wrong credentials", not "session expired"
const AUTH_ENDPOINTS = ['auth'];
const REFRESH_ENDPOINT = 'auth/refresh';

const isAuthEndpoint = (endpoint: string): boolean =>
  AUTH_ENDPOINTS.some((path) => endpoint.replace(/^\//, '').startsWith(path));

const buildUrl = (endpoint: string, target: FetchOptions['target'] = 'app'): string => {
  const cleanEndpoint = endpoint.replace(/^\//, '');
  // Route handlers are same-origin, so a relative URL works in the browser and avoids CORS
  return target === 'api' ? `${config.api.url}/${cleanEndpoint}` : `/api/${cleanEndpoint}`;
};

const buildHeaders = (options?: FetchOptions): HeadersInit => ({
  'Content-Type': 'application/json',
  Accept: 'application/json',
  'X-Timezone': getBrowserTimezone(),
  ...(options?.headers as Record<string, string>),
});

/** `Retry-After` as whole seconds (RFC 9110 allows seconds or an HTTP date). */
const parseRetryAfter = (response: Response): number | undefined => {
  const value = response.headers.get('Retry-After');
  if (!value) return undefined;
  const seconds = Number(value);
  if (Number.isFinite(seconds) && seconds > 0) return Math.ceil(seconds);
  const date = Date.parse(value);
  if (Number.isNaN(date)) return undefined;
  const fromDate = Math.ceil((date - Date.now()) / 1000);
  return fromDate > 0 ? fromDate : undefined;
};

const toApiError = async (response: Response): Promise<ApiError> => {
  let body: unknown;
  try {
    body = await response.json();
  } catch {
    body = undefined;
  }
  return {
    message: (body as { message?: string })?.message || response.statusText || Messages.MESSAGE_GENERIC_ERROR,
    status: response.status,
    statusText: response.statusText,
    errors: (body as { errors?: Record<string, string[]> })?.errors,
    retryAfter: response.status === HTTP_STATUS.TOO_MANY_REQUESTS ? parseRetryAfter(response) : undefined,
  };
};

const signOutLocally = (signInPath: string = ROUTES.SIGNIN): void => {
  useUserStore.getState().clearUser();
  // Full navigation on purpose: resets every in-memory cache along with the session
  if (typeof window !== 'undefined') window.location.href = signInPath;
};

/** Asks `POST /api/auth/refresh` to re-issue the httpOnly session cookie; the handler reads the cookie itself. */
const refreshSession = async (): Promise<boolean> => {
  try {
    const response = await fetch(buildUrl(REFRESH_ENDPOINT, 'app'), {
      method: 'POST',
      headers: buildHeaders(),
      credentials: 'include',
    });
    return response.ok;
  } catch {
    return false;
  }
};

const makeRequest = async (endpoint: string, options: FetchOptions = {}): Promise<Response> => {
  const { incrementRequests, decrementRequests } = useLoadingStore.getState();
  const { body, target, signInPath, _retried, ...init } = options;
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), config.api.timeout);

  incrementRequests();
  try {
    const response = await fetch(buildUrl(endpoint, target), {
      ...init,
      headers: buildHeaders(options),
      body: body === undefined ? undefined : JSON.stringify(body),
      credentials: 'include',
      signal: init.signal ?? controller.signal,
    });

    if (response.status === HTTP_STATUS.UNAUTHORIZED && !isAuthEndpoint(endpoint)) {
      if (!_retried && (await refreshSession())) {
        return makeRequest(endpoint, { ...options, _retried: true });
      }
      signOutLocally(signInPath);
      throw { message: Messages.MESSAGE_SESSION_EXPIRED, status: HTTP_STATUS.UNAUTHORIZED } satisfies ApiError;
    }

    if (!response.ok) throw await toApiError(response);
    return response;
  } catch (error) {
    if ((error as Error)?.name === 'AbortError') {
      throw { message: Messages.MESSAGE_NETWORK_ERROR } satisfies ApiError;
    }
    throw error;
  } finally {
    clearTimeout(timeout);
    decrementRequests();
  }
};

/** Parses JSON, tolerating empty bodies (204, or a 200 with no content). */
const parseJson = async <T>(response: Response): Promise<T> => {
  const text = await response.text();
  return (text ? JSON.parse(text) : undefined) as T;
};

export const apiClient = {
  get: async <T = unknown>(endpoint: string, options?: FetchOptions): Promise<T> =>
    parseJson<T>(await makeRequest(endpoint, { ...options, method: 'GET' })),

  post: async <T = unknown>(endpoint: string, body?: unknown, options?: FetchOptions): Promise<T> =>
    parseJson<T>(await makeRequest(endpoint, { ...options, method: 'POST', body })),

  put: async <T = unknown>(endpoint: string, body?: unknown, options?: FetchOptions): Promise<T> =>
    parseJson<T>(await makeRequest(endpoint, { ...options, method: 'PUT', body })),

  patch: async <T = unknown>(endpoint: string, body?: unknown, options?: FetchOptions): Promise<T> =>
    parseJson<T>(await makeRequest(endpoint, { ...options, method: 'PATCH', body })),

  delete: async <T = unknown>(endpoint: string, options?: FetchOptions): Promise<T> =>
    parseJson<T>(await makeRequest(endpoint, { ...options, method: 'DELETE' })),

  /** The raw `Response`, for downloads and streams. */
  raw: (endpoint: string, options?: FetchOptions): Promise<Response> => makeRequest(endpoint, options),
};

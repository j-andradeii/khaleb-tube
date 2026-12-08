/**
 * API Envelope Types
 *
 * The shape every external-API response and error takes. `apiClient` throws `ApiError`.
 */

export interface ApiResponse<T = unknown> {
  data: T;
  statusCode: number;
}

export interface ApiError {
  message: string;
  status?: number;
  statusText?: string;
  errors?: Record<string, string[]>;
  /** Seconds to wait before retrying, from a 429's `Retry-After` header (when CORS exposes it). */
  retryAfter?: number;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
}

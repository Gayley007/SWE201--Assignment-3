// Centralized HTTP client. All API calls go through this wrapper so we have
// one place to handle timeouts, errors, JSON parsing, and (later) auth tokens.

import { API_BASE_URL, REQUEST_TIMEOUT } from "../config";

// Custom error class so callers can distinguish API errors from other errors
// (e.g., bugs in component code) by checking `error instanceof ApiError`.
export class ApiError extends Error {
  constructor(message, status, data) {
    super(message);
    this.name = "ApiError";
    this.status = status; // HTTP status code (e.g., 404, 500), or 0 for network errors
    this.data = data; // Response body if available
  }
}

/**
 * Core request function. Wraps fetch with:
 *  - Base URL prefix
 *  - JSON request/response handling
 *  - Timeout via AbortController (satisfies the "cancellation" requirement)
 *  - Unified error throwing
 *  - Optional auth token injection
 *
 * @param {string} path     e.g., '/expenses' or '/expenses/3'
 * @param {object} options  { method, body, token, signal }
 */
async function request(path, options = {}) {
  const { method = "GET", body, token, signal } = options;

  // Build headers. Always send JSON; add Authorization header if a token is provided.
  const headers = { "Content-Type": "application/json" };
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  // Set up a timeout using AbortController. If the request takes longer than
  // REQUEST_TIMEOUT ms, we abort it and throw a friendly network error.
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT);

  // If the caller passed their own signal (e.g., from useEffect cleanup),
  // forward its abort to our internal controller.
  if (signal) {
    signal.addEventListener("abort", () => controller.abort());
  }

  try {
    const response = await fetch(`${API_BASE_URL}${path}`, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined,
      signal: controller.signal,
    });

    // Parse the response body. JSON Server always returns JSON, but DELETE
    // sometimes returns an empty body — handle that gracefully.
    const text = await response.text();
    const data = text ? JSON.parse(text) : null;

    // If status is 4xx/5xx, throw an ApiError so the caller's catch block
    // can show a meaningful message to the user.
    if (!response.ok) {
      throw new ApiError(
        data?.message || `Request failed with status ${response.status}`,
        response.status,
        data,
      );
    }

    return data;
  } catch (err) {
    // Already an ApiError — rethrow as-is.
    if (err instanceof ApiError) throw err;

    // AbortError means the request timed out or was cancelled.
    if (err.name === "AbortError") {
      throw new ApiError(
        "Request timed out. Please check your connection.",
        0,
        null,
      );
    }

    // Anything else (DNS failure, no network, etc.) is a network error.
    throw new ApiError(
      "Network error. Please check that the backend is running and you are on the same WiFi.",
      0,
      null,
    );
  } finally {
    clearTimeout(timeoutId);
  }
}

// Convenience methods so calling code reads naturally:
//   apiClient.get('/expenses')
//   apiClient.post('/expenses', newExpense)
export const apiClient = {
  get: (path, options) => request(path, { ...options, method: "GET" }),
  post: (path, body, options) =>
    request(path, { ...options, method: "POST", body }),
  put: (path, body, options) =>
    request(path, { ...options, method: "PUT", body }),
  patch: (path, body, options) =>
    request(path, { ...options, method: "PATCH", body }),
  delete: (path, options) => request(path, { ...options, method: "DELETE" }),
};

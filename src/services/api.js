/**
 * api.js — Base configuration and fetch wrapper for the Cosmetics store API.
 *
 * Base URL: https://navajowhite-rhinoceros-101405.hostingersite.com/api
 *
 * All service functions go through `apiFetch` so error handling,
 * base URL, and default headers are defined in one place.
 */

export const API_BASE_URL = "https://mayysa.com/api";

/**
 * Wrapper around fetch that:
 *  - Prepends the base URL
 *  - Throws a descriptive error on non-2xx responses
 *  - Parses and returns the JSON body
 *
 * @param {string} path   - e.g. "/products" or "/categories"
 * @param {RequestInit} [options] - fetch options (method, headers, body …)
 * @returns {Promise<any>} - parsed JSON response
 */
export async function apiFetch(path, options = {}) {
  const url = `${API_BASE_URL}${path}`;

  // Read current language from localStorage (set by LanguageContext)
  const lang = localStorage.getItem("site_lang") ?? "ar";

  // Merge headers explicitly so Content-Type is never overridden by ...options
  const { headers: extraHeaders, skipAuthExpired = false, ...restOptions } = options;

  const response = await fetch(url, {
    ...restOptions,
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
      "Accept-Language": lang,
      ...extraHeaders,
    },
  });

  if (!response.ok) {
    // 401 → token expired — clear stored auth and notify the app
    if (response.status === 401 && !skipAuthExpired) {
      const hadToken = localStorage.getItem("auth_token");
      if (hadToken) {
        const { clearAuth } = await import("./auth");
        clearAuth();
        window.dispatchEvent(new CustomEvent("auth:expired"));
      }
    }

    // Try to parse a JSON error body (e.g. 422 validation responses)
    let apiJson = null;
    let apiMessage = "";
    try {
      apiJson = await response.json();
      apiMessage = apiJson.message || apiJson.error || "";
    } catch {
      apiMessage = await response.text().catch(() => "");
    }
    const err = new Error(
      apiMessage || `API error ${response.status} ${response.statusText}`
    );
    err.status  = response.status;
    err.apiBody = apiJson ?? apiMessage;  // full JSON object so callers can read .message
    throw err;
  }

  return response.json();
}

/**
 * Build a query string from a plain object, skipping null/undefined values.
 *
 * buildQuery({ page: 1, category_slug: "goodyear", featured: null })
 * → "?page=1&category_slug=goodyear"
 *
 * @param {Record<string, any>} params
 * @returns {string}
 */
export function buildQuery(params = {}) {
  const entries = Object.entries(params).filter(
    ([, v]) => v !== null && v !== undefined && v !== ""
  );
  if (!entries.length) return "";
  return "?" + new URLSearchParams(entries).toString();
}

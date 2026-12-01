/**
 * reviews.js — Product reviews API calls.
 *
 * GET  /catalog/products/{id}/reviews   → fetch reviews for a product
 * POST /catalog/products/{id}/reviews   → submit a review (auth required)
 *
 * POST body (multipart/form-data):
 *   images[]      File[]   optional
 *   comment       string   required
 *   title         string   required
 *   rating        1-5      required
 *   order_item_id number   required
 */

import { API_BASE_URL, apiFetch, buildQuery } from "./api";
import { getStoredToken } from "./auth";

function authHeaders(extra = {}) {
  const token = getStoredToken();
  return token ? { Authorization: `Bearer ${token}`, ...extra } : extra;
}

/**
 * Fetch paginated reviews for a product.
 * @param {number|string} productId
 * @param {{ page?: number, per_page?: number }} params
 */
export async function fetchProductReviews(productId, { page = 1, per_page = 20 } = {}) {
  const url = `${API_BASE_URL}/catalog/products/${productId}/reviews?page=${page}&per_page=${per_page}`;
  const res = await fetch(url, {
    headers: {
      Accept: "application/json",
      ...authHeaders(),
    },
  });
  if (!res.ok) return { items: [], meta: {} };
  const json = await res.json();
  // Normalise each review: API returns customer_name (not user object)
  const data = json?.data ?? {};
  if (Array.isArray(data.items)) {
    data.items = data.items.map((r) => ({
      ...r,
      _displayName: r.customer_name ?? r.user?.first_name
        ? (r.customer_name ?? `${r.user.first_name} ${r.user.last_name ?? ""}`.trim())
        : "Anonymous",
    }));
  }
  return data;
}

/**
 * Fetch homepage/user reviews.
 * GET /user/reviews
 */
export async function fetchUserReviews({ page = 1, per_page = 20 } = {}) {
  const token = getStoredToken();
  const json = await apiFetch(`/user/reviews${buildQuery({ page, per_page })}`, {
    ...(token ? { headers: { Authorization: `Bearer ${token}` } } : {}),
    skipAuthExpired: true,
  });
  const data = json?.data ?? { items: [], meta: {} };
  // Normalise: support both customer_name and user object
  if (Array.isArray(data.items)) {
    data.items = data.items.map((r) => ({
      ...r,
      _displayName: r.customer_name
        ?? (r.user?.first_name ? `${r.user.first_name} ${r.user.last_name ?? ""}`.trim() : null)
        ?? "Anonymous",
    }));
  }
  return data;
}

/**
 * Fetch a combined list of reviews from multiple products for the homepage.
 * Tries each productId in order and collects up to `limit` approved reviews total.
 * Falls back to /user/reviews if productIds is empty.
 *
 * @param {number[]} productIds   array of product IDs to pull reviews from
 * @param {number}   limit        max total reviews to return (default 6)
 */
export async function fetchHomepageReviews(productIds = [], limit = 6) {
  if (!productIds.length) {
    // Fallback to user reviews endpoint
    const data = await fetchUserReviews({ per_page: limit });
    return data.items ?? [];
  }

  const all = [];
  for (const id of productIds) {
    if (all.length >= limit) break;
    try {
      const data = await fetchProductReviews(id, { per_page: limit });
      const items = (data.items ?? []).filter(r => r.status === "approved" || !r.status);
      all.push(...items);
    } catch { /* skip */ }
  }
  return all.slice(0, limit);
}

/**
 * Submit a review for a product.
 * Uses multipart/form-data because images[] are files.
 *
 * @param {number|string} productId
 * @param {{
 *   title        : string,
 *   comment      : string,
 *   rating       : number,   1–5
 *   order_item_id: number,
 *   images?      : File[],
 * }} payload
 */
export async function submitReview(productId, payload) {
  const formData = new FormData();
  formData.append("title",         payload.title);
  formData.append("comment",       payload.comment);
  formData.append("rating",        String(payload.rating));
  formData.append("order_item_id", String(payload.order_item_id));

  if (payload.images?.length) {
    payload.images.forEach((file) => formData.append("images[]", file));
  }

  const res = await fetch(
    `${API_BASE_URL}/catalog/products/${productId}/reviews`,
    {
      method : "POST",
      headers: authHeaders(),   // NO Content-Type — browser sets multipart boundary
      body   : formData,
    }
  );

  const json = await res.json();
  if (!res.ok) {
    const err = new Error(json?.message || `Error ${res.status}`);
    err.apiBody = json;
    throw err;
  }
  return json;
}

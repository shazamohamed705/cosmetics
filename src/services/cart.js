

import { apiFetch } from "./api";
import { getDeviceId } from "./wishlist";
import { getStoredToken } from "./auth";

const GUEST_TOKEN_KEY = "guest_cart_token";

/* ── Guest token helpers ──────────────────────────────────────────────── */

export function getGuestCartToken() {
  return localStorage.getItem(GUEST_TOKEN_KEY) ?? null;
}

/** Save the server-issued guest token so all future calls reuse it. */
export function saveGuestCartToken(token) {
  if (token) localStorage.setItem(GUEST_TOKEN_KEY, token);
}

/* ── Auth helpers ─────────────────────────────────────────────────────── */

function isLoggedIn() {
  return Boolean(getStoredToken());
}

function authHeaders() {
  const token = getStoredToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
}


function cartFields() {
  const fields = { mac_address: getDeviceId() };
  if (!isLoggedIn()) {
    const token = getGuestCartToken();
    if (token) fields.guest_cart_token = token;
  }
  return fields;
}

/* ── Variant resolver ────────────────────────────────────────────────── */

/**

 *
 * @param {number|string} productId
 * @returns {Promise<number|null>}
 */
export async function resolveDefaultVariantId(productId) {
  try {
    const json = await apiFetch(`/catalog/products/${productId}`);
    const variants = json?.data?.variants ?? [];
    const def = variants.find((v) => v.is_default) ?? variants[0];
    return def?.id ?? null;
  } catch {
    return null;
  }
}

/* ── API calls ───────────────────────────────────────────────────────── */


export async function apiAddCartItem({ variant_id, product_id, quantity = 1 }) {
  // If variant_id is missing, resolve it from the product detail endpoint
  let vid = variant_id ?? null;
  if (!vid && product_id) {
    vid = await resolveDefaultVariantId(product_id);
  }
  if (!vid) throw new Error("Could not resolve a variant_id for this product.");

  const body = { variant_id: vid, quantity, ...cartFields() };

  const json = await apiFetch("/cart/items", {
    method : "POST",
    headers: authHeaders(),
    body   : JSON.stringify(body),
  });

  // Persist the server-issued guest token (guests only; logged-in users won't get one)
  if (!isLoggedIn()) saveGuestCartToken(json?.data?.guest_cart_token);
  return json;
}


export async function apiFetchCart() {
  let path = "/cart/items";

  if (!isLoggedIn()) {
    const params = new URLSearchParams({ mac_address: getDeviceId() });
    const token  = getGuestCartToken();
    if (token) params.set("guest_cart_token", token);
    path = `/cart/items?${params.toString()}`;
  } else {
    // Logged-in: mac_address still required as query param
    path = `/cart/items?mac_address=${getDeviceId()}`;
  }

  return apiFetch(path, { headers: authHeaders() });
}

/**
 * Update quantity of a cart item.
 * @param {number|string} itemId
 * @param {number}        quantity
 */
export async function apiUpdateCartItem(itemId, quantity) {
  return apiFetch(`/cart/items/${itemId}`, {
    method : "PATCH",
    headers: authHeaders(),
    body   : JSON.stringify({ quantity, ...cartFields() }),
  });
}

/**
 * Remove a single item from the cart.
 * @param {number|string} itemId
 */
export async function apiRemoveCartItem(itemId) {
  return apiFetch(`/cart/items/${itemId}`, {
    method : "DELETE",
    headers: authHeaders(),
    body   : JSON.stringify(cartFields()),
  });
}

/**
 * Clear the entire cart.
 */
export async function apiClearCart() {
  return apiFetch("/cart", {
    method : "DELETE",
    headers: authHeaders(),
    body   : JSON.stringify(cartFields()),
  });
}

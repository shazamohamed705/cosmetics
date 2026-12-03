
import { apiFetch } from "./api";
import { getDeviceId } from "./wishlist";
import { getStoredToken } from "./auth";

const GUEST_TOKEN_KEY = "guest_cart_token";

/* ── Guest token helpers ──────────────────────────────────────────────── */

export function getGuestCartToken() {
  return localStorage.getItem(GUEST_TOKEN_KEY) ?? null;
}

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
    // Only send guest_cart_token if it's different from mac_address
    // (server uses mac_address as the guest identifier, token is returned but not needed for GET)
    if (token && token !== getDeviceId()) fields.guest_cart_token = token;
  }
  return fields;
}

/* ── Variant resolver ─────────────────────────────────────────────────── */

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

/* ── API calls ────────────────────────────────────────────────────────── */

export async function apiAddCartItem({ variant_id, product_id, quantity = 1 }) {
  let vid = variant_id ?? null;
  if (!vid && product_id) {
    vid = await resolveDefaultVariantId(product_id);
  }
  if (!vid) throw new Error("Could not resolve a variant_id for this product.");

  const body = { variant_id: vid, quantity, mac_address: getDeviceId() };

  const json = await apiFetch("/cart/items", {
    method : "POST",
    headers: authHeaders(),
    body   : JSON.stringify(body),
  });

  return json;
}

/**
 * Fetch the cart.
 * GET /cart — server identifies guest by mac_address.
 */
export async function apiFetchCart() {
  const path = `/cart?mac_address=${getDeviceId()}`;
  return apiFetch(path, { headers: authHeaders() });
}

export async function apiUpdateCartItem(itemId, quantity) {
  return apiFetch(`/cart/items/${itemId}`, {
    method : "PATCH",
    headers: authHeaders(),
    body   : JSON.stringify({ quantity, mac_address: getDeviceId() }),
  });
}

export async function apiRemoveCartItem(itemId) {
  return apiFetch(`/cart/items/${itemId}`, {
    method : "DELETE",
    headers: authHeaders(),
    body   : JSON.stringify({ mac_address: getDeviceId() }),
  });
}

export async function apiClearCart() {
  return apiFetch("/cart", {
    method : "DELETE",
    headers: authHeaders(),
    body   : JSON.stringify({ mac_address: getDeviceId() }),
  });
}

/**
 * wishlist.js — Wishlist API calls.
 *
 * POST /wishlist/{productId}/toggle  → toggle product in wishlist
 * GET  /wishlist                     → fetch all wishlisted products
 */

import { apiFetch } from "./api";
import { getStoredToken } from "./auth";

const DEVICE_KEY = "device_mac";

/**
 * Get or generate a stable device identifier stored in localStorage.
 */
export function getDeviceId() {
  let id = localStorage.getItem(DEVICE_KEY);
  if (!id) {
    id = "xx:xx:xx:xx:xx:xx".replace(/x/g, () =>
      Math.floor(Math.random() * 16).toString(16)
    );
    localStorage.setItem(DEVICE_KEY, id);
  }
  return id;
}

function authHeaders() {
  const token = getStoredToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
}

/**
 * Toggle wishlist status for a product.
 * Sends mac_address in body always; adds Bearer token if logged in.
 */
export async function toggleWishlist(productId) {
  const json = await apiFetch(`/wishlist/${productId}/toggle`, {
    method : "POST",
    headers: authHeaders(),
    body   : JSON.stringify({ mac_address: getDeviceId() }),
  });
  return json?.data ?? json;
}

/**
 * Fetch all wishlisted products.
 */
export async function fetchWishlist() {
  const mac_address = getDeviceId();
  const json = await apiFetch(`/wishlist?mac_address=${mac_address}`, {
    headers: authHeaders(),
  });
  return json?.data ?? json;
}

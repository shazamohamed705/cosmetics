/**
 * addresses.js — Address book API calls.
 *
 * GET    /user/addresses          → list addresses
 * POST   /user/addresses          → create address
 * PUT    /user/addresses/{id}     → update address
 * DELETE /user/addresses/{id}     → delete address
 * PATCH  /user/addresses/{id}/default → set as default
 */

import { apiFetch } from "./api";
import { getStoredToken } from "./auth";

function authHeaders() {
  const token = getStoredToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export async function fetchAddresses() {
  const json = await apiFetch("/user/addresses", { headers: authHeaders() });
  // Response: { status, data: [...] }  or  { status, data: { addresses: [...] } }
  const raw = json?.data ?? json;
  return Array.isArray(raw) ? raw : raw?.addresses ?? [];
}

export async function createAddress(payload) {
  const json = await apiFetch("/user/addresses", {
    method : "POST",
    headers: authHeaders(),
    body   : JSON.stringify(payload),
  });
  return json?.data ?? json;
}

export async function updateAddress(id, payload) {
  const json = await apiFetch(`/user/addresses/${id}`, {
    method : "PUT",
    headers: authHeaders(),
    body   : JSON.stringify(payload),
  });
  return json?.data ?? json;
}

export async function deleteAddress(id) {
  return apiFetch(`/user/addresses/${id}`, {
    method : "DELETE",
    headers: authHeaders(),
  });
}

export async function setDefaultAddress(id) {
  return apiFetch(`/user/addresses/${id}/default`, {
    method : "PATCH",
    headers: authHeaders(),
  });
}

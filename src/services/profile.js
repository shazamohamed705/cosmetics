/**
 * profile.js — User profile API calls.
 *
 * GET   /profile        → fetch profile
 * PUT   /profile        → update profile
 */

import { apiFetch } from "./api";
import { getStoredToken } from "./auth";
import { saveAuth } from "./auth";

function authHeaders() {
  const token = getStoredToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export async function fetchProfile() {
  const json = await apiFetch("/profile", { headers: authHeaders() });
  return json?.data ?? json;
}

export async function updateProfile(payload) {
  const json = await apiFetch("/user/profile", {
    method: "PUT",
    headers: authHeaders(),
    body: JSON.stringify(payload),
  });
  const user = json?.data ?? json;
  // keep localStorage in sync
  if (user) {
    const token = getStoredToken();
    saveAuth(user, token);
  }
  return user;
}

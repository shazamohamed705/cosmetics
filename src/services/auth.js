/**
 * auth.js — Authentication API calls.
 *
 * POST /auth/google
 * Body: { provider, token, provider_id, email, first_name, last_name, guest_cart_token }
 * Returns: { status, data: { user, token } }
 */

import { apiFetch } from "./api";

const TOKEN_KEY = "auth_token";
const USER_KEY  = "auth_user";

/* ── Persist / read token ──────────────────────────────────────────────── */
export function saveAuth(user, token) {
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(USER_KEY, JSON.stringify(user));
}

export function getStoredToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function getStoredUser() {
  try {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function clearAuth() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
}

/* ── Email / password login ────────────────────────────────────────────── */
/**
 * @param {{ email: string, password: string, guest_cart_token?: string }} payload
 */
export async function loginWithEmail(payload) {
  const json = await apiFetch("/auth/login", {
    method: "POST",
    body: JSON.stringify({
      email            : payload.email,
      password         : payload.password,
      guest_cart_token : payload.guest_cart_token ?? null,
    }),
  });

  const { user, token } = json.data;
  saveAuth(user, token);
  return { user, token };
}

/* ── Email / password register ─────────────────────────────────────────── */
/**
 * @param {{ first_name: string, last_name: string, email: string, password: string, password_confirmation: string, guest_cart_token?: string }} payload
 */
export async function registerWithEmail(payload) {
  const json = await apiFetch("/auth/register", {
    method: "POST",
    body: JSON.stringify({
      first_name            : payload.first_name,
      last_name             : payload.last_name,
      email                 : payload.email,
      password              : payload.password,
      password_confirmation : payload.password_confirmation,
      guest_cart_token      : payload.guest_cart_token ?? null,
    }),
  });

  const { user, token } = json.data;
  saveAuth(user, token);
  return { user, token };
}

/* ── Google social login ───────────────────────────────────────────────── */
/**
 * @param {{
 *   token       : string,   // Google ID token (credential from useGoogleLogin)
 *   provider_id : string,   // Google sub
 *   email       : string,
 *   first_name  : string,
 *   last_name   : string,
 *   guest_cart_token?: string,
 * }} payload
 */
export async function loginWithGoogle(payload) {
  const json = await apiFetch("/auth/google", {
    method: "POST",
    body: JSON.stringify({
      provider          : "google",
      token             : payload.token,
      provider_id       : payload.provider_id,
      email             : payload.email,
      first_name        : payload.first_name,
      last_name         : payload.last_name,
      guest_cart_token  : payload.guest_cart_token ?? null,
    }),
  });

  // { status, data: { user, token } }
  const { user, token } = json.data;
  saveAuth(user, token);
  return { user, token };
}

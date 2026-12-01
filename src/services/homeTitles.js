/**
 * homeTitles.js — Fetches the before/after home title images.
 *
 * Endpoint: GET /cms/home-titles
 * Response: { status, data: [{ id, image, title }] }
 */

import { apiFetch } from "./api";

export async function getHomeTitles() {
  const json = await apiFetch("/cms/home-titles");
  return Array.isArray(json.data) ? json.data : [];
}

/**
 * brands.js — All brand/partner-related API calls.
 *
 * Endpoint: GET /company/partners
 *
 * Response shape:
 * {
 *   status: true,
 *   message: "...",
 *   data: [
 *     { id, slug, name, description, image, logo, parent_id, is_active, ... },
 *     ...
 *   ]
 * }
 */

import { apiFetch } from "./api";

/**
 * Fetch all brands/partners from the API.
 *
 * @returns {Promise<object[]>}
 */
export async function getBrands() {
  const json = await apiFetch("/company/partners");

  // data is a direct array in this endpoint
  return Array.isArray(json.data) ? json.data : [];
}

/**
 * Fetch only active brands.
 *
 * @returns {Promise<object[]>}
 */
export async function getActiveBrands() {
  const brands = await getBrands();
  return brands.filter((b) => b.is_active);
}

/**
 * Fetch a single brand/partner by id OR slug.
 * - If the value is numeric → GET /company/partners/:id
 * - If the value is a slug string → GET /company/partners, then find by slug
 *
 * @param {string|number} idOrSlug
 * @returns {Promise<object|null>}
 */
export async function getBrandById(idOrSlug) {
  if (idOrSlug == null || idOrSlug === "") return null;

  // Numeric id — direct endpoint
  if (/^\d+$/.test(String(idOrSlug))) {
    const json = await apiFetch(`/company/partners/${idOrSlug}`);
    return json?.data ?? null;
  }

  // Slug — fetch all partners and find by slug, then fetch by id for full data
  const all = await getBrands();
  const match = all.find((b) => b.slug === idOrSlug);
  if (!match) return null;

  const json = await apiFetch(`/company/partners/${match.id}`);
  return json?.data ?? null;
}

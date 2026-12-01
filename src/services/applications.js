/**
 * applications.js — Skin type applications API calls.
 *
 * GET /applications          → list of skin type applications
 * GET /applications/:id      → application detail + its products
 */

import { apiFetch } from "./api";
import { adaptProduct } from "./products";

/**
 * Fetch all skin type applications.
 * @returns {Promise<Array>}
 */
export async function getApplications() {
  const json = await apiFetch("/applications");
  return json?.data ?? [];
}

/**
 * Fetch a single application with its products.
 * @param {number|string} id
 * @returns {Promise<{ application: object, products: object[] }>}
 */
export async function getApplicationProducts(id) {
  const json = await apiFetch(`/applications/${id}`);
  const data = json?.data ?? {};
  const raw  = data.products?.items ?? [];
  return {
    application: data.application ?? {},
    products   : raw.map(adaptProduct),
  };
}

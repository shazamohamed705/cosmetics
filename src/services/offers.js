/**
 * offers.js — API service for fetching promotional offer banners.
 *
 * The offers endpoint returns items with:
 *   - offer_discount_limit  : "20.00"  (minimum discount percentage)
 *   - offer_button_text     : "Up to 20% Off"
 *   - offer_products_path   : "/products?max_discount=20.00"
 *   - image                 : banner background image URL
 *   - heading_title         : main headline
 *   - description           : sub-headline / description text
 */

import { apiFetch } from "./api";

/**
 * Fetch all active promotional offer banners.
 *
 * @returns {Promise<object[]>} array of offer objects
 */
export async function getOffers() {
  const json = await apiFetch("/offers");
  // API returns { status, message, data: [...] }
  const raw = json?.data;
  return Array.isArray(raw) ? raw : [];
}

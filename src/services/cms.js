/**
 * cms.js — CMS API calls.
 */

import { apiFetch } from "./api";

/** In-memory cache for the fixed pages list (fetched once per session). */
let _fixedPagesCache = null;

/**
 * Fetch all fixed CMS sections.
 * GET /cms/fixed-sections
 * @returns {Promise<object[]>}
 */
export async function getFixedSections() {
  const json = await apiFetch("/cms/fixed-sections");
  return Array.isArray(json.data) ? json.data : [];
}

/**
 * Fetch a single CMS section by slug.
 * @param {string} slug  e.g. "about-us"
 * @returns {Promise<object|null>}
 */
export async function getFixedSection(slug) {
  const sections = await getFixedSections();
  return sections.find((s) => s.slug === slug) ?? null;
}

/**
 * Fetch all fixed pages.
 * GET /cms/fixed-pages  → { status, data: [...] }
 * Cached in-memory so multiple PolicyPage mounts only make one request.
 * @returns {Promise<object[]>}
 */
export async function getFixedPages() {
  if (_fixedPagesCache) return _fixedPagesCache;
  const json = await apiFetch("/cms/fixed-pages");
  _fixedPagesCache = Array.isArray(json.data) ? json.data : [];
  return _fixedPagesCache;
}

/**
 * Fetch a single fixed page by slug.
 * Fetches all pages once and filters client-side (API has no per-slug endpoint).
 * @param {string} slug  e.g. "returns-refunds-policy"
 * @returns {Promise<object|null>}
 */
export async function getFixedPage(slug) {
  try {
    const pages = await getFixedPages();
    return pages.find((p) => p.slug === slug) ?? null;
  } catch (_) {
    return null;
  }
}

/**
 * Submit a contact-us form.
 * POST /communication/contact-us
 */
export async function submitContactForm(payload) {
  return apiFetch("/communication/contact-us", {
    method : "POST",
    body   : JSON.stringify(payload),
  });
}

/**
 * Fetch site settings (name, logo, favicon, currency …).
 * GET /cms/settings
 */
export async function getSiteSettings() {
  const json = await apiFetch("/cms/settings");
  return json.data ?? {};
}

/**
 * Fetch about-us page data (images, why_store …).
 * GET /about
 */
export async function getAboutData() {
  const json = await apiFetch("/about");
  return json.data ?? {};
}

/**
 * sliders.js — Slider / hero banner API calls.
 *
 * Endpoint: GET /cms/sliders
 *
 * Response shape:
 * {
 *   status: true,
 *   data: [
 *     {
 *       id          : number,
 *       image       : string,   — full CDN URL
 *       title       : string,   — headline text
 *       description : string,   — HTML string (may contain <p><span>…</span></p>)
 *     }
 *   ]
 * }
 */

import { apiFetch } from "./api";

/**
 * Fetch all hero slider slides.
 *
 * @returns {Promise<object[]>}  array of slide objects
 *
 * @example
 * const slides = await getSliders();
 * // [{ id:2, image:"https://…", title:"Made to feel like", description:"<p>…</p>" }]
 */
export async function getSliders() {
  const json = await apiFetch("/cms/sliders");
  return Array.isArray(json.data) ? json.data : [];
}

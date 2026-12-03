/**
 * blogs.js — Blog API calls.
 * Endpoint: GET /content/blogs
 */
import { apiFetch, buildQuery } from "./api";

export async function getBlogs(params = {}) {
  const json = await apiFetch(`/content/blogs${buildQuery(params)}`);
  const items = json.data?.items ?? (Array.isArray(json.data) ? json.data : []);
  const meta  = json.data?.meta  ?? {};
  return { items, meta };
}

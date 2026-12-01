/**
 * blogs.js — Blog API calls.
 * Endpoint: GET /content/blogs
 */
import { apiFetch, buildQuery } from "./api";

export async function getBlogs(params = {}) {
  const json = await apiFetch(`/content/blogs${buildQuery(params)}`);
  return {
    items: json.data?.items ?? [],
    meta:  json.data?.meta  ?? {},
  };
}

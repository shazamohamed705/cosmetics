/**
 * useRootCategories.js — Fetches all active categories, cached in memory + sessionStorage.
 *
 * Strategy (same as useSlider):
 *  1. Serve from cache immediately (zero extra render cycles).
 *  2. Always fire a background refresh so data stays fresh without blocking UI.
 *  3. Only show loading=true on a cold start (no cache at all).
 */

import { useEffect, useState } from "react";
import { apiFetch } from "../services/api";
import { useLang }  from "../context/LanguageContext";
import { cacheGet, cacheSet } from "../services/cache";

function buildKey(lang) {
  return "root_categories_" + lang;
}

function fetchCategories() {
  return apiFetch("/catalog/categories").then((json) => {
    const root = Array.isArray(json.data?.categories)
      ? json.data.categories
      : Array.isArray(json.data?.items)
        ? json.data.items
        : Array.isArray(json.data)
          ? json.data
          : [];

    // Return children (sub-categories) if the root has one entry with children,
    // otherwise return root-level entries — both filtered to is_active only.
    const isWrapped = root.length === 1 && Array.isArray(root[0]?.children) && root[0].children.length > 0;
    const items = isWrapped ? root[0].children : root;
    return items.filter((c) => c.is_active);
  });
}

export function useRootCategories() {
  const { lang } = useLang();
  const key = buildKey(lang);

  // Initialise synchronously from cache — zero render cycles wasted
  const cached = cacheGet(key);
  const [categories, setCategories] = useState(cached && cached.length > 0 ? cached : []);
  const [loading,    setLoading]    = useState(!cached || cached.length === 0);
  const [error,      setError]      = useState(null);

  useEffect(() => {
    const hit = cacheGet(key);

    if (hit && hit.length > 0) {
      // Serve cache instantly, then refresh in background
      setCategories(hit);
      setLoading(false);
      setError(null);

      fetchCategories()
        .then((fresh) => {
          if (!fresh || fresh.length === 0) return;
          cacheSet(key, fresh);
          // Only update state if data actually changed
          const cachedSig = hit.map((c) => c.id).join(",");
          const freshSig  = fresh.map((c) => c.id).join(",");
          if (freshSig !== cachedSig) setCategories(fresh);
        })
        .catch(() => {}); // silent — user already has cached data
      return;
    }

    // Cold start — no cache yet
    setLoading(true);
    setError(null);

    fetchCategories()
      .then((items) => {
        if (items.length > 0) cacheSet(key, items);
        setCategories(items);
      })
      .catch((err) => setError(err))
      .finally(() => setLoading(false));
  }, [lang]); // eslint-disable-line react-hooks/exhaustive-deps

  return { categories, loading, error };
}

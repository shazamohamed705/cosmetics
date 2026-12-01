/**
 * useCategories.js — React hook for fetching the category tree.
 *
 * Uses in-memory + sessionStorage cache so categories load instantly
 * on every navigation without a reload.
 *
 * Usage examples:
 *
 *   // All root categories (Kids, Men, Women, …)
 *   const { categories, loading, error } = useCategories();
 *
 *   // Active root categories only
 *   const { categories } = useCategories({ activeOnly: true });
 *
 *   // Children of a specific root (e.g. sub-categories of "kids")
 *   const { categories } = useCategories({ parentSlug: "kids" });
 */

import { useEffect, useState } from "react";
import {
  getCategories,
  getActiveCategories,
  getCategoryChildren,
} from "../services/categories";
import { cacheGet, cacheSet } from "../services/cache";

function buildKey(activeOnly, parentSlug) {
  return `categories_${activeOnly ? "active" : "all"}_${parentSlug || "root"}`;
}

/**
 * @param {{
 *   activeOnly?  : boolean,   — return only is_active categories (default false)
 *   parentSlug?  : string,    — return children of this root slug
 * }} [options]
 *
 * @returns {{
 *   categories : object[],
 *   loading    : boolean,
 *   error      : Error | null,
 * }}
 */
export function useCategories({ activeOnly = false, parentSlug = "" } = {}) {
  const key = buildKey(activeOnly, parentSlug);
  const cached = cacheGet(key);

  const [categories, setCategories] = useState(cached ?? []);
  const [loading,    setLoading]    = useState(!cached || cached.length === 0);
  const [error,      setError]      = useState(null);

  useEffect(() => {
    const hit = cacheGet(key);

    let fetcher;
    if (parentSlug) {
      fetcher = getCategoryChildren(parentSlug);
    } else if (activeOnly) {
      fetcher = getActiveCategories();
    } else {
      fetcher = getCategories();
    }

    if (hit && hit.length > 0) {
      // Serve cache instantly, refresh silently in background
      setCategories(hit);
      setLoading(false);
      setError(null);

      fetcher
        .then((fresh) => {
          if (!fresh || fresh.length === 0) return;
          cacheSet(key, fresh);
          const cachedSig = hit.map((c) => c.id).join(",");
          const freshSig  = fresh.map((c) => c.id).join(",");
          if (freshSig !== cachedSig) setCategories(fresh);
        })
        .catch(() => {});
      return;
    }

    // Cold start
    setLoading(true);
    setError(null);

    fetcher
      .then((items) => {
        if (items && items.length > 0) cacheSet(key, items);
        setCategories(items ?? []);
      })
      .catch(setError)
      .finally(() => setLoading(false));
  }, [activeOnly, parentSlug]); // eslint-disable-line react-hooks/exhaustive-deps

  return { categories, loading, error };
}

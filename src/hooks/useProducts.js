/**
 * useProducts.js — React hook for fetching a paginated/filtered product list.
 *
 * Strategy:
 *  1. Serve from in-memory / sessionStorage cache immediately — zero loading flash.
 *  2. Always fire a background refresh so products stay current without blocking UI.
 *  3. Only show loading=true on a cold start (no cache at all).
 */

import { useCallback, useEffect, useRef, useState } from "react";
import { getAdaptedProducts } from "../services/products";
import { useLang } from "../context/LanguageContext";
import { cacheGet, cacheSet } from "../services/cache";

function buildKey(params, lang) {
  return "products_cache_v3_" + lang + "_" + JSON.stringify(params);
}

export function useProducts(params = {}, { enabled = true } = {}) {
  const { lang } = useLang();
  const paramsKey = JSON.stringify(params);
  const storKey   = buildKey(params, lang);

  // Initialise synchronously from cache — no extra render cycle
  const cached = cacheGet(storKey);

  // If not yet enabled but will be (e.g. lazy category rows), start as loading
  // so the row doesn't flash as "empty" before the fetch fires.

  const [products, setProducts] = useState(cached?.items ?? []);
  const [meta,     setMeta]     = useState(cached?.meta  ?? null);
  // Start as loading=true unless we already have cached data
  const [loading,  setLoading]  = useState(!cached || cached.items?.length === 0);
  const [error,    setError]    = useState(null);
  const [tick,     setTick]     = useState(0);
  const reload   = useCallback(() => setTick((t) => t + 1), []);
  const abortRef = useRef(null);

  useEffect(() => {
    if (!enabled) {
      // Don't touch loading here — keep it true so the row shows skeleton
      return;
    }

    abortRef.current?.abort();
    abortRef.current = new AbortController();

    const hit = cacheGet(storKey);

    if (hit && tick === 0) {
      // Serve cache immediately
      setProducts(hit.items);
      setMeta(hit.meta);
      setLoading(false);
      setError(null);

      // Background refresh — update UI silently if anything changed
      getAdaptedProducts(JSON.parse(paramsKey))
        .then(({ items, meta: m }) => {
          cacheSet(storKey, { items, meta: m });
          // Compare by IDs to avoid unnecessary re-renders
          const cachedSig = hit.items.map((p) => p.id).join(",");
          const freshSig  = items.map((p) => p.id).join(",");
          if (freshSig !== cachedSig) {
            setProducts(items);
            setMeta(m);
          }
        })
        .catch(() => {}); // silent — user already has cached data
      return;
    }

    // Cold start or forced reload (tick > 0)
    setLoading(true);
    setProducts([]);
    setMeta(null);
    setError(null);

    getAdaptedProducts(JSON.parse(paramsKey))
      .then(({ items, meta: m }) => {
        setProducts(items);
        setMeta(m);
        cacheSet(storKey, { items, meta: m });
      })
      .catch((err) => {
        if (err.name !== "AbortError") setError(err);
      })
      .finally(() => setLoading(false));

    return () => abortRef.current?.abort();
  }, [paramsKey, lang, tick, enabled]); // eslint-disable-line react-hooks/exhaustive-deps

  return { products, meta, loading, error, reload };
}

/**
 * useBrands.js — React hook for fetching brands/partners with in-memory cache.
 * Uses cache-first + background refresh strategy.
 */

import { useEffect, useState } from "react";
import { getBrands, getActiveBrands, getBrandById } from "../services/brands";
import { useLang } from "../context/LanguageContext";
import { cacheGet, cacheSet } from "../services/cache";

export function useBrands({ activeOnly = false } = {}) {
  const { lang } = useLang();
  const key = `brands_cache_${lang}_${activeOnly ? "active" : "all"}`;

  const cached = cacheGet(key);
  const [brands,  setBrands]  = useState(cached ?? []);
  const [loading, setLoading] = useState(!cached || cached.length === 0);
  const [error,   setError]   = useState(null);

  useEffect(() => {
    const hit = cacheGet(key);
    const fetcher = () => activeOnly ? getActiveBrands() : getBrands();

    if (hit && hit.length > 0) {
      setBrands(hit);
      setLoading(false);
      setError(null);

      // Background refresh
      fetcher()
        .then((data) => {
          if (!data || data.length === 0) return;
          cacheSet(key, data);
          const cachedSig = hit.map((b) => b.id).join(",");
          const freshSig  = data.map((b) => b.id).join(",");
          if (freshSig !== cachedSig) setBrands(data);
        })
        .catch(() => {});
      return;
    }

    setLoading(true);
    setError(null);

    fetcher()
      .then((data) => { setBrands(data); if (data?.length) cacheSet(key, data); })
      .catch(setError)
      .finally(() => setLoading(false));
  }, [lang, activeOnly]); // eslint-disable-line react-hooks/exhaustive-deps

  return { brands, loading, error };
}

export function useBrand(id) {
  const { lang } = useLang();
  const key = `brand_${lang}_${id}`;

  const cached = cacheGet(key);
  const [brand,   setBrand]   = useState(cached ?? null);
  const [loading, setLoading] = useState(Boolean(id) && !cached);
  const [error,   setError]   = useState(null);

  useEffect(() => {
    if (id == null || id === "") {
      setBrand(null);
      setLoading(false);
      setError(null);
      return;
    }

    const hit = cacheGet(key);
    if (hit) { setBrand(hit); setLoading(false); return; }

    let cancelled = false;
    setLoading(true);
    setError(null);

    getBrandById(id)
      .then((data) => {
        if (!cancelled) {
          setBrand(data);
          if (data) cacheSet(key, data);
        }
      })
      .catch((err) => { if (!cancelled) setError(err); })
      .finally(()  => { if (!cancelled) setLoading(false); });

    return () => { cancelled = true; };
  }, [id, lang]); // eslint-disable-line react-hooks/exhaustive-deps

  return { brand, loading, error };
}

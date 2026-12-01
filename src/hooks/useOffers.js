/**
 * useOffers.js — Fetches active offers with in-memory + sessionStorage cache.
 * Uses cache-first + background refresh strategy.
 */

import { useEffect, useState } from "react";
import { useLang } from "../context/LanguageContext";
import { apiFetch } from "../services/api";
import { cacheGet, cacheSet } from "../services/cache";

function buildKey(lang) { return "offers_cache_v2_" + lang; }

function fetchOffer() {
  return apiFetch("/offers").then((res) => {
    const data  = res?.data ?? [];
    return data.find((o) => o.is_active) ?? data[0] ?? null;
  });
}

export function useOffers() {
  const { lang } = useLang();
  const key = buildKey(lang);

  const cached = cacheGet(key);
  const [offer,   setOffer]   = useState(cached ?? null);
  const [loading, setLoading] = useState(!cached);
  const [error,   setError]   = useState(null);

  useEffect(() => {
    const hit = cacheGet(key);

    if (hit) {
      setOffer(hit);
      setLoading(false);
      setError(null);

      // Background refresh
      fetchOffer()
        .then((fresh) => {
          if (!fresh) return;
          cacheSet(key, fresh);
          if (fresh.id !== hit.id || fresh.updated_at !== hit.updated_at) {
            setOffer(fresh);
          }
        })
        .catch(() => {});
      return;
    }

    setLoading(true);
    fetchOffer()
      .then((found) => {
        setOffer(found);
        if (found) cacheSet(key, found);
      })
      .catch((err) => { if (!cacheGet(key)) setError(err); })
      .finally(() => setLoading(false));
  }, [lang]); // eslint-disable-line react-hooks/exhaustive-deps

  return { offer, loading, error };
}

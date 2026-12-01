/**
 * useAbout.js — Fetches /about data with in-memory + sessionStorage cache.
 */
import { useEffect, useState } from "react";
import { apiFetch } from "../services/api";
import { useLang }  from "../context/LanguageContext";
import { cacheGet, cacheSet } from "../services/cache";

function buildKey(lang) { return "about_cache_" + lang; }

export function useAbout() {
  const { lang } = useLang();
  const key = buildKey(lang);

  const cached = cacheGet(key);
  const [data,    setData]    = useState(cached ?? null);
  const [loading, setLoading] = useState(!cached);

  useEffect(() => {
    const hit = cacheGet(key);
    if (hit) { setData(hit); setLoading(false); return; }

    setLoading(true);
    apiFetch("/about")
      .then((json) => {
        const d = json.data ?? {};
        setData(d);
        cacheSet(key, d);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [lang]); // eslint-disable-line

  return {
    whyStore : data?.why_store?.filter((i) => i.is_active) ?? [],
    images   : data?.images   ?? [],
    loading,
  };
}

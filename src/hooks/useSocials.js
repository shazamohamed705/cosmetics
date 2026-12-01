import { useEffect, useState } from "react";
import { apiFetch } from "../services/api";
import { useLang }  from "../context/LanguageContext";
import { cacheGet, cacheSet, cacheDel } from "../services/cache";

function buildKey(lang) { return "socials_cache_" + lang; }

export function useSocials() {
  const { lang } = useLang();
  const key = buildKey(lang);

  // Ignore empty-array cache hits — treat them as stale
  const rawCached = cacheGet(key);
  const validCached = Array.isArray(rawCached) && rawCached.length > 0 ? rawCached : null;
  if (rawCached !== null && !validCached) cacheDel(key);

  const [socials, setSocials] = useState(validCached ?? []);
  const [loading, setLoading] = useState(!validCached);

  useEffect(() => {
    const hit = cacheGet(key);
    if (Array.isArray(hit) && hit.length > 0) {
      setSocials(hit);
      setLoading(false);
      return;
    }

    setLoading(true);
    apiFetch("/cms/socials")
      .then((json) => {
        const items  = Array.isArray(json.data) ? json.data : [];
        const active = items.filter((s) => s.is_active && s.link);
        setSocials(active);
        if (active.length > 0) cacheSet(key, active);
      })
      .catch(() => setSocials([]))
      .finally(() => setLoading(false));
  }, [lang]); // eslint-disable-line

  return { socials, loading };
}

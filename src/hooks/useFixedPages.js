/**
 * useFixedPages.js — Fetches /cms/fixed-pages, cached in sessionStorage.
 */
import { useEffect, useState } from "react";
import { getFixedPages } from "../services/cms";

const CACHE_KEY = "fixed_pages_cache";

function readCache() {
  try { const r = sessionStorage.getItem(CACHE_KEY); return r ? JSON.parse(r) : null; } catch { return null; }
}
function writeCache(d) {
  try { sessionStorage.setItem(CACHE_KEY, JSON.stringify(d)); } catch {}
}

export function useFixedPages() {
  const cached = readCache();
  const [pages,   setPages]   = useState(cached ?? []);
  const [loading, setLoading] = useState(!cached);

  useEffect(() => {
    getFixedPages()
      .then((data) => { setPages(data); writeCache(data); })
      .catch(() => {})
      .finally(() => setLoading(false));
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return { pages, loading };
}

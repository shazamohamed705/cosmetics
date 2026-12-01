/**
 * useSiteSettings.js — Fetches /cms/settings once and caches in sessionStorage.
 *
 * Returns: { name, logo, favicon, currency_code, currency_symbol, loading }
 */

import { useEffect, useState } from "react";
import { getSiteSettings } from "../services/cms";

const CACHE_KEY = "site_settings_cache";

function readCache() {
  try {
    const raw = sessionStorage.getItem(CACHE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch { return null; }
}

function writeCache(data) {
  try { sessionStorage.setItem(CACHE_KEY, JSON.stringify(data)); } catch {}
}

export function useSiteSettings() {
  const cached = readCache();
  const [settings, setSettings] = useState(cached ?? {});
  const [loading,  setLoading]  = useState(!cached);

  useEffect(() => {
    getSiteSettings()
      .then((data) => { setSettings(data); writeCache(data); })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return { ...settings, loading };
}

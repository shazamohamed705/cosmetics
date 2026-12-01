import { useEffect, useState } from "react";
import { apiFetch } from "../services/api";
import { useLang }  from "../context/LanguageContext";
import { cacheGet, cacheSet, cacheDel } from "../services/cache";

function buildKey(lang) { return "contact_info_cache_" + lang; }

export function useContactInfo() {
  const { lang } = useLang();
  const key = buildKey(lang);

  // Ignore empty-array cache hits — treat them as stale
  const rawCached = cacheGet(key);
  const validCached = Array.isArray(rawCached) && rawCached.length > 0 ? rawCached : null;
  if (rawCached !== null && !validCached) cacheDel(key);

  const [contacts, setContacts] = useState(validCached ?? []);
  const [loading,  setLoading]  = useState(!validCached);

  useEffect(() => {
    const hit = cacheGet(key);
    if (Array.isArray(hit) && hit.length > 0) {
      setContacts(hit);
      setLoading(false);
      return;
    }

    setLoading(true);
    apiFetch("/cms/contacts")
      .then((json) => {
        const items  = Array.isArray(json.data) ? json.data : [];
        const active = items.filter((c) => c.is_active);
        setContacts(active);
        if (active.length > 0) cacheSet(key, active);
      })
      .catch(() => setContacts([]))
      .finally(() => setLoading(false));
  }, [lang]); // eslint-disable-line

  const phone = contacts.find((c) => c.type === "phone");
  const email = contacts.find((c) => c.type === "email");

  return { contacts, phone, email, loading };
}

import { useEffect, useState } from "react";
import { getBlogs } from "../services/blogs";
import { useLang } from "../context/LanguageContext";
import { cacheGet, cacheSet } from "../services/cache";

export function useBlogs(params = {}) {
  const { lang } = useLang();
  const paramsKey = JSON.stringify(params);
  const key = `blogs_cache_${lang}_${paramsKey}`;

  const cached = cacheGet(key);
  // Don't use cache if items array is empty — might be stale
  const validCache = cached?.items?.length > 0 ? cached : null;

  const [blogs,   setBlogs]   = useState(validCache?.items ?? []);
  const [meta,    setMeta]    = useState(validCache?.meta  ?? {});
  const [loading, setLoading] = useState(!validCache);
  const [error,   setError]   = useState(null);

  useEffect(() => {
    const hit = cacheGet(key);
    // Skip cache if empty
    if (hit?.items?.length > 0) {
      setBlogs(hit.items);
      setMeta(hit.meta);
      setLoading(false);
      return;
    }

    setLoading(true);
    getBlogs(JSON.parse(paramsKey))
      .then(({ items, meta: m }) => {
        setBlogs(items);
        setMeta(m);
        if (items.length > 0) cacheSet(key, { items, meta: m });
      })
      .catch(setError)
      .finally(() => setLoading(false));
  }, [lang, paramsKey]); // eslint-disable-line

  return { blogs, meta, loading, error };
}

import { useEffect, useState } from "react";
import { getBlogs } from "../services/blogs";
import { useLang } from "../context/LanguageContext";
import { cacheGet, cacheSet } from "../services/cache";

export function useBlogs(params = {}) {
  const { lang } = useLang();
  const paramsKey = JSON.stringify(params);
  const key = `blogs_cache_${lang}_${paramsKey}`;

  const cached = cacheGet(key);
  const [blogs,   setBlogs]   = useState(cached?.items ?? []);
  const [meta,    setMeta]    = useState(cached?.meta  ?? {});
  const [loading, setLoading] = useState(!cached);
  const [error,   setError]   = useState(null);

  useEffect(() => {
    const hit = cacheGet(key);
    if (hit) { setBlogs(hit.items); setMeta(hit.meta); setLoading(false); return; }

    setLoading(true);
    getBlogs(JSON.parse(paramsKey))
      .then(({ items, meta: m }) => {
        setBlogs(items);
        setMeta(m);
        cacheSet(key, { items, meta: m });
      })
      .catch(setError)
      .finally(() => setLoading(false));
  }, [lang, paramsKey]); // eslint-disable-line

  return { blogs, meta, loading, error };
}

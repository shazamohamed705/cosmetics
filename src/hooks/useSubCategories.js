/**
 * useSubCategories.js — Fetches level-2 categories from /catalog/categories?tree=true
 * Uses tree=true so the response includes the full nested structure.
 * Each level-2 card links to its ROOT parent collection (which shows all products
 * including those nested in level-3 children).
 *
 * Uses in-memory + sessionStorage cache with background refresh.
 */

import { useEffect, useState } from "react";
import { apiFetch } from "../services/api";
import { useLang }  from "../context/LanguageContext";
import { cacheGet, cacheSet } from "../services/cache";

const isDefaultImg = (url) => !url || url.includes("default.png");

function buildKey(lang) { return "sub_categories_" + lang; }

/**
 * Walk the nested tree and extract level-2 nodes.
 * Each item gets a `rootSlug` pointing to its level-1 ancestor
 * so the "Shop Now" link opens the full parent collection.
 */
function extractLevel2(roots) {
  const result = [];
  for (const root of roots) {
    if (!root.children?.length) continue;
    for (const child of root.children) {
      result.push({
        id:        child.id,
        label:     child.name,
        slug:      child.slug,
        image:     isDefaultImg(child.image)       ? null : child.image,
        rootImage: !isDefaultImg(root.image)       ? root.image : null,
        // Link to the root category — it will show all products including level-3
        to:        `/collections/${root.slug}`,
        // Keep sub-slug so Collection page can filter deeper if needed
        subTo:     `/collections/${root.slug}/${child.slug}`,
      });
    }
  }
  return result;
}

function fetchSubCategories() {
  return apiFetch("/catalog/categories?tree=true").then((json) => {
    const roots = Array.isArray(json.data) ? json.data.filter(c => c.is_active) : [];
    return extractLevel2(roots);
  });
}

export function useSubCategories() {
  const { lang } = useLang();
  const key = buildKey(lang);

  const cached = cacheGet(key);
  const [subCategories, setSubCategories] = useState(cached ?? []);
  const [loading,       setLoading]       = useState(!cached || cached.length === 0);
  const [error,         setError]         = useState(null);

  useEffect(() => {
    const hit = cacheGet(key);

    if (hit && hit.length > 0) {
      setSubCategories(hit);
      setLoading(false);
      setError(null);

      // Background refresh
      fetchSubCategories()
        .then((fresh) => {
          if (!fresh || fresh.length === 0) return;
          cacheSet(key, fresh);
          const cachedSig = hit.map((c) => c.id).join(",");
          const freshSig  = fresh.map((c) => c.id).join(",");
          if (freshSig !== cachedSig) setSubCategories(fresh);
        })
        .catch(() => {});
      return;
    }

    setLoading(true);
    setError(null);

    fetchSubCategories()
      .then((items) => {
        setSubCategories(items);
        if (items.length > 0) cacheSet(key, items);
      })
      .catch(setError)
      .finally(() => setLoading(false));
  }, [lang]); // re-fetch when language changes  // eslint-disable-line react-hooks/exhaustive-deps

  return { subCategories, loading, error };
}

/**
 * useHomeTitles — Fetches before/after images from /cms/home-titles.
 *
 * Returns:
 *   {
 *     pairs: [{ id, before, after }],  — matched before/after pairs
 *     loading: boolean,
 *     error: Error | null,
 *   }
 *
 * Pairing logic:
 *   title contains "before" / "قبل"  → before image
 *   title contains "after"  / "بعد"  → after image
 *   Items are paired by their order in the array (index 0↔1, 2↔3, …)
 *   or by proximity if the API mixes them.
 */

import { useEffect, useState } from "react";
import { getHomeTitles } from "../services/homeTitles";
import { cacheGet, cacheSet } from "../services/cache";

function isBeforeTitle(title = "") {
  const t = title.toLowerCase();
  return t.includes("before") || t.includes("befor") || t.includes("قبل");
}

function isAfterTitle(title = "") {
  const t = title.toLowerCase();
  return t.includes("after") || t.includes("بعد");
}

function pairItems(items) {
  const befores = items.filter((i) => isBeforeTitle(i.title));
  const afters  = items.filter((i) => isAfterTitle(i.title));

  // Pair by index: before[0] ↔ after[0], etc.
  const count = Math.min(befores.length, afters.length);
  const pairs = [];
  for (let i = 0; i < count; i++) {
    pairs.push({
      id:     befores[i].id,
      before: befores[i].image,
      after:  afters[i].image,
    });
  }

  // If no clean before/after split, pair sequentially: [0,1], [2,3]…
  if (pairs.length === 0 && items.length >= 2) {
    for (let i = 0; i + 1 < items.length; i += 2) {
      pairs.push({
        id:     items[i].id,
        before: items[i].image,
        after:  items[i + 1].image,
      });
    }
  }

  return pairs;
}

const CACHE_KEY = "home_titles_cache";

export function useHomeTitles() {
  // Check cache first (sessionStorage + in-memory)
  const cached = cacheGet(CACHE_KEY);
  const [pairs,   setPairs]   = useState(cached ? pairItems(cached) : []);
  const [loading, setLoading] = useState(!cached);
  const [error,   setError]   = useState(null);

  useEffect(() => {
    // If we have cache, serve it immediately and background-refresh
    if (cached) {
      // Background refresh — fetch fresh data without blocking UI
      getHomeTitles()
        .then((freshItems) => {
          const freshPairs = pairItems(freshItems);
          cacheSet(CACHE_KEY, freshItems);
          // Only update UI if data actually changed
          const cachedSig = cached.map((i) => i.id).join(",");
          const freshSig  = freshItems.map((i) => i.id).join(",");
          if (freshSig !== cachedSig) setPairs(freshPairs);
        })
        .catch(() => {}) // silent — user already has cached data
        .finally(() => setLoading(false));
      return;
    }

    // Cold start — no cache, fetch from API
    setLoading(true);
    getHomeTitles()
      .then((items) => {
        const pairs = pairItems(items);
        cacheSet(CACHE_KEY, items);
        setPairs(pairs);
      })
      .catch(setError)
      .finally(() => setLoading(false));
  }, [cached]); // re-run only when cache status changes (cold start vs refresh)

  return { pairs, loading, error };
}

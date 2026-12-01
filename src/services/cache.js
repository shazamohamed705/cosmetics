/**
 * cache.js — In-memory + sessionStorage hybrid cache.
 *
 * In-memory:   instant (survives sessionStorage.clear, persists for the tab lifetime)
 * sessionStorage: survives page refresh within the same tab
 *
 * Key design: memory always wins, storage is a cold-start fallback.
 */

/** Bump this whenever the API endpoint changes — clears all stale cache entries. */
const CACHE_VERSION = "v2";

/** On module load, wipe any entries from a previous version. */
(function clearStaleCache() {
  try {
    const prefix = "products_cache_";
    const versionMark = `${prefix}${CACHE_VERSION}_`;
    Object.keys(sessionStorage)
      .filter((k) => k.startsWith(prefix) && !k.startsWith(versionMark))
      .forEach((k) => sessionStorage.removeItem(k));
  } catch {}
})();

/** Module-level in-memory store — never cleared by sessionStorage.clear() */
const memCache = new Map();

/**
 * Read from memory first, then sessionStorage.
 * @param {string} key
 * @returns {any|null}
 */
export function cacheGet(key) {
  if (memCache.has(key)) return memCache.get(key);
  try {
    const raw = sessionStorage.getItem(key);
    if (!raw) return null;
    const val = JSON.parse(raw);
    memCache.set(key, val); // promote to memory
    return val;
  } catch {
    return null;
  }
}

/**
 * Write to both memory and sessionStorage.
 * @param {string} key
 * @param {any} value
 */
export function cacheSet(key, value) {
  memCache.set(key, value);
  try { sessionStorage.setItem(key, JSON.stringify(value)); } catch {}
}

/**
 * Delete from both stores.
 * @param {string} key
 */
export function cacheDel(key) {
  memCache.delete(key);
  try { sessionStorage.removeItem(key); } catch {}
}

/**
 * Clear all entries that match a prefix.
 * @param {string} prefix
 */
export function cacheClearPrefix(prefix) {
  for (const key of [...memCache.keys()]) {
    if (key.startsWith(prefix)) memCache.delete(key);
  }
  try {
    const keys = Object.keys(sessionStorage).filter(k => k.startsWith(prefix));
    keys.forEach(k => sessionStorage.removeItem(k));
  } catch {}
}

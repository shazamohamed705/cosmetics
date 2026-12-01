import { useCallback } from "react";
import { useLang } from "../context/LanguageContext";

/**
 * Returns a helper function `lp(path)` that prepends the current language
 * prefix to any absolute path.
 *
 * Usage:
 *   const lp = useLangPath();
 *   <Link to={lp("/collections/skincare")}>…</Link>
 *   // → "/ar/collections/skincare" or "/en/collections/skincare"
 */
export function useLangPath() {
  const { lang } = useLang();
  return useCallback(
    (path) => {
      if (!path || !path.startsWith("/")) return path;
      return `/${lang}${path}`;
    },
    [lang]
  );
}

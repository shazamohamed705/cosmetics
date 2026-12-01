import { createContext, useContext, useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { cacheClearPrefix } from "../services/cache";

const LanguageContext = createContext(null);

const SUPPORTED = ["ar", "en"];
const DEFAULT_LANG = "ar";

/** Extract language prefix from pathname: "/ar/collections/x" → "ar" */
export function getLangFromPath(pathname) {
  const seg = pathname.split("/")[1];
  return SUPPORTED.includes(seg) ? seg : null;
}

/** Strip language prefix from pathname: "/ar/collections/x" → "/collections/x" */
export function stripLangPrefix(pathname) {
  const seg = pathname.split("/")[1];
  if (SUPPORTED.includes(seg)) {
    return pathname.slice(seg.length + 1) || "/";
  }
  return pathname;
}

/** Add language prefix to pathname: "ar", "/collections/x" → "/ar/collections/x" */
export function addLangPrefix(lang, pathname) {
  const bare = stripLangPrefix(pathname);
  return `/${lang}${bare === "/" ? "" : bare}`;
}

// ─────────────────────────────────────────────────────────────────────────────
// Inner provider — needs router hooks, so must live inside <RouterProvider>
// ─────────────────────────────────────────────────────────────────────────────
export function LanguageProviderInner({ children }) {
  const navigate  = useNavigate();
  const location  = useLocation();

  // Derive language from URL first, then localStorage, then default.
  // URL is the single source of truth; localStorage prevents flicker on
  // the very first render before the redirect effect fires.
  const langFromUrl = getLangFromPath(location.pathname);
  const initialLang = langFromUrl
    ?? (typeof localStorage !== "undefined" && SUPPORTED.includes(localStorage.getItem("site_lang"))
        ? localStorage.getItem("site_lang")
        : DEFAULT_LANG);

  const [lang, setLangState] = useState(initialLang);

  // Keep localStorage in sync
  useEffect(() => {
    localStorage.setItem("site_lang", lang);
  }, [lang]);

  // Update <html lang dir> whenever lang changes
  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir  = lang === "ar" ? "rtl" : "ltr";
  }, [lang]);

  // If the URL has no lang prefix, redirect to the correct prefixed URL
  useEffect(() => {
    if (!getLangFromPath(location.pathname)) {
      const target = addLangPrefix(lang, location.pathname);
      navigate(target + location.search, { replace: true });
    }
  }, [location.pathname, lang, navigate, location.search]);

  // Sync lang state when URL prefix changes (e.g. browser back/forward)
  useEffect(() => {
    const urlLang = getLangFromPath(location.pathname);
    if (urlLang && urlLang !== lang) {
      setLangState(urlLang);
    }
  }, [location.pathname]); // eslint-disable-line react-hooks/exhaustive-deps

  function setLang(newLang) {
    if (!SUPPORTED.includes(newLang) || newLang === lang) return;

    // Write to localStorage immediately
    localStorage.setItem("site_lang", newLang);

    // Clear cached API data for old language
    cacheClearPrefix("");
    sessionStorage.clear();

    // Full page reload on the new lang prefix — ensures all API hooks
    // re-fetch with the correct Accept-Language header from scratch
    const newPath = addLangPrefix(newLang, location.pathname);
    window.location.href = newPath + location.search;
  }

  return (
    <LanguageContext.Provider value={{ lang, setLang }}>
      {children}
    </LanguageContext.Provider>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Outer provider — just a shell; inner does the real work inside the router
// ─────────────────────────────────────────────────────────────────────────────
export function LanguageProvider({ children }) {
  return <>{children}</>;
}

export function useLang() {
  return useContext(LanguageContext);
}

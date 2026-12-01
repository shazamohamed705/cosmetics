/**
 * useSlider.js — Instant hero banner slides.
 *
 * Strategy (fastest-first):
 *  1. sessionStorage  — same browser tab/session, instant, no expiry check needed
 *  2. localStorage    — across sessions, TTL 24 h
 *  3. API fetch       — first-ever visit or expired cache
 *
 * Background refresh always runs silently after serving from cache,
 * so slides stay up-to-date without blocking render.
 */

import { useEffect, useState } from "react";
import { getSliders } from "../services/sliders";
import { useLang }    from "../context/LanguageContext";

const LS_TTL_MS = 5 * 60 * 1000; // 5 minutes — short TTL so changes appear quickly

function ssKey(lang) { return "slider_ss_" + lang; }
function lsKey(lang) { return "slider_ls_" + lang; }

// ── sessionStorage (no expiry — session ends when tab closes) ─────────────
function readSession(lang) {
  try {
    const raw = sessionStorage.getItem(ssKey(lang));
    if (!raw) return null;
    const slides = JSON.parse(raw);
    return Array.isArray(slides) && slides.length > 0 ? slides : null;
  } catch (_) { return null; }
}

function writeSession(lang, slides) {
  try { sessionStorage.setItem(ssKey(lang), JSON.stringify(slides)); } catch (_) {}
}

// ── localStorage (24 h TTL — survives tab close) ─────────────────────────
function readLS(lang) {
  try {
    const raw = localStorage.getItem(lsKey(lang));
    if (!raw) return null;
    const { slides, ts } = JSON.parse(raw);
    if (Date.now() - ts > LS_TTL_MS) return null;
    return Array.isArray(slides) && slides.length > 0 ? slides : null;
  } catch (_) { return null; }
}

function writeLS(lang, slides) {
  try {
    localStorage.setItem(lsKey(lang), JSON.stringify({ slides, ts: Date.now() }));
  } catch (_) {}
}

function readCache(lang) {
  return readSession(lang) ?? readLS(lang);
}

function writeCache(lang, slides) {
  writeSession(lang, slides);
  writeLS(lang, slides);
}

// Preload only the first slide — it's the LCP image.
// The rest are loaded on-demand by the banner as slides are seen.
function preloadImages(slides) {
  const src = slides?.[0]?.image;
  if (!src) return;
  const img = new window.Image();
  img.fetchPriority = "high";
  img.src = src;
}

export function useSlider() {
  const { lang } = useLang();

  // Initialise synchronously from cache — zero render cycles wasted
  const [slides,  setSlides]  = useState(() => readCache(lang) ?? []);
  const [loading, setLoading] = useState(() => readCache(lang) === null);
  const [error,   setError]   = useState(null);

  useEffect(() => {
    const cached = readCache(lang);

    if (cached) {
      setSlides(cached);
      setLoading(false);
      // Preload cached images immediately
      preloadImages(cached);
      // Always refresh from API in background — update cache & UI if anything changed
      getSliders()
        .then((fresh) => {
          if (!fresh || fresh.length === 0) return;
          writeCache(lang, fresh);
          preloadImages(fresh);
          // Compare by stringifying IDs+images to detect any real change
          const cachedSig = cached.map((s) => s.id + "|" + s.image).join(",");
          const freshSig  = fresh.map((s)  => s.id + "|" + s.image).join(",");
          if (freshSig !== cachedSig) {
            setSlides(fresh);
          }
        })
        .catch(() => {});
      return;
    }

    // No cache at all — first-ever visit
    setLoading(true);
    getSliders()
      .then((fresh) => {
        if (fresh && fresh.length > 0) {
          writeCache(lang, fresh);
          preloadImages(fresh);
        }
        setSlides(fresh ?? []);
      })
      .catch((err) => setError(err))
      .finally(() => setLoading(false));
  }, [lang]); // eslint-disable-line react-hooks/exhaustive-deps

  return { slides, loading, error };
}

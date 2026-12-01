import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useLang } from "../../context/LanguageContext";

const T = {
  en: { shopNow: "Shop Now", browseAll: "Browse All" },
  ar: { shopNow: "\u062a\u0633\u0648\u0642 \u0627\u0644\u0622\u0646", browseAll: "\u062a\u0635\u0641\u062d \u0627\u0644\u0643\u0644" },
};

function resolveSlideLink(s) {
  s = s || {};
  const rawLink =
    s.link || s.url || s.href ||
    s.promotion_slug || s.promotion_id ||
    (s.promotion && (s.promotion.slug || s.promotion.id)) ||
    null;
  if (!rawLink) return "/promotions";
  const link = String(rawLink).trim();
  if (!link) return "/promotions";
  if (/^https?:\/\//i.test(link)) {
    try {
      const url = new URL(link);
      return url.pathname + url.search + url.hash || "/promotions";
    } catch (_) { return "/promotions"; }
  }
  if (link.startsWith("/")) return link;
  return "/promotions/" + encodeURIComponent(link);
}

// ─── Placeholder shown only on first-ever visit (no slides yet) ───────────
function HeroPlaceholder() {
  return (
    <div
      className="relative w-full h-[100svh] max-h-[580px] md:h-[620px] md:max-h-none lg:h-[680px] overflow-hidden"
      style={{ background: "linear-gradient(135deg, #f5ede2 0%, #e8d9c4 60%, #f0e6d8 100%)" }}
      aria-hidden="true"
    />
  );
}

export default function HeroBanner({ slides, loading }) {
  slides = slides || [];
  const { lang } = useLang();
  const tr = T[lang] || T.ar;

  const [current,  setCurrent]  = useState(0);
  const [paused,   setPaused]   = useState(false);
  const [firstLoaded, setFirstLoaded] = useState(false);

  const timerRef  = useRef(null);
  const seenRef   = useRef(new Set());
  const total     = slides.length;
  const prefersReduced =
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Keep current index in bounds when slides change.
  useEffect(() => {
    if (total > 0 && current >= total) setCurrent(0);
  }, [total, current]);

  // Track which slides have been seen so their <img> gets rendered.
  seenRef.current.add(current);
  if (firstLoaded && total > 1) seenRef.current.add((current + 1) % total);

  const next = useCallback(() => {
    setCurrent((p) => (p + 1) % total);
  }, [total]);

  const prev = useCallback(() => {
    setCurrent((p) => (p - 1 + total) % total);
  }, [total]);

  const goTo = useCallback((idx) => { setCurrent(idx); }, []);

  // Auto-advance timer — only after first image is loaded
  useEffect(() => {
    if (!firstLoaded || paused || prefersReduced || total < 2) return;
    timerRef.current = setInterval(next, 3000);
    return () => clearInterval(timerRef.current);
  }, [firstLoaded, next, paused, prefersReduced, total]);

  function handleKeyDown(e) {
    if (e.key === "ArrowLeft") prev();
    if (e.key === "ArrowRight") next();
  }

  // No slides yet — show minimal colour placeholder (no logo, no spinner)
  if (total === 0) return <HeroPlaceholder />;

  return (
    <section
      id="hero"
      aria-label="Hero banner"
      aria-roledescription="carousel"
      className="relative w-full h-[100svh] max-h-[580px] md:h-[620px] md:max-h-none lg:h-[680px] overflow-hidden bg-stone-100 select-none outline-none"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      onKeyDown={handleKeyDown}
      tabIndex={0}
    >
      {slides.map((s, i) => {
        const isActive = i === current;
        return (
          <div
            key={s.id ?? i}
            role="group"
            aria-roledescription="slide"
            aria-label={"Slide " + (i + 1) + " of " + total + (s.title ? ": " + s.title : "")}
            aria-hidden={!isActive}
            className={
              "absolute inset-0 transition-opacity " +
              (prefersReduced ? "" : "duration-700 ") +
              (isActive ? "opacity-100 z-10" : "opacity-0 z-0")
            }
          >
            <Link
              to={resolveSlideLink(s)}
              tabIndex={isActive ? 0 : -1}
              aria-label={s.title || tr.browseAll}
              className="absolute inset-0 cursor-pointer"
            >
              {seenRef.current.has(i) && (
                <img
                  src={s.image}
                  alt={s.title || ""}
                  fetchPriority={i === 0 ? "high" : "auto"}
                  decoding="async"
                  onLoad={() => { if (i === 0) setFirstLoaded(true); }}
                  onError={() => { if (i === 0) setFirstLoaded(true); }}
                  className="w-full h-full object-cover object-center"
                />
              )}
            </Link>
          </div>
        );
      })}

      {/* Prev / Next arrows */}
      {total > 1 && (
        <>
          <button
            type="button" onClick={prev} aria-label="Previous slide"
            className="absolute left-4 top-1/2 -translate-y-1/2 z-20 w-10 h-10 md:w-12 md:h-12 rounded-full bg-white/20 hover:bg-white/40 backdrop-blur-sm flex items-center justify-center text-white transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            <ChevronLeft size={22} aria-hidden="true" />
          </button>
          <button
            type="button" onClick={next} aria-label="Next slide"
            className="absolute right-4 top-1/2 -translate-y-1/2 z-20 w-10 h-10 md:w-12 md:h-12 rounded-full bg-white/20 hover:bg-white/40 backdrop-blur-sm flex items-center justify-center text-white transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            <ChevronRight size={22} aria-hidden="true" />
          </button>
        </>
      )}

      {/* Dot indicators */}
      {total > 1 && (
        <div
          role="tablist"
          aria-label="Slide indicators"
          className="absolute bottom-6 left-1/2 -translate-x-1/2 z-20 flex gap-2"
        >
          {slides.map((s, i) => (
            <button
              key={s.id ?? i}
              type="button" role="tab"
              aria-selected={i === current}
              aria-label={"Go to slide " + (i + 1)}
              onClick={() => goTo(i)}
              className={
                "rounded-full transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white " +
                (i === current
                  ? "w-7 h-2.5 bg-white"
                  : "w-2.5 h-2.5 bg-white/45 hover:bg-white/70")
              }
            />
          ))}
        </div>
      )}

      {/* Progress bar */}
      {!prefersReduced && firstLoaded && total > 1 && (
        <div className="absolute bottom-0 left-0 z-20 h-[3px] w-full bg-white/20">
          <div
            key={current}
            className="h-full bg-brand origin-left"
            style={{ animation: paused ? "none" : "hero-progress 3s linear forwards" }}
          />
        </div>
      )}
    </section>
  );
}

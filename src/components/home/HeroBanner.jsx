import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useLang } from "../../context/LanguageContext";
import { useLangPath } from "../../hooks/useLangPath";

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

  // No link on this slide → go to products listing
  if (!rawLink) return "collections";

  const link = String(rawLink).trim();
  if (!link) return "collections";

  if (/^https?:\/\//i.test(link)) {
    try {
      const url = new URL(link);
      // strip leading slash so lp() can add the lang prefix
      return (url.pathname + url.search + url.hash).replace(/^\//, "") || "collections";
    } catch (_) { return "collections"; }
  }

  // Strip leading slash — lp() will add /ar/ or /en/ prefix
  if (link.startsWith("/")) return link.slice(1);

  // Looks like a promotion slug
  return "promotions/" + encodeURIComponent(link);
}

// ─── Placeholder shown only on first-ever visit (no slides yet) ───────────
function HeroPlaceholder() {
  return (
    <div
      className="relative w-full h-[82vh] max-h-[600px] md:h-[640px] lg:h-[680px] overflow-hidden"
      style={{ background: "linear-gradient(135deg, #f5ede2 0%, #e8d9c4 60%, #f0e6d8 100%)" }}
      aria-hidden="true"
    />
  );
}

export default function HeroBanner({ slides, loading }) {
  slides = slides || [];
  const { lang } = useLang();
  const tr = T[lang] || T.ar;
  const lp = useLangPath();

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
      className="relative w-full h-[83vh] max-h-[580px] md:h-[620px] lg:h-[680px] overflow-hidden bg-stone-100 select-none outline-none"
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
            {/* Background image */}
            {seenRef.current.has(i) && (
              <img
                src={s.image}
                alt={s.title || ""}
                fetchPriority={i === 0 ? "high" : "auto"}
                decoding="async"
                onLoad={() => { if (i === 0) setFirstLoaded(true); }}
                onError={() => { if (i === 0) setFirstLoaded(true); }}
                className={`absolute inset-0 w-full h-full object-cover object-center ${isActive ? "animate-ken-burns" : ""}`}
              />
            )}

            {/* Gradient overlay */}
            {/* Desktop: left→right to frame text on the side */}
            {/* Mobile: bottom→top so text is always readable */}
            <div className="absolute inset-0 z-10 pointer-events-none hidden sm:block bg-gradient-to-r from-black/60 via-black/25 via-15% to-transparent to-50%" />
            <div className="absolute inset-0 z-10 pointer-events-none sm:hidden bg-gradient-to-t from-black/80 via-black/50 via-40% to-black/10" />

            {/* Text content — always on left */}
            {(s.title || s.description || s.subtitle) && (
              <div
                key={isActive ? "active-" + i : i}
                className={
                  "absolute inset-y-0 z-20 flex flex-col justify-end pb-14 sm:justify-center sm:pb-0 left-0 pl-5 pr-5 sm:pl-8 sm:pr-8 md:pl-12 lg:pl-24 " +
                  (lang === "ar" ? "text-right" : "text-left")
                }
                style={{ maxWidth: "620px", right: "auto" }}
              >
                {/* Sub-label / badge */}
                {s.subtitle && (
                  <span
                    className={
                      "inline-block mb-3 px-4 py-1.5 text-xs font-semibold tracking-wider uppercase rounded-sm " +
                      "bg-brand/90 text-white shadow-md " +
                      (prefersReduced ? "" : "animate-fade-in-up")
                    }
                    style={{ animationDelay: "0ms" }}
                  >
                    {s.subtitle}
                  </span>
                )}

                {/* Main title */}
                {s.title && (
                  <h2
                    className={
                      "text-white font-serif leading-[1.1] drop-shadow-2xl " +
                      "text-3xl sm:text-4xl md:text-5xl lg:text-6xl xl:text-7xl " +
                      (prefersReduced ? "" : "animate-fade-in-up")
                    }
                    style={{ 
                      animationDelay: "80ms", 
                      fontWeight: 600,
                      letterSpacing: "-0.01em",
                      textShadow: "0 4px 20px rgba(0,0,0,0.5)"
                    }}
                  >
                    {s.title}
                  </h2>
                )}

                {/* Description */}
                {(s.description || s.desc) && (
                  <div
                    className={
                      "mt-3 sm:mt-4 text-white/90 text-sm sm:text-base md:text-lg lg:text-xl leading-relaxed font-light " +
                      "max-w-lg drop-shadow-xl " +
                      (prefersReduced ? "" : "animate-fade-in-up")
                    }
                    style={{ animationDelay: "160ms", letterSpacing: "0.01em", textShadow: "0 2px 12px rgba(0,0,0,0.4)" }}
                    dangerouslySetInnerHTML={{ __html: s.description || s.desc }}
                  />
                )}

                {/* CTA button */}
                <Link
                  to={lp(resolveSlideLink(s))}
                  tabIndex={isActive ? 0 : -1}
                  className={
                    "group/cta mt-8 inline-flex items-center gap-2 font-semibold text-base uppercase tracking-[0.12em] " +
                    "text-white hover:text-white/80 " +
                    "transition-all duration-300 " +
                    (prefersReduced ? "" : "animate-fade-in-up")
                  }
                  style={{ animationDelay: "240ms" }}
                >
                  {tr.shopNow}
                  <span className={
                    "text-lg transition-transform duration-300 " +
                    (lang === "ar" ? "group-hover/cta:-translate-x-1" : "group-hover/cta:translate-x-1")
                  }>
                    {lang === "ar" ? "←" : "→"}
                  </span>
                </Link>
              </div>
            )}

            {/* Fallback clickable overlay when no text (keeps the whole slide clickable) */}
            {!(s.title || s.description || s.subtitle) && (
              <Link
                to={lp(resolveSlideLink(s))}
                tabIndex={isActive ? 0 : -1}
                aria-label={s.title || tr.browseAll}
                className="absolute inset-0 z-10 cursor-pointer"
              />
            )}
          </div>
        );
      })}

      {/* Prev / Next arrows */}
      {total > 1 && (
        <>
          <button
            type="button" onClick={prev} aria-label="Previous slide"
            className="hidden sm:flex absolute left-4 top-1/2 -translate-y-1/2 z-20 w-10 h-10 md:w-12 md:h-12 rounded-full bg-white/20 hover:bg-white/40 backdrop-blur-sm items-center justify-center text-white transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            <ChevronLeft size={22} aria-hidden="true" />
          </button>
          <button
            type="button" onClick={next} aria-label="Next slide"
            className="hidden sm:flex absolute right-4 top-1/2 -translate-y-1/2 z-20 w-10 h-10 md:w-12 md:h-12 rounded-full bg-white/20 hover:bg-white/40 backdrop-blur-sm items-center justify-center text-white transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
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

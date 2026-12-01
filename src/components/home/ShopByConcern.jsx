import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useSubCategories } from "../../hooks/useSubCategories";
import { useLang } from "../../context/LanguageContext";

const T = {
  en: { shopNow: "Shop Now", headline1: "Target your concern.", headline2: "Discover your solution.", subline: "Achieve healthier-looking skin." },
  ar: { shopNow: "تسوق الآن", headline1: "استهدف مشكلتك.", headline2: "اكتشف الحل.", subline: "احصلي على بشرة أكثر صحة. ✨" },
};

/* ── Default icon SVG ────────────────────────────────────────────────────── */
const CategoryIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" className="w-5 h-5" aria-hidden="true">
    <rect x="3" y="3" width="7" height="7" rx="1.5"/>
    <rect x="14" y="3" width="7" height="7" rx="1.5"/>
    <rect x="3" y="14" width="7" height="7" rx="1.5"/>
    <rect x="14" y="14" width="7" height="7" rx="1.5"/>
  </svg>
);

/* ── Fade-up hook ────────────────────────────────────────────────────────── */
function useFadeUp(threshold = 0.08) {
  const ref = useRef(null);
  const [vis, setVis] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight) { setVis(true); return; }
    const obs = new IntersectionObserver(
      ([e]) => { if (e.isIntersecting) { setVis(true); obs.disconnect(); } },
      { threshold }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [threshold]);
  return [ref, vis];
}

/* ── Dot indicator ───────────────────────────────────────────────────────── */
function Dots({ total, active }) {
  return (
    <div className="flex items-center justify-center gap-1.5 mt-6" role="presentation">
      {Array.from({ length: total }).map((_, i) => (
        <span
          key={i}
          className={`block rounded-full transition-all duration-300 ${
            i === active ? "w-5 h-2 bg-brand" : "w-2 h-2 bg-gray-300"
          }`}
        />
      ))}
    </div>
  );
}

/* ── Skeleton card ───────────────────────────────────────────────────────── */
function SkeletonCard() {
  return (
    <div className="snap-start shrink-0 w-[188px] sm:w-[210px] md:w-[228px] rounded-2xl overflow-hidden border border-[#EDE3D8]/70 animate-pulse" style={{ backgroundColor: "#FAF6F2" }}>
      <div className="w-full aspect-[4/3] bg-gray-200" />
      <div className="flex flex-col items-center gap-2 px-4 py-4">
        <div className="w-9 h-9 rounded-full bg-gray-200" />
        <div className="w-24 h-3 rounded bg-gray-200" />
        <div className="w-16 h-3 rounded bg-gray-200" />
      </div>
    </div>
  );
}

/* ── Main component ──────────────────────────────────────────────────────── */
export default function ShopByConcern() {
  const { lang } = useLang();
  const tr = T[lang] ?? T.ar;
  const [secRef, vis] = useFadeUp();
  const trackRef      = useRef(null);
  const [canLeft,  setCanLeft]  = useState(false);
  const [canRight, setCanRight] = useState(true);
  const [dotIdx,   setDotIdx]   = useState(0);

  const CARD_W = 240; // card width + gap

  /* ── Fetch level-2 sub-categories from /catalog/categories ── */
  const { subCategories: concerns, loading } = useSubCategories();

  /* ── Scroll state ────────────────────────────────────── */
  const updateState = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;
    setCanLeft(el.scrollLeft > 4);
    setCanRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
    setDotIdx(Math.round(el.scrollLeft / CARD_W));
  }, []);

  useEffect(() => {
    const el = trackRef.current;
    if (!el) return;
    updateState();
    el.addEventListener("scroll",  updateState, { passive: true });
    window.addEventListener("resize", updateState, { passive: true });
    return () => {
      el.removeEventListener("scroll",  updateState);
      window.removeEventListener("resize", updateState);
    };
  }, [updateState, loading]); // re-attach after loading so trackRef is live

  function scroll(dir) {
    trackRef.current?.scrollBy({ left: dir * CARD_W * 2, behavior: "smooth" });
  }

  return (
    <section
      id="shop-by-concern"
      ref={secRef}
      className="py-14 md:py-20"
      style={{ backgroundColor: "#FAF6F2" }}
    >
      {/* ── Headline ───────────────────────────────────── */}
      <div className={`text-center px-4 mb-10 ${vis ? "animate-fade-up" : "opacity-0"}`}>
        <h2 className="font-serif text-3xl md:text-4xl lg:text-5xl font-semibold text-gray-900 leading-tight">
          Target your concern.<br className="hidden sm:block" />
          <span className="block">Discover your solution.</span>
        </h2>
        <p className="mt-4 text-sm text-gray-500 tracking-wide">
          Achieve healthier-looking skin.&nbsp;✨
        </p>
      </div>

      {/* ── Carousel ───────────────────────────────────── */}
      <div className="relative">
        {/* Arrows */}
        <button
          onClick={() => scroll(-1)}
          disabled={!canLeft}
          aria-label="Previous"
          className="hidden md:flex absolute left-4 top-1/2 -translate-y-1/2 z-20
            w-10 h-10 rounded-full bg-white shadow-md border border-gray-100
            items-center justify-center text-gray-600 hover:text-brand hover:border-brand
            disabled:opacity-25 disabled:pointer-events-none transition-all duration-200"
        >
          <ChevronLeft size={18} aria-hidden="true" />
        </button>
        <button
          onClick={() => scroll(1)}
          disabled={!canRight}
          aria-label="Next"
          className="hidden md:flex absolute right-4 top-1/2 -translate-y-1/2 z-20
            w-10 h-10 rounded-full bg-white shadow-md border border-gray-100
            items-center justify-center text-gray-600 hover:text-brand hover:border-brand
            disabled:opacity-25 disabled:pointer-events-none transition-all duration-200"
        >
          <ChevronRight size={18} aria-hidden="true" />
        </button>

        {/* Edge fades */}
        <div className="pointer-events-none absolute left-0 top-0 bottom-0 w-16 z-10"
          style={{ background: "linear-gradient(to right, #FAF6F2 40%, transparent)", opacity: canLeft ? 1 : 0, transition: "opacity .3s" }} />
        <div className="pointer-events-none absolute right-0 top-0 bottom-0 w-16 z-10"
          style={{ background: "linear-gradient(to left, #FAF6F2 40%, transparent)", opacity: canRight ? 1 : 0, transition: "opacity .3s" }} />

        {/* Track */}
        <div
          ref={trackRef}
          className="flex gap-4 overflow-x-auto scroll-smooth snap-x snap-mandatory pb-2
            [scrollbar-width:none] [&::-webkit-scrollbar]:hidden
            max-w-7xl mx-auto px-6 sm:px-10 lg:px-16"
        >
          {/* Skeleton while loading */}
          {loading && Array.from({ length: 5 }).map((_, i) => <SkeletonCard key={i} />)}

          {/* Real cards */}
          {!loading && concerns.map((c, i) => {
            const imgSrc = c.image || c.rootImage;
            // Use subTo (root/child) so Collection page shows the sub-category
            // with products filtered by that specific child's category_id
            const linkTo = c.subTo || c.to;
            return (
              <Link
                key={c.id}
                to={linkTo}
                className="group snap-start shrink-0 flex flex-col
                  w-[188px] sm:w-[210px] md:w-[228px]
                  rounded-2xl overflow-hidden
                  border border-[#EDE3D8]/70
                  hover:border-brand/30 hover:shadow-md
                  transition-all duration-300"
                style={{
                  backgroundColor: "#FAF6F2",
                  animation: vis ? `card-in 0.45s ease-out ${i * 60}ms both` : "none",
                  opacity: vis ? undefined : 0,
                }}
                aria-label={c.label}
              >
                {/* Image + bottom gradient fade */}
                <div className="relative w-full aspect-[4/3] overflow-hidden shrink-0 bg-gray-100">
                  {imgSrc ? (
                    <img
                      src={imgSrc}
                      alt=""
                      aria-hidden="true"
                      loading="lazy"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-[#f0e6dd] to-[#e8d5c8] text-brand/40 text-4xl font-serif select-none">
                      {c.label.charAt(0)}
                    </div>
                  )}
                  {/* Gradient overlay — fades image bottom into card bg */}
                  <div
                    className="absolute inset-x-0 bottom-0 h-10 pointer-events-none"
                    style={{
                      background: "linear-gradient(to bottom, transparent 0%, #FAF6F2 100%)",
                    }}
                  />
                </div>

                {/* Text */}
                <div className="flex flex-col items-center text-center gap-2 px-4 py-4">
                  <div className="w-9 h-9 rounded-full border border-brand-200 flex items-center justify-center text-brand
                    group-hover:bg-brand group-hover:text-white group-hover:border-brand transition-all duration-300">
                    <CategoryIcon />
                  </div>
                  <p className="text-[11px] font-bold text-gray-800 uppercase tracking-wider leading-snug group-hover:text-brand transition-colors duration-300">
                    {c.label}
                  </p>
                  <span className="text-[11px] text-brand font-semibold flex items-center gap-1 group-hover:gap-2.5 transition-all duration-200">
                    {tr.shopNow}
                    <svg viewBox="0 0 16 16" fill="none" className="w-3 h-3" aria-hidden="true">
                      <path d="M3 8h10M9 4l4 4-4 4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      </div>

      {/* Dots */}
      {!loading && concerns.length > 0 && (
        <Dots total={concerns.length} active={dotIdx} />
      )}
    </section>
  );
}

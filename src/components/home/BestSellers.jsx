import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ChevronLeft, ChevronRight } from "lucide-react";
import Container   from "../ui/Container";
import ProductCard from "../ui/ProductCard";
import Button      from "../ui/Button";
import { useProducts } from "../../hooks/useProducts";
import { useLang } from "../../context/LanguageContext";
import { useLangPath } from "../../hooks/useLangPath";

const T = {
  en: { heading: "Best Sellers", sub: "The products our customers can't stop re-ordering.", viewAll: "View All Best Sellers" },
  ar: { heading: "الأكثر مبيعاً",  sub: "المنتجات التي لا يتوقف عملاؤنا عن إعادة طلبها.", viewAll: "عرض كل الأكثر مبيعاً" },
};

/* ── Fade-up on scroll ───────────────────────────────────────────────────── */
function useFadeUp() {
  const ref = useRef(null);
  const [vis, setVis] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    // Fire immediately if already in viewport on load
    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight) { setVis(true); return; }
    const obs = new IntersectionObserver(
      ([e]) => { if (e.isIntersecting) { setVis(true); obs.disconnect(); } },
      { threshold: 0.05 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);
  return [ref, vis];
}

function SkeletonCard() {
  return (
    <div className="snap-start shrink-0 w-[160px] sm:w-[200px] md:w-[240px] rounded-sm overflow-hidden border border-gray-100 bg-white">
      <div className="aspect-square bg-gray-100 animate-pulse" />
      <div className="p-3 space-y-2">
        <div className="h-2.5 bg-gray-100 rounded animate-pulse w-1/3" />
        <div className="h-3   bg-gray-100 rounded animate-pulse w-3/4" />
        <div className="h-8   bg-gray-100 rounded animate-pulse mt-2" />
      </div>
    </div>
  );
}

/**
 * BestSellers — horizontal scroll carousel.
 * Fetches top_seller products directly from the API.
 */
export default function BestSellers() {
  const { products, loading } = useProducts({ top_seller: 1, per_page: 10 });
  const [ref, vis]   = useFadeUp();
  const { lang } = useLang();
  const lp = useLangPath();
  const tr = T[lang] ?? T.ar;
  const trackRef     = useRef(null);
  const [canLeft,  setCanLeft]  = useState(false);
  const [canRight, setCanRight] = useState(true);

  const CARD_W = 260;

  const updateArrows = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;
    setCanLeft(el.scrollLeft > 4);
    setCanRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  }, []);

  useEffect(() => {
    const el = trackRef.current;
    if (!el) return;
    updateArrows();
    el.addEventListener("scroll", updateArrows, { passive: true });
    window.addEventListener("resize", updateArrows, { passive: true });
    return () => {
      el.removeEventListener("scroll", updateArrows);
      window.removeEventListener("resize", updateArrows);
    };
  }, [updateArrows, products]);

  function scrollBy(dir) {
    trackRef.current?.scrollBy({ left: dir * CARD_W * 2, behavior: "smooth" });
  }

  return (
    <section id="best-sellers-carousel" className="py-12 md:py-20 bg-gray-50" ref={ref}>
      <Container>

        {/* ── Header row ─────────────────────────────── */}
        <div className={`flex items-end justify-between mb-8 ${vis ? "animate-fade-up" : "opacity-0"}`}>
          <div>
            <h2 className="font-serif text-2xl md:text-3xl font-semibold text-gray-900">
              {tr.heading}
            </h2>
            <p className="mt-1 text-sm text-gray-400">
              {tr.sub}
            </p>
          </div>

          <div className="hidden sm:flex gap-2 shrink-0">
            <button
              onClick={() => scrollBy(-1)}
              disabled={!canLeft}
              aria-label="Scroll left"
              className="w-10 h-10 rounded-full border border-gray-300 flex items-center justify-center
                text-gray-500 hover:border-brand hover:text-brand
                disabled:opacity-30 disabled:pointer-events-none transition-colors duration-200"
            >
              <ChevronLeft size={18} aria-hidden="true" />
            </button>
            <button
              onClick={() => scrollBy(1)}
              disabled={!canRight}
              aria-label="Scroll right"
              className="w-10 h-10 rounded-full border border-gray-300 flex items-center justify-center
                text-gray-500 hover:border-brand hover:text-brand
                disabled:opacity-30 disabled:pointer-events-none transition-colors duration-200"
            >
              <ChevronRight size={18} aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* ── Scroll track ───────────────────────────── */}
        <div
          className={`relative ${vis ? "animate-fade-up" : "opacity-0"}`}
          style={{ animationDelay: "80ms" }}
        >
          <div
            className="pointer-events-none absolute left-0 top-0 bottom-0 w-10 z-10 transition-opacity duration-300"
            style={{ background: "linear-gradient(to right, #f9fafb, transparent)", opacity: canLeft ? 1 : 0 }}
          />
          <div
            className="pointer-events-none absolute right-0 top-0 bottom-0 w-16 z-10 transition-opacity duration-300"
            style={{ background: "linear-gradient(to left, #f9fafb, transparent)", opacity: canRight ? 1 : 0 }}
          />

          <div
            ref={trackRef}
            className="flex gap-5 overflow-x-auto scroll-smooth snap-x snap-mandatory pb-4
              [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            style={{ touchAction: "pan-x pan-y" }}
          >
            {loading
              ? Array.from({ length: 6 }).map((_, i) => <SkeletonCard key={i} />)
              : products.map((p, i) => (
                  <div
                    key={p.id}
                    className="snap-start shrink-0 w-[160px] sm:w-[200px] md:w-[240px]"
                    style={vis ? { animation: "card-in 0.4s ease-out both", animationDelay: `${i * 50}ms` } : { opacity: 0 }}
                  >
                    <ProductCard {...p} />
                  </div>
                ))
            }
          </div>
        </div>

        <p className="sm:hidden text-center text-xs text-gray-400 mt-2 select-none">
          ← swipe to browse →
        </p>

        <div
          className={`mt-8 text-center ${vis ? "animate-fade-up" : "opacity-0"}`}
          style={{ animationDelay: "200ms" }}
        >
          <Button as={Link} to={lp("/collections/best-sellers")} variant="outline">
            {tr.viewAll}
          </Button>
        </div>

      </Container>
    </section>
  );
}

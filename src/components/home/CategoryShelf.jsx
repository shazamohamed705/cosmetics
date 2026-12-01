import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ChevronLeft, ChevronRight } from "lucide-react";
import ProductCard from "../ui/ProductCard";
import Button      from "../ui/Button";
import { useProducts }       from "../../hooks/useProducts";
import { useRootCategories } from "../../hooks/useRootCategories";
import { useLang }           from "../../context/LanguageContext";
import { useLangPath }       from "../../hooks/useLangPath";

const T = {
  en: { viewAll: "View All" },
  ar: { viewAll: "عرض الكل" },
};

/* ── Fade-up on scroll ───────────────────────────────────────────────────── */
function useFadeUp(threshold = 0.05) {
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

/* ── Skeleton product card ───────────────────────────────────────────────── */
function SkeletonCard() {
  return (
    <div className="snap-start shrink-0 w-[155px] sm:w-[210px] md:w-[240px] lg:w-[260px] overflow-hidden border border-gray-100 bg-white animate-pulse">
      <div className="aspect-[3/4] bg-gray-100" />
      <div className="p-3 space-y-2">
        <div className="h-2.5 w-1/3 bg-gray-100 rounded" />
        <div className="h-3   w-3/4 bg-gray-100 rounded" />
        <div className="h-8   w-full bg-gray-100 rounded mt-2" />
      </div>
    </div>
  );
}

/* ── One category row ────────────────────────────────────────────────────── */
function CategoryRow({ category, animDelay }) {
  const [ref, vis] = useFadeUp();
  const trackRef   = useRef(null);
  const [canLeft,  setCanLeft]  = useState(false);
  const [canRight, setCanRight] = useState(true);

  const { lang } = useLang();
  const lp       = useLangPath();
  const tr = T[lang] ?? T.ar;

  // Fetch real products for this category by ID
  const { products, loading } = useProducts({ category_id: category.id });

  const CARD_W = 260;

  const update = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;
    setCanLeft(el.scrollLeft > 4);
    setCanRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  }, []);

  useEffect(() => {
    const el = trackRef.current;
    if (!el) return;
    update();
    el.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update, { passive: true });
    return () => {
      el.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [update, products]);

  function scroll(dir) {
    trackRef.current?.scrollBy({ left: dir * CARD_W * 2, behavior: "smooth" });
  }

  // Don't render empty rows — but only after the row is visible AND fetch finished
  const [stableEmpty, setStableEmpty] = useState(false);
  useEffect(() => {
    if (!vis) {
      setStableEmpty(false);
      return;
    }
    if (!loading && products.length === 0) {
      const t = setTimeout(() => setStableEmpty(true), 800);
      return () => clearTimeout(t);
    } else {
      setStableEmpty(false);
    }
  }, [loading, products.length, vis]);

  if (stableEmpty) return null;

  return (
    <div
      ref={ref}
      className={vis ? "animate-fade-up" : "opacity-0"}
      style={{ animationDelay: `${animDelay}ms` }}
    >
      {/* ── Row header ── */}
      <div className="flex items-center justify-between mb-8 mt-2 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <h3 className="font-serif text-2xl md:text-3xl font-semibold text-gray-900 tracking-tight capitalize">
          {category.name}
        </h3>
        <div className="flex gap-2">
          <button
            onClick={() => scroll(-1)}
            disabled={!canLeft}
            aria-label="Scroll left"
            className="w-9 h-9 rounded-full border border-gray-200 flex items-center justify-center text-gray-500 hover:border-brand hover:text-brand disabled:opacity-20 disabled:pointer-events-none transition-colors"
          >
            <ChevronLeft size={16} />
          </button>
          <button
            onClick={() => scroll(1)}
            disabled={!canRight}
            aria-label="Scroll right"
            className="w-9 h-9 rounded-full border border-gray-200 flex items-center justify-center text-gray-500 hover:border-brand hover:text-brand disabled:opacity-20 disabled:pointer-events-none transition-colors"
          >
            <ChevronRight size={16} />
          </button>
        </div>
      </div>

      {/* ── Scrollable track ── */}
      <div className="relative">
        <div
          className="pointer-events-none absolute left-0 top-0 bottom-0 w-8 z-10 transition-opacity duration-300"
          style={{ background: "linear-gradient(to right,white,transparent)", opacity: canLeft ? 1 : 0 }}
        />
        <div
          className="pointer-events-none absolute right-0 top-0 bottom-0 w-8 z-10 transition-opacity duration-300"
          style={{ background: "linear-gradient(to left,white,transparent)", opacity: canRight ? 1 : 0 }}
        />

        <div
          ref={trackRef}
          className="flex gap-3 sm:gap-4 overflow-x-auto scroll-smooth snap-x snap-mandatory pb-1
            [scrollbar-width:none] [&::-webkit-scrollbar]:hidden
            px-4 sm:px-6 lg:px-8"
          style={{ touchAction: "pan-x pan-y" }}
        >
          {loading
            ? Array.from({ length: 5 }).map((_, i) => <SkeletonCard key={i} />)
            : products.map((p, i) => (
                <div
                  key={p.id}
                  className="snap-start shrink-0 w-[155px] xs:w-[170px] sm:w-[210px] md:w-[240px] lg:w-[260px]"
                  style={vis
                    ? { animation: `card-in 0.4s ease-out ${i * 55}ms both` }
                    : { visibility: "hidden" }
                  }
                >
                  <ProductCard {...p} />
                </div>
              ))
          }
        </div>
      </div>

      {/* ── View all ── */}
      <div className="mt-6 flex justify-center">
        <Button
          as={Link}
          to={lp(`/collections/${category.slug}`)}
          variant="outline"
          size="sm"
        >
          {tr.viewAll} {category.name}
          <svg viewBox="0 0 16 16" fill="none" className="w-3 h-3 ml-1.5" aria-hidden="true">
            <path d="M3 8h10M9 4l4 4-4 4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </Button>
      </div>
    </div>
  );
}

/* ── Skeleton row ────────────────────────────────────────────────────────── */
function SkeletonRow() {
  return (
    <div className="animate-pulse">
      <div className="flex items-center justify-between mb-5 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="h-7 w-32 bg-gray-100 rounded" />
        <div className="flex gap-2">
          <div className="w-9 h-9 rounded-full bg-gray-100" />
          <div className="w-9 h-9 rounded-full bg-gray-100" />
        </div>
      </div>
      <div className="flex gap-4 overflow-hidden px-4 sm:px-6 lg:px-8">
        {Array.from({ length: 5 }).map((_, i) => <SkeletonCard key={i} />)}
      </div>
    </div>
  );
}

/* ── Main export ─────────────────────────────────────────────────────────── */
export default function CategoryShelf() {
  const { categories, loading } = useRootCategories();

  return (
    <section id="category-shelf" className="py-12 md:py-20 bg-white">
      <div className="space-y-14 md:space-y-20">
        {loading
          ? Array.from({ length: 3 }).map((_, i) => <SkeletonRow key={i} />)
          : categories.map((cat, i) => (
              <CategoryRow key={cat.id} category={cat} animDelay={i * 60} />
            ))
        }
      </div>
    </section>
  );
}

import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import ProductCard from "../ui/ProductCard";
import { useProducts }       from "../../hooks/useProducts";
import { useRootCategories } from "../../hooks/useRootCategories";
import { useLang }           from "../../context/LanguageContext";
import { useLangPath }       from "../../hooks/useLangPath";

const T = {
  en: { heading: "Shop by Category", viewAll: "View All" },
  ar: { heading: "تسوق حسب الفئة",   viewAll: "عرض الكل" },
};

function useFadeUp() {
  const ref = useRef(null);
  const [vis, setVis] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (el.getBoundingClientRect().top < window.innerHeight) { setVis(true); return; }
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
    <div className="rounded-sm overflow-hidden border border-gray-100 bg-white animate-pulse">
      <div className="aspect-square bg-gray-100" />
      <div className="p-3 space-y-2">
        <div className="h-2.5 w-1/3 bg-gray-100 rounded" />
        <div className="h-3 w-3/4 bg-gray-100 rounded" />
      </div>
    </div>
  );
}

export default function CategoryShelf() {
  const { categories, loading: catsLoading } = useRootCategories();
  const { lang } = useLang();
  const lp       = useLangPath();
  const tr       = T[lang] ?? T.ar;
  const [ref, vis] = useFadeUp();
  const [active, setActive] = useState(null);

  const { products, loading: prodsLoading } = useProducts({
    category_id: active?.id,
    per_page: 8,
  });

  useEffect(() => {
    if (!catsLoading && categories.length > 0 && !active) {
      setActive(categories[0]);
    }
  }, [categories, catsLoading, active]);

  if (catsLoading) {
    return (
      <section className="py-14 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-8">
            <div className="h-7 w-40 bg-gray-100 rounded animate-pulse" />
            <div className="flex gap-6">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="h-4 w-20 bg-gray-100 rounded animate-pulse" />
              ))}
            </div>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {Array.from({ length: 8 }).map((_, i) => <SkeletonCard key={i} />)}
          </div>
        </div>
      </section>
    );
  }

  if (!categories.length) return null;

  return (
    <section id="category-shelf" ref={ref} className="py-14 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* ── Header: title then filters below ── */}
        <div
          className={`mb-8 ${vis ? "animate-fade-up" : "opacity-0"}`}
        >
          {/* Title */}
          <h2 className="font-serif text-2xl md:text-3xl font-semibold text-gray-900 tracking-tight mb-6">
            {tr.heading}
          </h2>

          {/* Filters — simple text tabs */}
          <div className="flex items-center gap-6 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setActive(cat)}
                className={`
                  whitespace-nowrap pb-1 text-sm font-medium transition-all duration-200
                  ${active?.id === cat.id
                    ? "text-gray-900 border-b-2 border-gray-900"
                    : "text-gray-400 hover:text-gray-700 border-b-2 border-transparent"
                  }
                `}
              >
                {cat.name}
              </button>
            ))}
          </div>
        </div>

        {/* ── Products Grid ── */}
        <div
          className={`${vis ? "animate-fade-up" : "opacity-0"}`}
          style={{ animationDelay: "100ms" }}
        >
          {prodsLoading ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-5">
              {Array.from({ length: 8 }).map((_, i) => <SkeletonCard key={i} />)}
            </div>
          ) : products.length > 0 ? (
            <>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-5 items-stretch">
                {products.map((product, i) => (
                  <div
                    key={product.id}
                    className="opacity-0 animate-card-in flex flex-col"
                    style={{ animationDelay: `${i * 40}ms`, animationFillMode: "forwards" }}
                  >
                    <ProductCard {...product} />
                  </div>
                ))}
              </div>

              <div className="mt-8 flex justify-center">
                <Link
                  to={lp(`/collections/${active?.slug || ""}`)}
                  className="inline-flex items-center gap-2 text-sm font-semibold uppercase tracking-wider text-gray-700 hover:text-gray-900 transition-colors duration-200 pb-1 border-b border-gray-400 hover:border-gray-900"
                >
                  {tr.viewAll} {active?.name}
                </Link>
              </div>
            </>
          ) : (
            <p className="text-center py-16 text-gray-400 text-sm">لا توجد منتجات في هذه الفئة</p>
          )}
        </div>

      </div>
    </section>
  );
}

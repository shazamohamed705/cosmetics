import { useState } from "react";
import { Link } from "react-router-dom";
import Container  from "../ui/Container";
import ProductCard from "../ui/ProductCard";
import Button     from "../ui/Button";
import { useProducts } from "../../hooks/useProducts";
import { useLang } from "../../context/LanguageContext";

const T = {
  en: {
    tabs: [
      { id: "top-sellers",  label: "Best Sellers",  viewAllTo: "/collections/best-sellers", viewAll: "View All Best Sellers",  params: { top_seller: 1, per_page: 8 } },
      { id: "new-arrivals", label: "New Arrivals",  viewAllTo: "/collections/new-arrivals", viewAll: "View All New Arrivals",  params: { new: 1, per_page: 8 } },
    ],
    noProducts: "No products found.",
    failed: "Failed to load products.",
    viewAll: "View All",
  },
  ar: {
    tabs: [
      { id: "top-sellers",  label: "الأكثر مبيعاً",  viewAllTo: "/collections/best-sellers", viewAll: "عرض كل الأكثر مبيعاً", params: { top_seller: 1, per_page: 8 } },
      { id: "new-arrivals", label: "وصل حديثاً",      viewAllTo: "/collections/new-arrivals", viewAll: "عرض كل الوصل حديثاً",  params: { new: 1, per_page: 8 } },
    ],
    noProducts: "لا توجد منتجات.",
    failed: "فشل تحميل المنتجات.",
    viewAll: "عرض الكل",
  },
};

/* ── Skeleton card ──────────────────────────────────────────────────────── */
function SkeletonCard() {
  return (
    <div className="rounded-sm overflow-hidden border border-gray-100 bg-white">
      <div className="aspect-square bg-gray-100 animate-pulse" />
      <div className="p-3 space-y-2">
        <div className="h-2.5 bg-gray-100 rounded animate-pulse w-1/3" />
        <div className="h-3 bg-gray-100 rounded animate-pulse w-3/4" />
        <div className="h-3 bg-gray-100 rounded animate-pulse w-1/2" />
        <div className="h-8 bg-gray-100 rounded animate-pulse mt-2" />
      </div>
    </div>
  );
}

/* ── Tab content ────────────────────────────────────────────────────────── */
function TabContent({ tab, tr }) {
  const { products, loading, error } = useProducts(tab.params);

  if (error) {
    return <p className="text-center text-sm text-red-500 py-8">{tr.failed}</p>;
  }

  if (loading) {
    return (
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-5">
        {Array.from({ length: 8 }).map((_, i) => <SkeletonCard key={i} />)}
      </div>
    );
  }

  if (!products.length) {
    return <p className="text-center text-sm text-gray-400 py-8">{tr.noProducts}</p>;
  }

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-5">
      {products.map((product, i) => (
        <div
          key={product.id}
          className="opacity-0 animate-card-in"
          style={{ animationDelay: `${i * 40}ms`, animationFillMode: "forwards" }}
        >
          <ProductCard {...product} />
        </div>
      ))}
    </div>
  );
}

/* ── Main component ─────────────────────────────────────────────────────── */
export default function ProductTabs() {
  const [active,    setActive]    = useState(1);
  const [animating, setAnimating] = useState(false);
  const { lang } = useLang();
  const tr = T[lang] ?? T.ar;
  const TABS = tr.tabs;

  function switchTab(idx) {
    if (idx === active || animating) return;
    setAnimating(true);
    setTimeout(() => { setActive(idx); setAnimating(false); }, 180);
  }

  const currentTab = TABS[active];

  return (
    <section id="product-tabs" className="py-12 md:py-20 bg-white">
      <Container>

        {/* Tab bar */}
        <div
          role="tablist"
          className="flex items-center justify-center gap-0 mb-10 border-b border-gray-200"
        >
          {TABS.map((tab, i) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active === i}
              onClick={() => switchTab(i)}
              className={`
                relative px-8 py-3 text-sm font-semibold uppercase tracking-[0.12em]
                transition-colors duration-200 outline-none
                focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2
                ${active === i ? "text-gray-900" : "text-gray-400 hover:text-gray-600"}
              `}
            >
              {tab.label}
              <span
                className={`
                  absolute bottom-[-1px] left-0 h-[2px] bg-gray-900
                  transition-all duration-300 ease-out
                  ${active === i ? "w-full" : "w-0"}
                `}
              />
            </button>
          ))}
        </div>

        {/* Products */}
        <div className={`transition-opacity duration-200 ${animating ? "opacity-0" : "opacity-100"}`}>
          <TabContent key={currentTab.id} tab={currentTab} tr={tr} />
        </div>

        {/* View all */}
        <div className="mt-10 flex justify-center">
          <Button as={Link} to={currentTab.viewAllTo} variant="outline" size="md">
            {currentTab.viewAll}
          </Button>
        </div>

      </Container>
    </section>
  );
}

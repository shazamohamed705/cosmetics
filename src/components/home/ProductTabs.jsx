import { useState } from "react";
import { Link } from "react-router-dom";
import useEmblaCarousel from "embla-carousel-react";
import AutoScroll from "embla-carousel-auto-scroll";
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
  const { lang } = useLang();
  const rtl = lang === "ar";

  // Duplicate for seamless loop if few products
  const slides =
    !loading && products.length > 0 && products.length < 8
      ? [...products, ...products, ...products]
      : products;

  const [emblaRef] = useEmblaCarousel(
    {
      loop: true,
      direction: rtl ? "rtl" : "ltr",
      dragFree: true,
      align: "start",
    },
    [AutoScroll({ speed: 1.2, stopOnInteraction: false, stopOnMouseEnter: true })]
  );

  if (error) {
    return <p className="text-center text-sm text-red-500 py-8">{tr.failed}</p>;
  }

  if (loading) {
    return (
      <div className="flex gap-4 overflow-hidden pb-2">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="shrink-0 w-[160px] sm:w-[200px] md:w-[240px]">
            <SkeletonCard />
          </div>
        ))}
      </div>
    );
  }

  if (!products.length) {
    return <p className="text-center text-sm text-gray-400 py-8">{tr.noProducts}</p>;
  }

  return (
    <div className="overflow-hidden" ref={emblaRef} dir={rtl ? "rtl" : "ltr"}>
      <div className="flex touch-pan-y -ms-3 sm:-ms-4">
        {slides.map((product, i) => (
          <div
            key={`${product.id}-${i}`}
            className="flex-none min-w-0 ps-3 sm:ps-4 w-[160px] sm:w-[200px] md:w-[240px]"
          >
            <ProductCard {...product} />
          </div>
        ))}
      </div>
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
    <section id="product-tabs" className="pt-4 pb-12 md:pt-6 md:pb-20" style={{ backgroundColor: "rgba(183, 207, 235, 0.10)" }}>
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

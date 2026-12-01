/**
 * SkinTypeProducts.jsx
 *
 * Page for a single skin type application.
 * URL: /skin-type/:id
 *
 * Fetches application detail + products from GET /applications/:id
 * and renders them in a grid.
 */

import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { ChevronRight } from "lucide-react";
import Container from "../components/ui/Container";
import ProductCard from "../components/ui/ProductCard";
import { useLang } from "../context/LanguageContext";
import { useLangPath } from "../hooks/useLangPath";
import { getApplicationProducts, getApplications } from "../services/applications";

/* ── Translations ─────────────────────────────────────────────────────────── */
const T = {
  en: {
    home      : "Home",
    skinType  : "Shop by Skin Type",
    products  : "Products",
    noProducts: "No products found for this skin type.",
  },
  ar: {
    home      : "الرئيسية",
    skinType  : "تسوّق حسب نوع البشرة",
    products  : "منتجات",
    noProducts: "لا توجد منتجات لهذا النوع من البشرة.",
  },
};

/* ── Skeleton card ────────────────────────────────────────────────────────── */
function SkeletonCard() {
  return (
    <div className="animate-pulse">
      <div className="aspect-square bg-gray-100 rounded-sm" />
      <div className="pt-3 space-y-2">
        <div className="h-2 w-16 bg-gray-100 rounded" />
        <div className="h-3 w-3/4 bg-gray-100 rounded" />
        <div className="h-3 w-1/3 bg-gray-100 rounded" />
        <div className="h-9 w-full bg-gray-100 rounded mt-2" />
      </div>
    </div>
  );
}

/* ── Skin type tab strip (shows all types at top) ─────────────────────────── */
function SkinTypeTabs({ types, activeId, loading }) {
  if (loading) {
    return (
      <div className="flex gap-3 overflow-x-auto hide-scrollbar pb-1 mb-8">
        {[1, 2, 3].map((i) => (
          <div key={i} className="animate-pulse flex-none w-24 h-24 bg-gray-200 rounded-sm" />
        ))}
      </div>
    );
  }

  return (
    <div className="flex gap-3 md:gap-4 overflow-x-auto hide-scrollbar pb-2 mb-8">
      {types.map((type) => {
        const isActive = type.id === activeId;
        return (
          <Link
            key={type.id}
            to={`/skin-type/${type.id}`}
            className={`
              relative flex-none w-28 h-28 md:w-36 md:h-36 overflow-hidden rounded-sm
              transition-all duration-300
              ${isActive
                ? "ring-2 ring-brand ring-offset-2 shadow-lg scale-105"
                : "opacity-70 hover:opacity-100 hover:shadow-md"
              }
            `}
          >
            {type.image ? (
              <img src={type.image} alt={type.name} className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full bg-gray-200 flex items-center justify-center text-gray-400 text-xl font-serif">
                {type.name.charAt(0)}
              </div>
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
            {isActive && <div className="absolute top-0 left-0 right-0 h-1 bg-brand" />}
            <span className="absolute bottom-2 left-0 right-0 text-center text-white text-[10px] font-bold uppercase tracking-widest">
              {type.name}
            </span>
          </Link>
        );
      })}
    </div>
  );
}

/* ── Page ─────────────────────────────────────────────────────────────────── */
export default function SkinTypeProducts() {
  const { id }  = useParams();
  const { lang } = useLang();
  const lp = useLangPath();
  const t = T[lang] ?? T.en;

  const [application, setApplication] = useState(null);
  const [products,    setProducts]    = useState([]);
  const [loading,     setLoading]     = useState(true);

  /* All types for the tab strip */
  const [allTypes,       setAllTypes]       = useState([]);
  const [loadingAllTypes, setLoadingAllTypes] = useState(true);

  /* Fetch all types for tab strip */
  useEffect(() => {
    getApplications()
      .then((data) => setAllTypes(data.filter((a) => a.is_active)))
      .catch(() => {})
      .finally(() => setLoadingAllTypes(false));
  }, []);

  /* Fetch application + its products when :id changes */
  useEffect(() => {
    if (!id) return;
    setLoading(true);
    setProducts([]);
    setApplication(null);

    getApplicationProducts(id)
      .then(({ application: app, products: prods }) => {
        setApplication(app);
        setProducts(prods);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [id]);

  const pageTitle = application?.name
    ? application.name.charAt(0).toUpperCase() + application.name.slice(1)
    : t.skinType;

  return (
    <main id="main-content" tabIndex={-1} className="bg-white min-h-screen">

      {/* ── Hero banner using application image ── */}
      {application?.image && (
        <div className="relative h-48 md:h-72 overflow-hidden">
          <img
            src={application.image}
            alt={pageTitle}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
          <div className="absolute bottom-6 left-0 right-0 text-center">
            <h1 className="text-white text-3xl md:text-4xl font-bold uppercase tracking-widest">
              {pageTitle}
            </h1>
            {application.products_count > 0 && (
              <p className="text-white/70 text-sm mt-1">
                {application.products_count} {t.products}
              </p>
            )}
          </div>
        </div>
      )}

      <Container className="py-8">

        {/* Breadcrumb */}
        <nav className="flex items-center gap-1.5 text-xs text-gray-400 mb-6">
          <Link to={lp("/")} className="hover:text-brand transition-colors">{t.home}</Link>
          <ChevronRight size={12} />
          <span className="text-gray-600 font-medium">{pageTitle}</span>
        </nav>

        {/* Skin type tab strip */}
        <SkinTypeTabs
          types={allTypes}
          activeId={Number(id)}
          loading={loadingAllTypes}
        />

        {/* Product grid */}
        {loading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 md:gap-4">
            {Array.from({ length: 8 }).map((_, i) => <SkeletonCard key={i} />)}
          </div>
        ) : products.length === 0 ? (
          <div className="py-20 text-center">
            <p className="text-gray-400 text-sm">{t.noProducts}</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 md:gap-4">
            {products.map((p) => (
              <ProductCard
                key={p.id}
                id={p.id}
                name={p.name}
                brand={p.brand}
                price={p.price}
                originalPrice={p.originalPrice}
                image={p.image}
                images={p.images}
                handle={p.handle}
                badge={p.badge}
                rating={p.rating}
                reviews={p.reviews}
                variant_id={p.variant_id}
              />
            ))}
          </div>
        )}

      </Container>
    </main>
  );
}

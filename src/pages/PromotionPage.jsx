import { useEffect, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { ArrowLeft, ArrowRight, PackageOpen, Tag } from "lucide-react";
import ProductCard from "../components/ui/ProductCard";
import { apiFetch } from "../services/api";
import { adaptProduct } from "../services/products";
import { useLang } from "../context/LanguageContext";
import { useLangPath } from "../hooks/useLangPath";
import { cacheGet, cacheSet } from "../services/cache";

const T = {
  en: {
    home:          "Home",
    promotions:    "Promotions",
    allPromotions: "All Offers",
    buy:           "Buy",
    get:           "Get",
    free:          "Free",
    products:      "products",
    noProducts:    "No products found for this promotion.",
    noPromotions:  "No promotions available right now.",
    viewOffer:     "View offer",
  },
  ar: {
    home:          "الرئيسية",
    promotions:    "العروض",
    allPromotions: "كل العروض",
    buy:           "اشتري",
    get:           "واحصل على",
    free:          "مجاناً",
    products:      "منتج",
    noProducts:    "لا توجد منتجات لهذا العرض.",
    noPromotions:  "لا توجد عروض متاحة حالياً.",
    viewOffer:     "عرض العرض",
  },
};

function SkeletonCard() {
  return (
    <div className="rounded-sm overflow-hidden border border-gray-100 bg-white">
      <div className="aspect-[3/4] bg-gray-100 animate-pulse" />
      <div className="p-4 space-y-2">
        <div className="h-3 bg-gray-100 rounded animate-pulse w-3/4" />
        <div className="h-3 bg-gray-100 rounded animate-pulse w-1/2" />
      </div>
    </div>
  );
}

function PromotionCatalogCard({ promotion, t, lang }) {
  const href = `/promotions/${encodeURIComponent(promotion.slug || promotion.id)}`;
  const Arrow = lang === "ar" ? ArrowLeft : ArrowRight;
  const title =
    promotion.name ||
    `${t.buy} ${promotion.buy_quantity} ${t.get} ${promotion.get_quantity} ${t.free}`;
  const totalProducts =
    (promotion.buy_products_count ?? 0) +
    (promotion.get_products_count ?? 0) +
    (promotion.gift_products_count ?? 0);

  return (
    <Link
      to={href}
      className="group block rounded-xl border border-gray-200 bg-white hover:border-brand/40 hover:shadow-sm transition-all overflow-hidden"
    >
      <div className="p-5 sm:p-6">
        <div className="inline-flex items-center gap-2 bg-brand/5 border border-brand/15 rounded-full px-3 py-1.5 mb-4">
          <Tag size={14} className="text-brand" />
          <span className="text-brand font-semibold text-xs">
            {t.buy} {promotion.buy_quantity} {t.get} {promotion.get_quantity} {t.free}
          </span>
        </div>

        <h2 className="text-lg font-bold text-gray-900 group-hover:text-brand transition-colors">
          {title}
        </h2>

        {promotion.description && (
          <p className="mt-2 text-sm text-gray-500 line-clamp-2">{promotion.description}</p>
        )}

        <div className="mt-5 flex items-center justify-between text-sm">
          <span className="text-gray-400">{totalProducts} {t.products}</span>
          <span className="inline-flex items-center gap-1.5 text-brand font-medium">
            {t.viewOffer}
            <Arrow size={15} className="transition-transform group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5" />
          </span>
        </div>
      </div>
    </Link>
  );
}

export default function PromotionPage() {
  const { lang } = useLang();
  const lp = useLangPath();
  const t = T[lang] || T.en;
  const [searchParams] = useSearchParams();
  const { idOrSlug } = useParams();

  // Support /promotions/:idOrSlug, /promotions?promotion=slug (legacy), and /promotions catalog
  const promotionSlugParam = searchParams.get("promotion");
  const paramKey = idOrSlug || promotionSlugParam;
  const isCatalogView = !paramKey;

  const cacheKey = isCatalogView
    ? `promotions_catalog_${lang}`
    : `promotion_${lang}_${paramKey}`;

  const [promotions, setPromotions] = useState(() => cacheGet(cacheKey)?.promotions ?? []);
  const [promotion, setPromotion]   = useState(() => cacheGet(cacheKey)?.promotion ?? null);
  const [products, setProducts]     = useState(() => cacheGet(cacheKey)?.products ?? []);
  const [loading, setLoading]       = useState(() => !cacheGet(cacheKey));
  const [error, setError]           = useState(null);
  const [prevKey, setPrevKey]       = useState(cacheKey);

  // Reset state when the promotion/lang key changes (render-time adjustment).
  if (prevKey !== cacheKey) {
    const cached = cacheGet(cacheKey);
    setPrevKey(cacheKey);
    setPromotions(cached?.promotions ?? []);
    setPromotion(cached?.promotion ?? null);
    setProducts(cached?.products ?? []);
    setLoading(!cached);
    setError(null);
  }

  useEffect(() => {
    let cancelled = false;

    (async () => {
      try {
        const listJson = await apiFetch("/promotions");
        if (cancelled) return;
        const list = Array.isArray(listJson?.data) ? listJson.data : [];
        setPromotions(list);

        if (isCatalogView) {
          cacheSet(cacheKey, { promotions: list }, 120000);
          return;
        }

        const found = list.find(
          (p) => String(p.id) === String(paramKey) || p.slug === paramKey
        );

        if (!found) {
          setError(new Error("Promotion not found"));
          return;
        }
        setPromotion(found);

        const productsPath =
          found.products_path || `/products?promotion=${encodeURIComponent(found.slug ?? paramKey)}`;
        const productsJson = await apiFetch(productsPath);
        if (cancelled) return;

        const items = productsJson?.data?.items ?? productsJson?.data ?? [];
        const adapted = Array.isArray(items) ? items.map(adaptProduct) : [];
        setProducts(adapted);

        cacheSet(cacheKey, { promotion: found, products: adapted }, 120000);
      } catch (err) {
        if (!cancelled) setError(err);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => { cancelled = true; };
  }, [cacheKey, isCatalogView, paramKey]);

  const pageTitle = isCatalogView
    ? t.allPromotions
    : promotion
      ? (promotion.name || `${t.buy} ${promotion.buy_quantity} ${t.get} ${promotion.get_quantity} ${t.free}`)
      : t.promotions;

  return (
    <main className="min-h-screen bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12">
        <nav className="text-sm text-gray-400 mb-6 flex items-center gap-2">
          <Link to={lp("/")} className="hover:text-brand transition-colors">{t.home}</Link>
          <span>/</span>
          {isCatalogView ? (
            <span className="text-gray-700">{t.promotions}</span>
          ) : (
            <>
              <Link to={lp("/promotions")} className="hover:text-brand transition-colors">{t.promotions}</Link>
              {promotion?.name && (
                <>
                  <span>/</span>
                  <span className="text-gray-700">{promotion.name}</span>
                </>
              )}
            </>
          )}
        </nav>

        <div className="mb-8">
          <h1 className="text-2xl md:text-3xl font-bold text-gray-900">
            {loading && !isCatalogView ? t.promotions : pageTitle}
          </h1>
          {!isCatalogView && promotion?.description && (
            <p className="mt-2 text-gray-500 text-sm max-w-2xl">{promotion.description}</p>
          )}
        </div>

        {isCatalogView ? (
          loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-5">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="rounded-xl border border-gray-100 bg-white p-6 space-y-3">
                  <div className="h-6 w-32 bg-gray-100 rounded-full animate-pulse" />
                  <div className="h-5 bg-gray-100 rounded animate-pulse w-3/4" />
                  <div className="h-4 bg-gray-100 rounded animate-pulse w-full" />
                  <div className="h-4 bg-gray-100 rounded animate-pulse w-1/2" />
                </div>
              ))}
            </div>
          ) : error ? (
            <div className="text-center py-32 text-red-400 text-sm">{error?.message || String(error)}</div>
          ) : promotions.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-5">
              {promotions.map((p) => (
                <PromotionCatalogCard key={p.id ?? p.slug} promotion={p} t={t} lang={lang} />
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center text-center py-32">
              <PackageOpen size={48} className="text-gray-300" />
              <p className="mt-4 text-gray-400 text-sm">{t.noPromotions}</p>
            </div>
          )
        ) : (
          <>
            {promotion && (
              <div className="mb-8 inline-flex items-center gap-3 bg-brand/5 border border-brand/20 rounded-lg px-5 py-3">
                <Tag size={20} className="text-brand" />
                <span className="text-brand font-semibold text-sm">
                  {t.buy} {promotion.buy_quantity} {t.get} {promotion.get_quantity} {t.free}
                </span>
              </div>
            )}

            {loading ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-5">
                {Array.from({ length: 8 }).map((_, i) => <SkeletonCard key={i} />)}
              </div>
            ) : error ? (
              <div className="text-center py-32 text-red-400 text-sm">{error?.message || String(error)}</div>
            ) : products.length > 0 ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-5">
                {products.map((p, i) => (
                  <div key={p.id} className="animate-card-in" style={{ animationDelay: `${Math.min(i, 16) * 35}ms` }}>
                    <ProductCard {...p} />
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center text-center py-32">
                <PackageOpen size={48} className="text-gray-300" />
                <p className="mt-4 text-gray-400 text-sm">{t.noProducts}</p>
              </div>
            )}
          </>
        )}
      </div>
    </main>
  );
}

import { Link } from "react-router-dom";
import { ShoppingCart } from "lucide-react";
import { useState } from "react";
import Container from "../ui/Container";
import Button from "../ui/Button";
import { useCart } from "../../context/CartContext";
import { useCurrency } from "../../context/CurrencyContext";
import { useProducts } from "../../hooks/useProducts";
import { useLang } from "../../context/LanguageContext";
import { useLangPath } from "../../hooks/useLangPath";
import Toast from "../ui/Toast";

const T = {
  en: { headingPre: "Skin Type", headingBold: "bundles", viewAll: "View All", addToCart: "Add to Cart" },
  ar: { headingPre: "باقات", headingBold: "حسب نوع البشرة", viewAll: "عرض الكل", addToCart: "أضف إلى السلة" },
};

const isDefaultImg = (url) => !url || url.includes("default.png");

/* ── Single bundle card ──────────────────────────────────────────────────── */
function BundleCard({ product, tr }) {
  const { addItem }     = useCart();
  const { formatPrice } = useCurrency();
  const [errorMsg, setErrorMsg] = useState(null);

  const {
    id,
    name,
    price,
    originalPrice,
    handle,
    badge,
    image,
    _raw,
  } = product;

  // Use raw thumbnail if adapter image is null
  const imgSrc = image || _raw?.thumbnail || null;

  // Link to product page
  const productTo  = `/products/${handle}`;
  // Link to category page
  const categoryTo = _raw?.category?.slug ? `/collections/${_raw.category.slug}` : "/collections";

  async function handleAddToCart(e) {
    e.preventDefault();
    const defaultVariant = _raw?.variants?.find((v) => v.is_default) ?? _raw?.variants?.[0];
    const vid = defaultVariant?.id || undefined;
    const result = await addItem({ variant_id: vid, product_id: id, quantity: 1 });
    if (result?.success === false) setErrorMsg(result.error);
  }

  return (
    <>
      <Toast message={errorMsg} type="error" onClose={() => setErrorMsg(null)} />
    <article className="snap-start flex-none w-[160px] xs:w-[180px] sm:w-[210px] md:w-[240px] flex flex-col">
      {/* Image area */}
      <div className="relative bg-white rounded-sm overflow-hidden border border-gray-100">
        {/* Badge */}
        {badge && (
          <span className="absolute top-2 left-2 z-10 bg-red-500 text-white text-[10px] font-bold px-2 py-0.5 uppercase tracking-wide">
            {badge}
          </span>
        )}

        <Link to={productTo}>
          <div className="w-full h-52 bg-white flex items-end justify-center pb-2 overflow-hidden">
            {imgSrc && !isDefaultImg(imgSrc) ? (
              <img
                src={imgSrc}
                alt={name}
                loading="lazy"
                className="max-h-full max-w-full object-contain hover:scale-105 transition-transform duration-500"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-gray-200 text-5xl font-serif select-none">
                {name.charAt(0)}
              </div>
            )}
          </div>
        </Link>
      </div>

      {/* Info */}
      <div className="pt-3 flex flex-col gap-1">
        {/* Category tag */}
        {_raw?.category && (
          <Link
            to={categoryTo}
            className="text-[10px] uppercase tracking-wider text-gray-400 hover:text-brand transition-colors"
          >
            {_raw.category.name}
          </Link>
        )}

        <Link
          to={productTo}
          className="text-[13px] font-medium text-[#c06060] hover:underline leading-snug line-clamp-2"
        >
          {name}
        </Link>

        <div className="flex items-center gap-2 mt-0.5">
          <span className="text-gray-900 font-bold text-sm">
            {formatPrice ? formatPrice(price) : `${price?.toFixed(2)}`}
          </span>
          {originalPrice && originalPrice > price && (
            <span className="text-gray-400 text-xs line-through">
              {formatPrice ? formatPrice(originalPrice) : `${originalPrice?.toFixed(2)}`}
            </span>
          )}
        </div>

        <button
          onClick={handleAddToCart}
          aria-label={`Add ${name} to cart`}
          className="mt-2 w-full flex items-center justify-center gap-2 bg-gray-900 hover:bg-brand text-white text-[11px] font-bold uppercase tracking-widest py-2.5 transition-colors duration-200"
        >
          <ShoppingCart size={13} aria-hidden="true" />
          {tr.addToCart}
        </button>
      </div>
    </article>
    </>
  );
}

/* ── Skeleton card ───────────────────────────────────────────────────────── */
function SkeletonCard() {
  return (
    <div className="snap-start flex-none w-[160px] sm:w-[210px] md:w-[240px] animate-pulse">
      <div className="h-52 bg-gray-100 rounded-sm border border-gray-100" />
      <div className="pt-3 space-y-2">
        <div className="h-2 w-16 bg-gray-100 rounded" />
        <div className="h-3 w-3/4 bg-gray-100 rounded" />
        <div className="h-3 w-1/3 bg-gray-100 rounded" />
        <div className="h-9 w-full bg-gray-100 rounded mt-2" />
      </div>
    </div>
  );
}

/* ── Main component ──────────────────────────────────────────────────────── */
export default function SkinTypeBundles() {
  // Fetch featured products — these become the "bundles"
  const { products, loading } = useProducts({ featured: 1 });
  const { lang } = useLang();
  const lp = useLangPath();
  const tr = T[lang] ?? T.ar;

  if (!loading && products.length === 0) return null;

  return (
    <section className="py-10 md:py-14">
      <Container>
        {/* Header */}
        <div className="mb-6">
          <h2 className="text-xl md:text-2xl font-normal text-gray-900">
            {tr.headingPre} <span className="font-bold">{tr.headingBold}</span>
          </h2>
        </div>

        {/* Cards row */}
        <div
          className="flex gap-3 sm:gap-4 overflow-x-auto snap-x snap-mandatory hide-scrollbar pb-2"
          style={{ touchAction: "pan-x pan-y" }}
        >
          {loading
            ? Array.from({ length: 5 }).map((_, i) => <SkeletonCard key={i} />)
            : products.map((p) => <BundleCard key={p.id} product={p} tr={tr} />)
          }
        </div>

        {/* View all */}
        <div className="mt-8 flex justify-center">
          <Button as={Link} to={lp("/collections")} variant="outline" size="md">
            {tr.viewAll}
          </Button>
        </div>
      </Container>
    </section>
  );
}

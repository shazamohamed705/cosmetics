import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useLang } from "../../context/LanguageContext";

/* ── Direct endpoint ── */
const PRODUCTS_API = "https://mayysa.com/api/products";

function useDiscountedProducts(discountLimit, skip = false) {
  const { lang } = useLang();
  const [products, setProducts] = useState([]);
  const [loading,  setLoading]  = useState(!skip);

  useEffect(() => {
    if (skip) { setProducts([]); setLoading(false); return; }

    let cancelled = false;
    setLoading(true);
    setProducts([]);

    const params = new URLSearchParams({ per_page: "20" });
    if (discountLimit) params.set("min_discount", "1");
    else               params.set("is_popular", "1");

    fetch(`${PRODUCTS_API}?${params}`, {
      headers: { Accept: "application/json", "Accept-Language": lang },
    })
      .then(r => r.json())
      .then(json => {
        if (cancelled) return;
        const items = json?.data?.items ?? (Array.isArray(json?.data) ? json.data : []);
        setProducts(items);
      })
      .catch(() => { if (!cancelled) setProducts([]); })
      .finally(() => { if (!cancelled) setLoading(false); });

    return () => { cancelled = true; };
  }, [lang, skip, discountLimit]);

  return { products, loading };
}

/* ── Slideshow hook — cycles through images every N seconds ── */
function useSlideshow(images, interval = 3000) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    setIndex(0);
    if (images.length <= 1) return;
    const timer = setInterval(() => {
      setIndex(i => (i + 1) % images.length);
    }, interval);
    return () => clearInterval(timer);
  }, [images, interval]);

  return images[index] ?? null;
}

/* ── Scrolling ticker keywords ── */
const TICKER_WORDS = [
  "KERATIN POWER", "ARGAN NOURISHMENT", "DAMAGE REPAIR",
  "SILKY FINISH", "PROFESSIONAL CARE", "DAILY PROTECTION",
  "SALON RESULTS", "DEEP CONDITIONING", "FRIZZ CONTROL",
];

function resolveProductImage(raw) {
  if (!raw) return null;
  const candidates = [
    raw.thumbnail, raw.image, raw.image_url, raw.main_image, raw.featured_image,
    (raw.variants?.find(v => v.is_default) ?? raw.variants?.[0])?.images?.[0]?.image,
    (raw.variants?.find(v => v.is_default) ?? raw.variants?.[0])?.images?.[0]?.url,
    raw.images?.[0]?.image, raw.images?.[0]?.url,
    raw.media?.[0]?.original_url, raw.media?.[0]?.url,
  ];
  for (const v of candidates) {
    if (typeof v === "string" && v.trim()) return v.trim();
  }
  return null;
}

const isDefaultImg = (url) =>
  !url || url.includes("default.png") || url.includes("default.");

export default function PromoBanner({
  headline,
  subheadline,
  ctaLabel,
  ctaPath,
  discountLimit,
  offerItems = [],
  offerImage = null,
}) {
  const tickers = [...TICKER_WORDS, ...TICKER_WORDS];
  const hasRealOfferImage = !isDefaultImg(offerImage);

  // Only fetch products when there's NO real offer image
  const { products: fetchedProducts, loading } = useDiscountedProducts(
    discountLimit,
    hasRealOfferImage // skip = true when we have a real image
  );

  // Build product images for slideshow (only used when no offer image)
  const productImages = (() => {
    if (hasRealOfferImage) return [];
    if (loading) return [];
    if (offerItems.length > 0) return offerItems.map(resolveProductImage).filter(Boolean);
    return fetchedProducts.map(resolveProductImage).filter(Boolean);
  })();

  // Slideshow cycles through product images
  const slideshowImage = useSlideshow(productImages, 2500);

  // The image shown in the left panel
  const displayImage = hasRealOfferImage ? offerImage : slideshowImage;

  const resolvedCtaPath  = ctaPath  || "/products";
  const resolvedCtaLabel = ctaLabel || "View All Products";

  return (
    <section id="promo-banner" aria-label="Promotional banner">

      {/* ── Split Banner ── */}
      <div className="flex flex-col md:flex-row">

        {/* Left — image panel */}
        {displayImage && (
          <div
            className="flex-1 relative overflow-hidden min-h-[220px] md:min-h-[340px]"
            style={{ backgroundColor: "#e8d9c4" }}
          >
            {/* crossfade between slides */}
            {(hasRealOfferImage ? [offerImage] : productImages).map((src, i) => (
              <img
                key={src}
                src={src}
                alt={headline || "Promotional product"}
                className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-700
                  ${src === displayImage ? "opacity-100 z-10" : "opacity-0 z-0"}`}
                loading={i === 0 ? "eager" : "lazy"}
              />
            ))}
          </div>
        )}

        {/* Right — dark copy panel */}
        <div
          className="flex-1 flex flex-col items-start justify-center px-6 sm:px-10 py-8 md:py-12 gap-4"
          style={{ backgroundColor: "#1a1a1a" }}
        >
          {resolvedCtaLabel && (
            <span className="inline-block bg-brand text-white text-xs font-bold px-3 py-1 rounded-full tracking-wide">
              {resolvedCtaLabel}
            </span>
          )}

          <h2 className="font-serif text-xl sm:text-2xl md:text-3xl font-semibold text-white leading-snug max-w-xs">
            {headline || "Exclusive Deals & Offers"}
          </h2>

          {subheadline && (
            <p className="text-sm text-gray-300 leading-relaxed max-w-sm">
              {subheadline}
            </p>
          )}

          <Link
            to={resolvedCtaPath}
            className="mt-1 inline-block border border-white text-white text-sm font-medium px-6 sm:px-7 py-2.5 rounded-full hover:bg-white hover:text-gray-900 transition-colors duration-200"
          >
            {resolvedCtaLabel}
          </Link>

          {/* Dot indicators — only shown in slideshow mode */}
          {!hasRealOfferImage && productImages.length > 1 && (
            <div className="flex gap-1.5 mt-2">
              {productImages.map((src) => (
                <span
                  key={src}
                  className={`w-1.5 h-1.5 rounded-full transition-all duration-300
                    ${src === displayImage ? "bg-white w-4" : "bg-white/40"}`}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* ── Scrolling Ticker ── */}
      <div className="bg-gray-900 py-2.5 overflow-hidden">
        <div className="animate-marquee whitespace-nowrap">
          {tickers.map((word, i) => (
            <span key={i} className="inline-flex items-center gap-3 text-white text-[11px] font-semibold tracking-[0.15em] uppercase mx-6">
              <span className="text-brand text-base leading-none">✦</span>
              {word}
            </span>
          ))}
        </div>
      </div>

    </section>
  );
}

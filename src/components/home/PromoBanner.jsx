import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useLang } from "../../context/LanguageContext";
import { useLangPath } from "../../hooks/useLangPath";

const PRODUCTS_API = "https://mayysa.com/api/products";

function useDiscountedProducts(discountLimit, skip = false) {
  const { lang } = useLang();
  const [products, setProducts] = useState([]);
  const [loading,  setLoading]  = useState(!skip);

  useEffect(() => {
    if (skip) { setProducts([]); setLoading(false); return; }
    let cancelled = false;
    setLoading(true);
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

function useSlideshow(images, interval = 3500) {
  const [index, setIndex] = useState(0);
  useEffect(() => {
    setIndex(0);
    if (images.length <= 1) return;
    const timer = setInterval(() => setIndex(i => (i + 1) % images.length), interval);
    return () => clearInterval(timer);
  }, [images, interval]);
  return { current: images[index] ?? null, index };
}

function resolveProductImage(raw) {
  if (!raw) return null;
  const candidates = [
    raw.thumbnail, raw.image, raw.image_url, raw.main_image, raw.featured_image,
    (raw.variants?.find(v => v.is_default) ?? raw.variants?.[0])?.images?.[0]?.image,
    raw.images?.[0]?.image, raw.images?.[0]?.url,
    raw.media?.[0]?.original_url,
  ];
  for (const v of candidates) {
    if (typeof v === "string" && v.trim()) return v.trim();
  }
  return null;
}

const isDefaultImg = (url) => !url || url.includes("default.png") || url.includes("default.");

/** Wrap numbers+percent in ltr span to prevent RTL reversal */
function FixedNumbers({ text }) {
  if (!text) return null;
  // Match: number optionally followed by % or ٪ (with optional space)
  const parts = text.split(/(\d[\d.,]*\s*[%٪]?)/g);
  return (
    <>
      {parts.map((part, i) =>
        /\d/.test(part)
          ? <span key={i} dir="ltr" style={{ unicodeBidi: "embed", display: "inline-block" }}>{part}</span>
          : part
      )}
    </>
  );
}

export default function PromoBanner({
  headline, subheadline, ctaLabel, ctaPath,
  discountLimit, offerItems = [], offerImage = null,
}) {
  const { lang } = useLang();
  const lp = useLangPath();
  const isAr = lang === "ar";
  const hasRealOfferImage = !isDefaultImg(offerImage);

  // ── Scroll-triggered animation ──
  const sectionRef = useRef(null);
  const [vis, setVis] = useState(false);
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => { setVis(entry.isIntersecting); },
      { threshold: 0.15 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  const { products: fetchedProducts, loading } = useDiscountedProducts(
    discountLimit, hasRealOfferImage
  );

  const productImages = (() => {
    if (hasRealOfferImage) return [offerImage];
    if (loading) return [];
    if (offerItems.length > 0) return offerItems.map(resolveProductImage).filter(Boolean);
    return fetchedProducts.map(resolveProductImage).filter(Boolean);
  })();

  const { current: displayImage, index: activeIdx } = useSlideshow(productImages, 3500);

  const resolvedCtaPath  = ctaPath  || "/products";
  const resolvedCtaLabel = ctaLabel || (isAr ? "عرض العروض" : "View All Offers");

  if (!displayImage && !headline) return null;

  return (
    <section id="promo-banner" aria-label="Promotional banner" className="relative overflow-hidden">

      {/* ── Full-width image ── */}
      <div ref={sectionRef} className="relative w-full h-[320px] sm:h-[400px] md:h-[480px] lg:h-[520px] overflow-hidden bg-stone-200">
        {productImages.map((src, i) => (
          <img
            key={src}
            src={src}
            alt={headline || "Promotional"}
            className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-1000
              ${i === activeIdx ? "opacity-100 z-10 animate-ken-burns" : "opacity-0 z-0"}`}
            loading={i === 0 ? "eager" : "lazy"}
          />
        ))}

        {/* Dark gradient overlay — starts from text side, fades toward opposite side */}
        <div
          className="absolute inset-0 z-20 pointer-events-none"
          style={{
            background: isAr
              ? "linear-gradient(to left, rgba(0,0,0,0.70) 0%, rgba(0,0,0,0.45) 25%, rgba(0,0,0,0.10) 60%, transparent 80%)"
              : "linear-gradient(to right, rgba(0,0,0,0.70) 0%, rgba(0,0,0,0.45) 25%, rgba(0,0,0,0.10) 60%, transparent 80%)",
          }}
        />

        {/* ── Text content ── */}
        <div className={`absolute inset-y-0 z-30 flex flex-col justify-center
          ${isAr ? "right-0 pr-10 sm:pr-20 md:pr-32 text-right" : "left-0 pl-8 sm:pl-14 md:pl-20 text-left"}
        `} style={{ maxWidth: "580px" }} dir={isAr ? "rtl" : "ltr"}>

          {/* Eyebrow */}
          {resolvedCtaLabel && (
            <span
              className={`inline-block mb-4 text-xs font-semibold tracking-[0.2em] uppercase text-white/70
                transition-all duration-500 ${vis ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6"}`}
              style={{ transitionDelay: "0ms" }}
            >
              {resolvedCtaLabel}
            </span>
          )}

          {/* Headline */}
          <h2
            className={`font-serif text-3xl sm:text-4xl md:text-5xl font-semibold text-white leading-tight
              transition-all duration-600 ${vis ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"}`}
            style={{ transitionDelay: "100ms" }}
          >
            <FixedNumbers text={headline || (isAr ? "عروض حصرية" : "Exclusive Offers")} />
          </h2>

          {/* Divider line */}
          <div
            className={`mt-4 mb-4 h-px bg-white/50 transition-all duration-500
              ${isAr ? "mr-0 ml-auto" : ""}
              ${vis ? "opacity-100 w-12" : "opacity-0 w-0"}`}
            style={{ transitionDelay: "200ms" }}
          />

          {/* Subheadline */}
          {subheadline && (
            <p
              className={`text-sm sm:text-base text-white/80 leading-relaxed max-w-sm
                transition-all duration-500 ${vis ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6"}`}
              style={{ transitionDelay: "250ms" }}
            >
              <FixedNumbers text={subheadline} />
            </p>
          )}

          {/* CTA */}
          <Link
            to={lp(resolvedCtaPath)}
            className={`mt-6 inline-flex items-center gap-2 self-start
              border border-white/80 text-white text-xs font-semibold
              uppercase tracking-[0.15em] px-7 py-3
              hover:bg-white hover:text-gray-900
              transition-all duration-300
              ${vis ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6"}`}
            style={{ transitionDelay: "350ms" }}
          >
            {isAr ? "اكتشف العروض" : "Explore Collection"}
          </Link>
        </div>

        {/* Dot indicators */}
        {productImages.length > 1 && (
          <div className="absolute bottom-5 left-1/2 -translate-x-1/2 z-30 flex gap-2">
            {productImages.map((_, i) => (
              <span
                key={i}
                className={`block rounded-full transition-all duration-300
                  ${i === activeIdx ? "w-6 h-1.5 bg-white" : "w-1.5 h-1.5 bg-white/40"}`}
              />
            ))}
          </div>
        )}
      </div>

    </section>
  );
}

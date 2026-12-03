import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useLang } from "../../context/LanguageContext";

const T = {
  en: { heading: "Shop by Brand" },
  ar: { heading: "تسوق حسب الماركة" },
};

/**
 * Brands — "Shop by Brand" infinite horizontal marquee.
 * Fetches from /company/partners via useBrands hook (passed as prop from Home).
 *
 * Props: { brands: [{ id, slug, name, logo, image, is_active }], loading?: boolean }
 */

/* Styled text logo fallback when no real image is available */
const BRAND_STYLES = {
  default:        "font-sans font-bold tracking-[0.18em] text-gray-700 text-xl uppercase",
  "Cetaphil":     "font-sans font-extrabold tracking-wider text-[#007B5E] text-xl uppercase",
  "The Ordinary": "font-sans font-semibold tracking-[0.25em] text-gray-800 text-lg uppercase",
  "Garnier":      "font-sans font-extrabold text-[#78BE20] text-xl uppercase tracking-wide",
  "L'Oréal":     "font-serif italic font-bold text-gray-900 text-2xl",
  "Neutrogena":   "font-sans font-extrabold text-[#0057A8] text-xl uppercase tracking-tight",
  "Bioderma":     "font-sans font-black text-[#8B1A1A] text-xl uppercase tracking-widest",
  "CeraVe":       "font-sans font-black tracking-tight text-[#003087] text-2xl uppercase",
  "Laneige":      "font-serif font-bold tracking-[0.14em] text-gray-700 text-xl",
  "Medicube":     "font-sans font-extrabold text-gray-900 text-xl uppercase tracking-wide",
  "Purito":       "font-sans font-bold italic text-[#5f7a61] text-xl uppercase",
};

function BrandLogo({ brand }) {
  const cls    = BRAND_STYLES[brand.name] || BRAND_STYLES.default;
  const to     = brand.to || (brand.id ? `/brands/${brand.id}` : `/collections/brands/${brand.slug || brand.name.toLowerCase().replace(/\s+/g, "-")}`);

  // Prefer logo field, fall back to image; skip default.png placeholders
  const imgSrc        = brand.logo || brand.image || null;
  const hasRealImage  = imgSrc && !imgSrc.includes("default.png");

  return (
    <Link
      to={to}
      className="
        group flex items-center justify-center
        min-w-[180px] h-24 px-8
        transition-all duration-300
      "
      aria-label={`Shop ${brand.name}`}
    >
      {hasRealImage ? (
        <img
          src={imgSrc}
          alt={brand.name}
          className="max-h-28 max-w-[200px] w-auto h-auto object-contain transition-transform duration-300 group-hover:scale-110"
          loading="lazy"
        />
      ) : (
        <span className={`${cls} group-hover:text-brand transition-colors duration-300 whitespace-nowrap`}>
          {brand.name}
        </span>
      )}
    </Link>
  );
}

export default function Brands({ brands = [], loading = false }) {
  const sectionRef  = useRef(null);
  const [vis, setVis] = useState(false);
  const { lang } = useLang();
  const tr = T[lang] ?? T.ar;

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    // Fire immediately if already in viewport (common after async fetch completes)
    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight) {
      setVis(true);
      return;
    }
    const obs = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) { setVis(true); obs.disconnect(); } },
      { threshold: 0.05 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [loading]); // re-run after loading finishes so ref is attached

  /* ── Skeleton while fetching ──────────────────────────── */
  if (loading) {
    return (
      <section id="brands" className="py-12 md:py-16 bg-white border-t border-gray-100">
        <div className="text-center mb-6">
          <h2 className="font-serif text-2xl md:text-3xl font-semibold text-gray-900">
            {tr.heading}
          </h2>
        </div>
        <div className="flex gap-6 overflow-hidden px-8">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="flex-none min-w-[160px] h-20 rounded-lg bg-gray-100 animate-pulse" />
          ))}
        </div>
      </section>
    );
  }

  /* Nothing returned from API */
  if (!brands.length) return null;

  /* ── Live section ─────────────────────────────────────── */
  return (
    <section
      id="brands"
      ref={sectionRef}
      className="py-12 md:py-16 bg-white border-t border-gray-100"
    >
      {/* Heading */}
      <div
        className={`text-center mb-6 ${vis ? "animate-fade-up" : "opacity-0"}`}
        style={{ animationDelay: "0ms" }}
      >
        <h2 className="font-serif text-2xl md:text-3xl font-semibold text-gray-900">
          {tr.heading}
        </h2>
      </div>

      {/* Marquee — edge fades via CSS mask */}
      <div
        className={`relative overflow-hidden ${vis ? "animate-fade-up" : "opacity-0"}`}
        dir="ltr"
        style={{
          animationDelay: "100ms",
          maskImage: "linear-gradient(to right, transparent 0%, black 8%, black 92%, transparent 100%)",
          WebkitMaskImage: "linear-gradient(to right, transparent 0%, black 8%, black 92%, transparent 100%)",
        }}
      >
        <div className="animate-brand-scroll">
          {/* Track A */}
          {brands.map((b) => <BrandLogo key={`a-${b.id}`} brand={b} />)}
          <span className="flex items-center px-4 text-brand-300 text-xl select-none">✦</span>

          {/* Track B — mirror for seamless loop */}
          {brands.map((b) => <BrandLogo key={`b-${b.id}`} brand={b} />)}
          <span className="flex items-center px-4 text-brand-300 text-xl select-none">✦</span>
        </div>
      </div>
    </section>
  );
}

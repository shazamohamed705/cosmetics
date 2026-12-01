import { Suspense, lazy, useEffect, useRef, useState } from "react";
import HeroBanner         from "../components/home/HeroBanner";
import SubAnnouncementBar from "../components/layout/SubAnnouncementBar";
import ShopByConcern      from "../components/home/ShopByConcern";
import ProductTabs        from "../components/home/ProductTabs";
import TrustBar           from "../components/home/TrustBar";
import Brands             from "../components/home/Brands";
import BestSellers        from "../components/home/BestSellers";

// Below-fold: code-split to reduce initial bundle and defer work
const FeaturedCategories = lazy(() => import("../components/home/FeaturedCategories"));
const CategoryShelf      = lazy(() => import("../components/home/CategoryShelf"));
const SkinTypeBundles    = lazy(() => import("../components/home/SkinTypeBundles"));
const PromoBanner        = lazy(() => import("../components/home/PromoBanner"));
const SocialProof        = lazy(() => import("../components/home/SocialProof"));
const BlogSection        = lazy(() => import("../components/home/BlogSection"));
const Newsletter         = lazy(() => import("../components/home/Newsletter"));
const ShopBySkinType     = lazy(() => import("../components/home/ShopBySkinType"));

import { heroBanner }  from "../data/home";
import { useSlider }   from "../hooks/useSlider";
import { useBrands }   from "../hooks/useBrands";
import { useOffers }   from "../hooks/useOffers";
import { useLang }     from "../context/LanguageContext";

const LABELS = {
  en: "View all offers",
  ar: "عرض جميع العروض",
};

/** Mount children only when near the viewport to avoid firing all API calls on first paint. */
function LazyMount({ children, minHeight = 120, rootMargin = "400px 0px" }) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || visible) return;
    // Already in view (e.g. short page / large viewport)
    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight + 400) { setVisible(true); return; }
    const obs = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) { setVisible(true); obs.disconnect(); } },
      { rootMargin }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [visible]);

  return <div ref={ref} style={!visible ? { minHeight } : undefined}>{visible ? <Suspense fallback={null}>{children}</Suspense> : null}</div>;
}

export default function Home() {
  const { slides, loading: slidesLoading } = useSlider();
  const { brands, loading: brandsLoading } = useBrands({ activeOnly: true });
  const { offer }                          = useOffers();
  const { lang }                           = useLang();

  // Special offer fields from API
  const ctaLabel      = offer?.button_text        ?? LABELS[lang] ?? LABELS.ar;
  const discountLimit = offer?.discount_limit     || null;
  const ctaPath       = offer?.view_all_offers_url || "/offers";
  const headline      = offer?.heading_title    || null;
  const subhead       = offer?.description      || null;
  const offerItems    = offer?.items            ?? [];
  const offerImage    = offer?.image            || null;

  return (
    <main id="main-content" tabIndex={-1}>
      <HeroBanner         slides={slides} loading={slidesLoading} />
      <SubAnnouncementBar />
      <ProductTabs />
      <TrustBar />
      <Brands             brands={brands} loading={brandsLoading} />
      <BestSellers        />
      {/* <ShopByConcern /> */}
      <LazyMount minHeight={320}><FeaturedCategories /></LazyMount>
      <LazyMount minHeight={480}><CategoryShelf /></LazyMount>
      <LazyMount minHeight={320}><SkinTypeBundles /></LazyMount>
      <LazyMount minHeight={320}><ShopBySkinType /></LazyMount>
      <LazyMount minHeight={320}><SocialProof /></LazyMount>
      <LazyMount minHeight={280}>
        <PromoBanner
          headline={headline}
          subheadline={subhead}
          ctaLabel={ctaLabel}
          ctaPath={ctaPath}
          discountLimit={discountLimit}
          offerItems={offerItems}
          offerImage={offerImage}
        />
      </LazyMount>
      <LazyMount minHeight={80}><TrustBar /></LazyMount>
      <LazyMount minHeight={320}><BlogSection /></LazyMount>
      <LazyMount minHeight={200}><Newsletter /></LazyMount>
    </main>
  );
}
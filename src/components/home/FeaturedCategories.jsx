import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import useEmblaCarousel from "embla-carousel-react";
import AutoScroll from "embla-carousel-auto-scroll";
import Container from "../ui/Container";
import SectionTitle from "../ui/SectionTitle";
import { useRootCategories } from "../../hooks/useRootCategories";
import { useProducts } from "../../hooks/useProducts";
import { useLang } from "../../context/LanguageContext";

const T = {
  en: { heading: "Shop By Category", shopNow: "Shop Now", products: "Products" },
  ar: { heading: "تسوق حسب الفئة",  shopNow: "تسوق الآن", products: "منتج" },
};

const isDefaultImg = (url) => !url || url.includes("default.png");

/* ── Category card ───────────────────────────────────────────────────────── */
function CategoryCard({ cat }) {
  const to = `/collections/${cat.slug}`;
  const { lang } = useLang();
  const tr  = T[lang] ?? T.ar;
  const rtl = lang === "ar";

  const { meta } = useProducts({ category_id: cat.id, per_page: 1 });
  const totalProducts = meta?.total ?? 0;
  const hasImg = !isDefaultImg(cat.image);

  return (
    /* slide wrapper — Embla moves this, NO transition here */
    <div className="flex-none min-w-0 ps-3 sm:ps-4 w-[172px] xs:w-[197px] sm:w-[226px] md:w-[256px]">
      {/* card — hover effects live here only */}
      <Link
        to={to}
        className="
          group relative block
          rounded-2xl overflow-hidden
          shadow-sm hover:shadow-xl
          transition-shadow duration-300 ease-out
          focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand
        "
        style={{ aspectRatio: "3/4" }}
      >
        {/* Background image */}
        {hasImg ? (
          <img
            src={cat.image}
            alt={cat.name}
            loading="lazy"
            className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div
            className="absolute inset-0"
            style={{ background: "linear-gradient(135deg,#f5ede2,#e8d9c4)" }}
          />
        )}

        {/* Gradient overlay */}
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(to top, rgba(0,0,0,0.72) 0%, rgba(0,0,0,0.28) 50%, rgba(0,0,0,0.04) 100%)",
          }}
        />

        {/* Top pill — product count */}
        {totalProducts > 0 && (
          <span className="absolute top-3 start-3 text-[10px] font-semibold tracking-wide bg-white/20 backdrop-blur-sm text-white px-2 py-0.5 rounded-full">
            {totalProducts} {tr.products}
          </span>
        )}

        {/* Bottom content */}
        <div className="absolute bottom-0 inset-x-0 p-4 flex flex-col gap-2.5" dir={rtl ? "rtl" : "ltr"}>
          <h3 className="text-white font-semibold text-sm sm:text-base leading-snug capitalize drop-shadow-sm">
            {cat.name}
          </h3>
          <span className="inline-flex items-center gap-1.5 self-start text-[11px] sm:text-xs font-semibold uppercase tracking-widest text-white bg-white/20 hover:bg-white/35 backdrop-blur-sm border border-white/30 px-3 py-1.5 rounded-full opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300">
            {tr.shopNow}
            <ArrowRight size={12} className={rtl ? "rotate-180" : ""} aria-hidden="true" />
          </span>
        </div>
      </Link>
    </div>
  );
}

/* ── Skeleton ────────────────────────────────────────────────────────────── */
function SkeletonCard() {
  return (
    <div className="flex-none min-w-0 ps-3 sm:ps-4 w-[172px] xs:w-[197px] sm:w-[226px] md:w-[256px]">
      <div className="aspect-[3/4] rounded-2xl bg-gray-100 animate-pulse" />
    </div>
  );
}

/* ── Main component ──────────────────────────────────────────────────────── */
export default function FeaturedCategories() {
  const { categories, loading } = useRootCategories();
  const { lang } = useLang();
  const tr  = T[lang] ?? T.ar;
  const rtl = lang === "ar";

  // Duplicate slides if too few for seamless loop
  const slides =
    !loading && categories.length > 0 && categories.length < 8
      ? [...categories, ...categories, ...categories]
      : categories;

  const [emblaRef] = useEmblaCarousel(
    {
      loop: true,
      direction: rtl ? "rtl" : "ltr",
      dragFree: true,
      align: "start",
    },
    [AutoScroll({ speed: 1.5, stopOnInteraction: false, stopOnMouseEnter: true })]
  );

  return (
    <section id="categories" className="py-10 md:py-16">
      <Container>
        <SectionTitle title={tr.heading} />

        {/* no gap on flex container — spacing handled by ps-* on each slide */}
        <div className="overflow-hidden" ref={emblaRef} dir={rtl ? "rtl" : "ltr"}>
          <div className="flex touch-pan-y -ms-3 sm:-ms-4">
            {loading
              ? Array.from({ length: 5 }).map((_, i) => <SkeletonCard key={i} />)
              : slides.map((cat, i) => <CategoryCard key={`${cat.id}-${i}`} cat={cat} />)
            }
          </div>
        </div>
      </Container>
    </section>
  );
}

import { useState, useRef, useCallback, useEffect } from "react";
import { Link } from "react-router-dom";
import { Star, ChevronLeft, ChevronRight, Play, X } from "lucide-react";
import Container from "../ui/Container";
import { useHomeTitles } from "../../hooks/useHomeTitles";
import { useRealMoments } from "../../hooks/useRealMoments";
import { useLang } from "../../context/LanguageContext";
import { useLangPath } from "../../hooks/useLangPath";
import { fetchHomepageReviews } from "../../services/reviews";
import { SITE_CONFIG } from "../../config/site";

const T = {
  en: {
    customerResultsEyebrow: "Customer Results",
    customerResultsHeading: "Real People. Real Results.",
    customerResultsSub:     "See how our customers transformed their skin.",
    sharedBy:               "Shared by our amazing community.",
    reviewsEyebrow:         "What Our Customers Say",
    reviewsHeading:         "Rated 4.8/5 by Thousands of Happy Customers",
    reviewsCta:             "See Why Thousands Trust Mayysa →",
  },
  ar: {
    customerResultsEyebrow: "نتائج العملاء",
    customerResultsHeading: "أشخاص حقيقيون. نتائج حقيقية.",
    customerResultsSub:     "شاهد كيف حوّل عملاؤنا بشرتهم.",
    sharedBy:               "مشاركة من مجتمعنا الرائع.",
    reviewsEyebrow:         "ماذا يقول عملاؤنا",
    reviewsHeading:         "تقييم 4.8/5 من آلاف العملاء السعداء",
    reviewsCta:             "اكتشف لماذا يثق بنا الآلاف →",
  },
};

/* ══════════════════════════════════════════════════════════════════════════
   PART 1 — Before / After Slider
══════════════════════════════════════════════════════════════════════════ */

function BeforeAfterSlider({ before, after }) {
  const [pos, setPos] = useState(50);
  const containerRef  = useRef(null);
  const dragging      = useRef(false);

  function getPercent(clientX) {
    const rect = containerRef.current.getBoundingClientRect();
    return Math.min(100, Math.max(0, ((clientX - rect.left) / rect.width) * 100));
  }

  const onMove = useCallback((clientX) => {
    if (!dragging.current) return;
    setPos(getPercent(clientX));
  }, []);

  useEffect(() => {
    const mm = (e) => onMove(e.clientX);
    const tm = (e) => onMove(e.touches[0].clientX);
    const up  = () => { dragging.current = false; };
    window.addEventListener("mousemove", mm);
    window.addEventListener("mouseup",   up);
    window.addEventListener("touchmove", tm, { passive: false });
    window.addEventListener("touchend",  up);
    return () => {
      window.removeEventListener("mousemove", mm);
      window.removeEventListener("mouseup",   up);
      window.removeEventListener("touchmove", tm);
      window.removeEventListener("touchend",  up);
    };
  }, [onMove]);

  return (
    <div
      ref={containerRef}
      className="relative w-full h-full select-none overflow-hidden rounded-xl cursor-col-resize"
      onMouseDown={(e) => { dragging.current = true; setPos(getPercent(e.clientX)); }}
      onTouchStart={(e) => { dragging.current = true; setPos(getPercent(e.touches[0].clientX)); }}
    >
      {/* Before (clipped — shown on the right) */}
      <img src={before} alt="Before" className="absolute inset-0 w-full h-full object-cover" />
      {/* After (full — shown on the left, revealed by slider) */}
      <div className="absolute inset-0 overflow-hidden" style={{ width: `${pos}%` }}>
        <img src={after} alt="After" className="absolute inset-0 w-full h-full object-cover" style={{ width: `${10000 / pos}%`, maxWidth: "none" }} />
      </div>
      {/* Divider */}
      <div className="absolute top-0 bottom-0 w-[2px] bg-white shadow-md" style={{ left: `${pos}%`, transform: "translateX(-50%)" }}>
        <div className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-8 h-8 rounded-full bg-white shadow-lg border border-gray-200 flex items-center justify-center">
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <path d="M5 8H11M5 8L3 6M5 8L3 10M11 8L13 6M11 8L13 10" stroke="#666" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </div>
      </div>
      {/* Labels — After on left, Before on right */}
      <span className="absolute top-3 left-3 bg-black/60 text-white text-[10px] font-bold px-2 py-0.5 rounded uppercase tracking-wider">After</span>
      <span className="absolute top-3 right-3 bg-black/60 text-white text-[10px] font-bold px-2 py-0.5 rounded uppercase tracking-wider">Before</span>
    </div>
  );
}

function CustomerResults() {
  const { pairs, loading } = useHomeTitles();
  const [active, setActive] = useState(0);
  const { lang } = useLang();
  const tr = T[lang] ?? T.ar;

  // Reset active index when pairs load
  useEffect(() => {
    setActive(0);
  }, [pairs.length]);

  const item = pairs[active];

  return (
    <div className="py-16 md:py-20">
      <Container>
        {/* heading */}
        <div className="text-center mb-10">
          <p className="text-xs uppercase tracking-[0.2em] text-brand font-semibold mb-3">{tr.customerResultsEyebrow}</p>
          <h2 className="font-serif text-3xl md:text-4xl font-semibold text-gray-900">{tr.customerResultsHeading}</h2>
          <p className="mt-3 text-sm text-gray-500">{tr.customerResultsSub}</p>
        </div>

        {/* Loading skeleton */}
        {loading && (
          <div className="flex justify-center">
            <div className="w-full max-w-xs aspect-[3/4] rounded-xl bg-gray-100 animate-pulse" />
          </div>
        )}

        {/* Pairs loaded */}
        {!loading && pairs.length > 0 && item && (
          <div className="flex flex-col lg:flex-row gap-10 items-center justify-center">
            {/* slider */}
            <div className="w-full max-w-xs">
              <div className="w-full aspect-[3/4] rounded-xl overflow-hidden shadow-lg">
                <BeforeAfterSlider before={item.before} after={item.after} key={active} />
              </div>
            </div>

            {/* thumbnail switcher — only show if more than 1 pair */}
            {pairs.length > 1 && (
              <div className="flex lg:flex-col gap-3">
                {pairs.map((pair, i) => (
                  <button
                    key={pair.id}
                    onClick={() => setActive(i)}
                    className={`w-20 h-20 rounded-lg overflow-hidden border-2 transition-all ${
                      i === active ? "border-brand shadow-md scale-105" : "border-transparent opacity-60 hover:opacity-90"
                    }`}
                  >
                    <img src={pair.after} alt={`Result ${i + 1}`} className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {/* No data */}
        {!loading && pairs.length === 0 && null}
      </Container>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════════════════
   PART 2 — UGC / Real Moments Grid
══════════════════════════════════════════════════════════════════════════ */

/* ── Lightbox ───────────────────────────────────────────────────────────── */
function Lightbox({ items, startIndex, onClose }) {
  const [idx, setIdx] = useState(startIndex);
  const item = items[idx];

  // Close on Escape
  useEffect(() => {
    const fn = (e) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", fn);
    return () => window.removeEventListener("keydown", fn);
  }, [onClose]);

  if (!item) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center"
      onClick={onClose}
    >
      {/* Content */}
      <div
        className="relative max-w-3xl w-full mx-4"
        onClick={(e) => e.stopPropagation()}
      >
        {item.type === "video" ? (
          <video
            src={item.src}
            controls
            autoPlay
            className="w-full max-h-[80vh] rounded-xl object-contain"
          />
        ) : (
          <img
            src={item.src}
            alt=""
            className="w-full max-h-[80vh] rounded-xl object-contain"
          />
        )}

        {/* Close */}
        <button
          onClick={onClose}
          className="absolute -top-10 right-0 text-white/70 hover:text-white"
          aria-label="Close"
        >
          <X size={28} />
        </button>

        {/* Prev / Next */}
        {items.length > 1 && (
          <>
            <button
              onClick={() => setIdx((i) => (i - 1 + items.length) % items.length)}
              className="absolute left-2 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-black/50 text-white flex items-center justify-center hover:bg-black/80"
              aria-label="Previous"
            >
              <ChevronLeft size={20} />
            </button>
            <button
              onClick={() => setIdx((i) => (i + 1) % items.length)}
              className="absolute right-2 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-black/50 text-white flex items-center justify-center hover:bg-black/80"
              aria-label="Next"
            >
              <ChevronRight size={20} />
            </button>
          </>
        )}

        {/* Counter */}
        <p className="absolute -bottom-8 left-1/2 -translate-x-1/2 text-white/50 text-xs">
          {idx + 1} / {items.length}
        </p>
      </div>
    </div>
  );
}

function MediaThumb({ item, imgClassName, playSize = 16, playIconSize = 16 }) {
  if (item.type === "video") {
    return (
      <>
        <video
          src={`${item.src}#t=0.001`}
          className={imgClassName}
          muted
          playsInline
          preload="metadata"
        />
        <div className="absolute inset-0 bg-black/20 flex items-center justify-center">
          <div className={`${playSize === 10 ? "w-10 h-10" : "w-8 h-8"} rounded-full bg-white/80 flex items-center justify-center shadow-md`}>
            <Play size={playIconSize} className="text-gray-800 fill-gray-800 ml-0.5" />
          </div>
        </div>
      </>
    );
  }

  return (
    <img
      src={item.src}
      alt=""
      className={imgClassName}
      loading="lazy"
    />
  );
}

function RealMoments() {
  const { title, images, video, loading } = useRealMoments();
  const [lightboxIdx, setLightboxIdx] = useState(null);
  const { lang } = useLang();
  const tr = T[lang] ?? T.ar;

  // Build media items: images first, then video if exists
  const mediaItems = [
    ...images.map((src) => ({ type: "image", src })),
    ...(video ? [{ type: "video", src: video }] : []),
  ];

  // Skeleton
  if (loading) {
    return (
      <div className="py-10 md:py-14">
        <Container>
          <div className="text-center mb-8">
            <div className="h-7 w-64 bg-gray-200 rounded animate-pulse mx-auto" />
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className={`bg-gray-200 rounded-xl animate-pulse ${i < 2 ? "aspect-[3/4]" : "aspect-square"}`} />
            ))}
          </div>
        </Container>
      </div>
    );
  }

  if (!loading && !mediaItems.length) return null;

  // Layout: first 2 items tall (3/4), rest square
  const [first, second, ...rest] = mediaItems;

  return (
    <div className="py-10 md:py-14">
      <Container>
        <div className="text-center mb-8">
          <h2 className="font-serif text-2xl md:text-3xl font-semibold text-gray-900">{title}</h2>
          <p className="mt-2 text-sm text-gray-500">{tr.sharedBy}</p>
        </div>

        <div className="grid grid-cols-2 md:flex md:gap-3 md:h-[360px] gap-2">

          {/* First tall item */}
          {first && (
            <div
              className="md:flex-none md:w-[28%] md:h-full aspect-[3/4] md:aspect-auto rounded-xl overflow-hidden bg-gray-100 group cursor-pointer relative"
              onClick={() => setLightboxIdx(0)}
            >
              <MediaThumb
                item={first}
                imgClassName="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                playSize={10}
                playIconSize={16}
              />
            </div>
          )}

          {/* Second tall item */}
          {second && (
            <div
              className="relative md:flex-none md:w-[28%] md:h-full aspect-[3/4] md:aspect-auto rounded-xl overflow-hidden bg-gray-100 group cursor-pointer"
              onClick={() => setLightboxIdx(1)}
            >
              <MediaThumb
                item={second}
                imgClassName="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                playSize={10}
                playIconSize={16}
              />
            </div>
          )}

          {/* Remaining items in 2x2 grid */}
          {rest.length > 0 && (
            <div className="contents md:flex-1 md:grid md:grid-cols-2 md:grid-rows-2 md:gap-3">
              {rest.slice(0, 4).map((item, i) => (
                <div
                  key={i}
                  className="aspect-square md:aspect-auto rounded-xl overflow-hidden bg-gray-100 group cursor-pointer relative"
                  onClick={() => setLightboxIdx(i + 2)}
                >
                  <MediaThumb
                    item={item}
                    imgClassName="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    playSize={8}
                    playIconSize={13}
                  />
                </div>
              ))}
            </div>
          )}

        </div>
      </Container>

      {/* Lightbox */}
      {lightboxIdx !== null && (
        <Lightbox
          items={mediaItems}
          startIndex={lightboxIdx}
          onClose={() => setLightboxIdx(null)}
        />
      )}
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════════════════
   PART 3 — Reviews Carousel (real API data)
══════════════════════════════════════════════════════════════════════════ */

function ReviewCardCarousel({ r }) {
  const name = r.customer_name
    ?? r._displayName
    ?? (r.user?.first_name ? `${r.user.first_name} ${r.user.last_name ?? ""}`.trim() : null)
    ?? r.name
    ?? "Anonymous";
  const rating  = Number(r.rating ?? 5);
  const comment = r.comment ?? r.text ?? "";

  return (
    <article className="snap-start shrink-0 w-[260px] sm:w-[280px] md:w-auto
      bg-white rounded-2xl p-4 sm:p-5 shadow-md border border-gray-300 flex flex-col gap-3">
      <div className="flex gap-1">
        {Array.from({ length: 5 }).map((_, i) => (
          <Star key={i} size={14} className={i < rating ? "fill-amber-400 text-amber-400" : "fill-gray-200 text-gray-200"} />
        ))}
      </div>
      <p className="text-sm italic text-gray-700 flex-1">"{comment}"</p>
      <div className="flex items-center gap-3 pt-2 border-t border-gray-100">
        <div className="w-9 h-9 rounded-full bg-brand/20 flex items-center justify-center shrink-0">
          <span className="text-brand font-bold text-sm">{name.charAt(0).toUpperCase()}</span>
        </div>
        <div>
          <p className="text-sm font-semibold text-gray-900">{name}</p>
        </div>
      </div>
    </article>
  );
}

function ReviewsCarousel() {
  const VISIBLE = 4;
  const [start, setStart]   = useState(0);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const { lang } = useLang();
  const lp = useLangPath();
  const tr = T[lang] ?? T.ar;

  useEffect(() => {
    async function load() {
      try {
        const items = await fetchHomepageReviews(SITE_CONFIG.reviewProductIds ?? [], 12);
        setReviews(Array.isArray(items) ? items : []);
      } catch {
        setReviews([]);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  // Don't render section at all if no reviews after load
  if (!loading && reviews.length === 0) return null;

  const canPrev = start > 0;
  const canNext = start + VISIBLE < reviews.length;

  return (
    <div className="py-16 md:py-20">
      <Container>
        {/* heading */}
        <div className="text-center mb-10">
          <p className="text-xs uppercase tracking-[0.2em] text-brand font-semibold mb-3">{tr.reviewsEyebrow}</p>
          <h2 className="font-serif text-3xl md:text-4xl font-semibold text-gray-900">
            {lang === "ar"
              ? <>تقييم <span dir="ltr" className="inline-block">4.8/5</span> من آلاف العملاء السعداء</>
              : tr.reviewsHeading
            }
          </h2>
        </div>

        {/* skeleton */}
        {loading && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="bg-white rounded-2xl p-5 border border-gray-100 animate-pulse space-y-3">
                <div className="flex gap-1">{Array.from({length:5}).map((_,j)=><div key={j} className="w-3.5 h-3.5 rounded bg-gray-200"/>)}</div>
                <div className="h-2.5 bg-gray-100 rounded w-full"/>
                <div className="h-2.5 bg-gray-100 rounded w-4/5"/>
                <div className="flex items-center gap-3 pt-2 border-t border-gray-100">
                  <div className="w-9 h-9 rounded-full bg-gray-200"/>
                  <div className="h-3 bg-gray-200 rounded w-24"/>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* carousel row */}
        {!loading && (
          <div className="relative flex items-center gap-3">
            {/* Prev */}
            <button
              onClick={() => setStart((s) => Math.max(0, s - 1))}
              disabled={!canPrev}
              aria-label="Previous reviews"
              className="flex-none w-9 h-9 rounded-full border-2 border-gray-400 flex items-center justify-center text-gray-700 hover:border-brand hover:text-brand disabled:opacity-25 disabled:pointer-events-none transition-colors"
            >
              <ChevronLeft size={18} />
            </button>

            {/* Cards — swipeable on mobile */}
            <div className="flex-1 overflow-x-auto snap-x snap-mandatory [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              <div className="flex gap-3 md:grid md:grid-cols-2 lg:grid-cols-4 md:gap-4">
                {reviews.slice(start, start + VISIBLE).map((r, i) => (
                  <ReviewCardCarousel key={r.id ?? i} r={r} />
                ))}
              </div>
            </div>

            {/* Next */}
            <button
              onClick={() => setStart((s) => Math.min(reviews.length - VISIBLE, s + 1))}
              disabled={!canNext}
              aria-label="Next reviews"
              className="flex-none w-9 h-9 rounded-full border-2 border-gray-400 flex items-center justify-center text-gray-700 hover:border-brand hover:text-brand disabled:opacity-25 disabled:pointer-events-none transition-colors"
            >
              <ChevronRight size={18} />
            </button>
          </div>
        )}

        {/* CTA */}
        {!loading && (
          <div className="mt-10 text-center">
            <Link
              to={lp("/collections/best-sellers")}
              className="inline-block text-gray-900 font-medium text-sm px-8 py-3.5 rounded hover:bg-gray-900 hover:text-white transition-colors"
              style={{ backgroundColor: "#B7CFEB" }}
            >
              {tr.reviewsCta}
            </Link>
          </div>
        )}
      </Container>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════════════════
   MAIN EXPORT — all 3 parts on one shared background
══════════════════════════════════════════════════════════════════════════ */
export default function SocialProof() {
  return (
    <div style={{ backgroundColor: "#ffffff" }}>
      <div style={{ backgroundColor: "rgba(183, 207, 235, 0.10)" }}>
        <RealMoments />
      </div>
      <ReviewsCarousel />
    </div>
  );
}

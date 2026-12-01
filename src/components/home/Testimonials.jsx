import { useState, useEffect } from "react";
import { Star } from "lucide-react";
import Container from "../ui/Container";
import SectionTitle from "../ui/SectionTitle";
import { fetchHomepageReviews } from "../../services/reviews";
import { useLang } from "../../context/LanguageContext";
import { SITE_CONFIG } from "../../config/site";

const T = {
  en: { heading: "What Our Customers Say", sub: "Real reviews from real people." },
  ar: { heading: "ماذا يقول عملاؤنا",      sub: "تقييمات حقيقية من أشخاص حقيقيين." },
};

/* ── Review card ─────────────────────────────────────────────────────────── */
function ReviewCard({ review }) {
  const name = review._displayName
    ?? review.customer_name
    ?? (review.user?.first_name
      ? `${review.user.first_name} ${review.user.last_name ?? ""}`.trim()
      : "Anonymous");
  const rating  = Number(review.rating ?? 5);
  const comment = review.comment ?? "";
  const title   = review.title   ?? "";
  const images  = review.images  ?? [];

  return (
    <article className="bg-white border border-gray-100 rounded-2xl p-6 shadow-sm hover:shadow-md transition-shadow flex flex-col">
      {/* Stars */}
      <div className="flex gap-0.5 mb-3" aria-label={`Rating: ${rating} out of 5`}>
        {Array.from({ length: 5 }).map((_, i) => (
          <Star key={i} size={14} aria-hidden="true"
            className={i < rating ? "fill-[#C08666] text-[#C08666]" : "text-gray-200 fill-gray-200"} />
        ))}
      </div>

      {title && <p className="text-sm font-semibold text-gray-900 mb-1">{title}</p>}

      <blockquote className="flex-1">
        <p className="text-sm text-gray-600 leading-relaxed">"{comment}"</p>
      </blockquote>

      {images.length > 0 && (
        <div className="flex gap-2 mt-3 flex-wrap">
          {images.slice(0, 3).map((src, i) => (
            <img key={i}
              src={typeof src === "string" ? src : src.url ?? src.path}
              alt="" className="w-14 h-14 object-cover rounded-lg border border-gray-100" />
          ))}
        </div>
      )}

      <footer className="mt-4 pt-4 border-t border-gray-100 flex items-center gap-3">
        <div className="w-8 h-8 rounded-full bg-[#C08666]/15 flex items-center justify-center text-[#C08666] font-bold text-xs select-none shrink-0">
          {name.charAt(0).toUpperCase()}
        </div>
        <p className="text-sm font-semibold text-gray-900 truncate">{name}</p>
      </footer>
    </article>
  );
}

function SkeletonCard() {
  return (
    <div className="bg-white border border-gray-100 rounded-2xl p-6 animate-pulse space-y-3">
      <div className="flex gap-1">{Array.from({length:5}).map((_,i)=><div key={i} className="w-3.5 h-3.5 rounded bg-gray-200"/>)}</div>
      <div className="h-3 bg-gray-200 rounded w-1/2"/>
      <div className="space-y-2">
        <div className="h-2.5 bg-gray-100 rounded"/>
        <div className="h-2.5 bg-gray-100 rounded w-5/6"/>
        <div className="h-2.5 bg-gray-100 rounded w-4/6"/>
      </div>
      <div className="flex items-center gap-3 pt-3 border-t border-gray-100">
        <div className="w-8 h-8 rounded-full bg-gray-200"/>
        <div className="h-3 bg-gray-200 rounded w-24"/>
      </div>
    </div>
  );
}

/**
 * Testimonials — fetches reviews from /user/reviews.
 * Hides the section entirely if no reviews exist.
 */
export default function Testimonials() {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const { lang } = useLang();
  const tr = T[lang] ?? T.ar;

  useEffect(() => {
    async function load() {
      try {
        const items = await fetchHomepageReviews(SITE_CONFIG.reviewProductIds ?? [], 6);
        setReviews(Array.isArray(items) ? items.slice(0, 6) : []);
      } catch {
        setReviews([]);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  if (!loading && reviews.length === 0) return null;

  return (
    <section id="testimonials" className="py-12 md:py-20 bg-gray-50/50">
      <Container>
        <SectionTitle title={tr.heading} subtitle={tr.sub} />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {loading
            ? Array.from({ length: 3 }).map((_, i) => <SkeletonCard key={i} />)
            : reviews.map((r, i) => <ReviewCard key={r.id ?? i} review={r} />)
          }
        </div>
      </Container>
    </section>
  );
}

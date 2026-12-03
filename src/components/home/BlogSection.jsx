import { useState } from "react";
import { Link } from "react-router-dom";
import Container from "../ui/Container";
import { useBlogs } from "../../hooks/useBlogs";
import { useLang } from "../../context/LanguageContext";
import { useLangPath } from "../../hooks/useLangPath";

const T = {
  en: { eyebrow: "From The Journal", heading: "Beauty Tips & Stories", viewAll: "View All", read: "Read", viewAllMobile: "View All Posts" },
  ar: { eyebrow: "من المجلة",         heading: "نصائح ومقالات الجمال",   viewAll: "عرض الكل", read: "اقرأ", viewAllMobile: "عرض كل المقالات" },
};

const isDefaultImg = (url) => !url || url.includes("default.png");
const PER_PAGE = 3;

/* ── Blog card ───────────────────────────────────────────────────────────── */
function BlogCard({ blog }) {
  const to     = `/blog/${blog.id}`;  // API uses id, not slug
  const author = blog.author_name || blog.author || "";

  return (
    <article className="
      group snap-start shrink-0
      w-[80vw] xs:w-[72vw] sm:w-auto
      flex flex-col bg-white rounded-2xl overflow-hidden
      border border-gray-100 shadow-sm hover:shadow-md
      transition-shadow duration-300
    ">
      {/* Image */}
      <Link to={to} className="block overflow-hidden aspect-[16/9] bg-gray-100 shrink-0">
        {!isDefaultImg(blog.image) ? (
          <img
            src={blog.image}
            alt={blog.title}
            loading="lazy"
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-[#f0e6dd] to-[#e8d5c8] text-brand/30 text-5xl font-serif select-none">
            ✦
          </div>
        )}
      </Link>

      {/* Body */}
      <div className="flex flex-col flex-1 p-5 gap-3">
        {/* Category + date */}
        <div className="flex items-center justify-between gap-2 flex-wrap">
          {blog.category && (
            <span className="text-[10px] font-semibold uppercase tracking-widest text-brand bg-brand/10 px-2.5 py-1 rounded-full">
              {blog.category.name}
            </span>
          )}
          {blog.created_at && (
            <time className="text-[11px] text-gray-400 shrink-0">{blog.created_at}</time>
          )}
        </div>

        {/* Title */}
        <Link to={to}>
          <h3 className="font-serif text-base font-semibold text-gray-900 leading-snug line-clamp-2 group-hover:text-brand transition-colors duration-200">
            {blog.title}
          </h3>
        </Link>

        {/* Author + read */}
        <div className="mt-auto flex items-center justify-between pt-3 border-t border-gray-100">
          {author ? (
            <div className="flex items-center gap-2">
              {blog.author_logo && !isDefaultImg(blog.author_logo) ? (
                <img src={blog.author_logo} alt={author} className="w-7 h-7 rounded-full object-cover" />
              ) : (
                <div className="w-7 h-7 rounded-full bg-brand/15 flex items-center justify-center shrink-0">
                  <span className="text-brand font-semibold text-xs uppercase">{author.charAt(0)}</span>
                </div>
              )}
              <span className="text-xs text-gray-500 capitalize">{author}</span>
            </div>
          ) : <span />}

          <Link
            to={to}
            className="text-xs font-semibold text-brand hover:text-gray-900 flex items-center gap-1 transition-colors duration-200"
          >
            {/* read label injected via prop */}
            {/* kept dynamic via BlogCard prop */}
            Read
            <svg viewBox="0 0 16 16" fill="none" className="w-3 h-3" aria-hidden="true">
              <path d="M3 8h10M9 4l4 4-4 4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </Link>
        </div>
      </div>
    </article>
  );
}

/* ── Skeleton ────────────────────────────────────────────────────────────── */
function SkeletonCard() {
  return (
    <div className="snap-start shrink-0 w-[80vw] xs:w-[72vw] sm:w-auto flex flex-col bg-white rounded-2xl overflow-hidden border border-gray-100 animate-pulse">
      <div className="aspect-[16/9] bg-gray-100" />
      <div className="p-5 flex flex-col gap-3">
        <div className="flex justify-between">
          <div className="h-5 w-20 bg-gray-100 rounded-full" />
          <div className="h-4 w-16 bg-gray-100 rounded" />
        </div>
        <div className="h-4 w-full bg-gray-100 rounded" />
        <div className="h-4 w-3/4 bg-gray-100 rounded" />
        <div className="mt-2 pt-3 border-t border-gray-100 flex justify-between">
          <div className="h-4 w-20 bg-gray-100 rounded" />
          <div className="h-4 w-10 bg-gray-100 rounded" />
        </div>
      </div>
    </div>
  );
}

/* ── Pagination ──────────────────────────────────────────────────────────── */
function Pagination({ current, total, onChange }) {
  if (total <= 1) return null;

  const pages = Array.from({ length: total }, (_, i) => i + 1);

  return (
    <div className="flex items-center justify-center gap-1 mt-10" role="navigation" aria-label="Blog pagination">
      {/* Prev */}
      <button
        onClick={() => onChange(current - 1)}
        disabled={current === 1}
        aria-label="Previous page"
        className="w-9 h-9 rounded-full border border-gray-200 flex items-center justify-center text-gray-500
          hover:border-brand hover:text-brand disabled:opacity-30 disabled:pointer-events-none transition-colors"
      >
        <svg viewBox="0 0 16 16" fill="none" className="w-3.5 h-3.5" aria-hidden="true">
          <path d="M10 4L6 8l4 4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
      </button>

      {/* Page numbers */}
      {pages.map((p) => (
        <button
          key={p}
          onClick={() => onChange(p)}
          aria-label={`Page ${p}`}
          aria-current={p === current ? "page" : undefined}
          className={`w-9 h-9 rounded-full text-sm font-medium transition-all duration-200
            ${p === current
              ? "bg-gray-900 text-white border border-gray-900"
              : "border border-gray-200 text-gray-600 hover:border-brand hover:text-brand"
            }`}
        >
          {p}
        </button>
      ))}

      {/* Next */}
      <button
        onClick={() => onChange(current + 1)}
        disabled={current === total}
        aria-label="Next page"
        className="w-9 h-9 rounded-full border border-gray-200 flex items-center justify-center text-gray-500
          hover:border-brand hover:text-brand disabled:opacity-30 disabled:pointer-events-none transition-colors"
      >
        <svg viewBox="0 0 16 16" fill="none" className="w-3.5 h-3.5" aria-hidden="true">
          <path d="M6 4l4 4-4 4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
      </button>
    </div>
  );
}

/* ── Main component ──────────────────────────────────────────────────────── */
export default function BlogSection() {
  const [page, setPage] = useState(1);
  const { blogs, loading, meta } = useBlogs({ per_page: PER_PAGE, page });
  const { lang } = useLang();
  const lp = useLangPath();
  const tr = T[lang] ?? T.ar;

  const totalPages = meta?.last_page ?? 1;

  if (!loading && blogs.length === 0) return null;

  function handlePageChange(p) {
    setPage(p);
    // Scroll to section top on page change
    document.getElementById("blog")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  return (
    <section id="blog" className="py-14 md:py-20 bg-white">
      <Container>

        {/* Header */}
        <div className="flex items-end justify-between mb-10">
          <div>
            <span className="text-xs uppercase tracking-[0.25em] text-brand font-semibold">
              {tr.eyebrow}
            </span>
            <h2 className="mt-2 font-serif text-2xl md:text-3xl font-semibold text-gray-900">
              {tr.heading}
            </h2>
          </div>
          <Link
            to={lp("/blog")}
            className="hidden sm:inline-flex items-center gap-1.5 text-sm font-medium text-gray-500 hover:text-brand transition-colors"
          >
            {tr.viewAll}
            <svg viewBox="0 0 16 16" fill="none" className="w-3.5 h-3.5" aria-hidden="true">
              <path d="M3 8h10M9 4l4 4-4 4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </Link>
        </div>

        {/* Cards — horizontal scroll on mobile, grid on sm+ */}
        <div className="
          flex gap-4 overflow-x-auto snap-x snap-mandatory pb-2
          [scrollbar-width:none] [&::-webkit-scrollbar]:hidden
          sm:grid sm:grid-cols-2 lg:grid-cols-3
          sm:overflow-visible sm:snap-none
        ">
          {loading
            ? Array.from({ length: PER_PAGE }).map((_, i) => <SkeletonCard key={i} />)
            : blogs.slice(0, 3).map((blog) => <BlogCard key={blog.id} blog={blog} />)
          }
        </div>

        {/* Pagination — hidden on home, shown on blog page */}
        {!loading && totalPages > 1 && page > 1 && (
          <Pagination current={page} total={totalPages} onChange={handlePageChange} />
        )}

        {/* Mobile view all */}
        <div className="sm:hidden mt-6 text-center">
          <Link
            to={lp("/blog")}
            className="inline-block border border-gray-300 text-gray-700 hover:border-brand hover:text-brand text-sm font-medium px-6 py-2.5 rounded transition-colors"
          >
            {tr.viewAllMobile}
          </Link>
        </div>

      </Container>
    </section>
  );
}

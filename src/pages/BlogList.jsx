import { useState } from "react";
import { Link } from "react-router-dom";
import Container from "../components/ui/Container";
import { useBlogs } from "../hooks/useBlogs";
import { useLang } from "../context/LanguageContext";
import { useLangPath } from "../hooks/useLangPath";

const T = {
  en: {
    eyebrow: "From The Journal",
    heading: "Beauty Tips & Stories",
    sub: "Discover skincare tips, beauty guides, and expert advice.",
    readMore: "Read More",
    noBlogs: "No articles found.",
    backHome: "← Back to Home",
    prev: "Previous",
    next: "Next",
  },
  ar: {
    eyebrow: "من المجلة",
    heading: "نصائح ومقالات الجمال",
    sub: "اكتشفي نصائح العناية بالبشرة وأدلة الجمال والنصائح المتخصصة.",
    readMore: "اقرأ المزيد",
    noBlogs: "لا توجد مقالات.",
    backHome: "→ العودة للرئيسية",
    prev: "السابق",
    next: "التالي",
  },
};

const PER_PAGE = 9;
const isDefaultImg = (url) => !url || url.includes("default.png");

/* ── Blog card ───────────────────────────────────────────────────────────── */
function BlogCard({ blog, readMore }) {
  const to     = `/blog/${blog.id}`;
  const author = blog.author_name || blog.author || "";

  return (
    <article className="
      group flex flex-col bg-white rounded-2xl overflow-hidden
      border border-gray-100 shadow-sm hover:shadow-md transition-shadow duration-300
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
          <h2 className="font-serif text-base font-semibold text-gray-900 leading-snug line-clamp-2 group-hover:text-brand transition-colors duration-200">
            {blog.title}
          </h2>
        </Link>

        {/* Excerpt */}
        {blog.excerpt && (
          <p className="text-sm text-gray-500 leading-relaxed line-clamp-2">{blog.excerpt}</p>
        )}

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
            {readMore}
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
    <div className="flex flex-col bg-white rounded-2xl overflow-hidden border border-gray-100 animate-pulse">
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
function Pagination({ current, total, onChange, prev, next }) {
  if (total <= 1) return null;

  const pages = Array.from({ length: total }, (_, i) => i + 1);
  // Show max 5 pages around current
  const visible = pages.filter(
    (p) => p === 1 || p === total || Math.abs(p - current) <= 2
  );

  return (
    <nav className="flex items-center justify-center gap-1 mt-12" aria-label="Pagination">
      <button
        onClick={() => onChange(current - 1)}
        disabled={current === 1}
        className="px-4 py-2 rounded-full border border-gray-200 text-sm text-gray-500
          hover:border-brand hover:text-brand disabled:opacity-30 disabled:pointer-events-none transition-colors"
      >
        {prev}
      </button>

      {visible.map((p, idx) => {
        const prevP = visible[idx - 1];
        const showDots = prevP && p - prevP > 1;
        return (
          <span key={p} className="flex items-center gap-1">
            {showDots && <span className="px-1 text-gray-400 text-sm">…</span>}
            <button
              onClick={() => onChange(p)}
              aria-current={p === current ? "page" : undefined}
              className={`w-9 h-9 rounded-full text-sm font-medium transition-all duration-200
                ${p === current
                  ? "bg-gray-900 text-white border border-gray-900"
                  : "border border-gray-200 text-gray-600 hover:border-brand hover:text-brand"
                }`}
            >
              {p}
            </button>
          </span>
        );
      })}

      <button
        onClick={() => onChange(current + 1)}
        disabled={current === total}
        className="px-4 py-2 rounded-full border border-gray-200 text-sm text-gray-500
          hover:border-brand hover:text-brand disabled:opacity-30 disabled:pointer-events-none transition-colors"
      >
        {next}
      </button>
    </nav>
  );
}

/* ── Main page ───────────────────────────────────────────────────────────── */
export default function BlogList() {
  const [page, setPage] = useState(1);
  const { blogs, loading, meta } = useBlogs({ per_page: PER_PAGE, page });
  const { lang } = useLang();
  const lp = useLangPath();
  const t = T[lang] ?? T.ar;
  const isRtl = lang === "ar";

  const totalPages = meta?.last_page ?? 1;

  function handlePageChange(p) {
    setPage(p);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  return (
    <main id="main-content" tabIndex={-1} dir={isRtl ? "rtl" : "ltr"}>

      {/* ── Hero banner ─────────────────────────────────────────── */}
      <section className="bg-[#faf8f6] border-b border-gray-100 py-14 md:py-20 text-center">
        <Container>
          <span className="text-xs uppercase tracking-[0.25em] text-brand font-semibold">
            {t.eyebrow}
          </span>
          <h1 className="mt-3 font-serif text-3xl md:text-4xl font-semibold text-gray-900">
            {t.heading}
          </h1>
          <p className="mt-3 text-sm text-gray-500 max-w-md mx-auto">{t.sub}</p>

          {/* Breadcrumb */}
          <nav className="mt-6 flex items-center justify-center gap-1.5 text-xs text-gray-400" aria-label="Breadcrumb">
            <Link to={lp("/")} className="hover:text-brand transition-colors">
              {isRtl ? "الرئيسية" : "Home"}
            </Link>
            <span>/</span>
            <span className="text-gray-600">{isRtl ? "المدونة" : "Blog"}</span>
          </nav>
        </Container>
      </section>

      {/* ── Grid ────────────────────────────────────────────────── */}
      <section className="py-14 md:py-20">
        <Container>
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {Array.from({ length: PER_PAGE }).map((_, i) => <SkeletonCard key={i} />)}
            </div>
          ) : blogs.length === 0 ? (
            <div className="text-center py-20">
              <p className="text-gray-400 text-sm mb-6">{t.noBlogs}</p>
              <Link to={lp("/")} className="text-brand text-sm underline">{t.backHome}</Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {blogs.map((blog) => (
                <BlogCard key={blog.id} blog={blog} readMore={t.readMore} />
              ))}
            </div>
          )}

          <Pagination
            current={page}
            total={totalPages}
            onChange={handlePageChange}
            prev={t.prev}
            next={t.next}
          />
        </Container>
      </section>

    </main>
  );
}

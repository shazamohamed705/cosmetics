import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import Container from "../components/ui/Container";
import { apiFetch } from "../services/api";
import { useLangPath } from "../hooks/useLangPath";
import { useLang } from "../context/LanguageContext";

const T = {
  en: { notFound: "Post not found.", backHome: "← Back to Home", author: "Author", blog: "Blog" },
  ar: { notFound: "المقال غير موجود.", backHome: "→ العودة للرئيسية", author: "الكاتب", blog: "المدونة" },
};

const isDefaultImg = (url) => !url || url.includes("default.png");

export default function BlogPost() {
  const lp = useLangPath();
  const { id } = useParams();
  const { lang } = useLang();
  const t = T[lang] ?? T.ar;

  const [post,    setPost]    = useState(null);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState(null);

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    apiFetch(`/content/blogs/${id}`)
      .then((json) => setPost(json.data))
      .catch(setError)
      .finally(() => setLoading(false));
  }, [id]);

  /* ── Loading ── */
  if (loading) {
    return (
      <main id="main-content" tabIndex={-1}>
        <div className="min-h-[60vh] flex items-center justify-center">
          <div className="w-8 h-8 rounded-full border-2 border-brand border-t-transparent animate-spin" />
        </div>
      </main>
    );
  }

  /* ── Error / not found ── */
  if (error || !post) {
    return (
      <main id="main-content" tabIndex={-1}>
        <section className="py-20">
          <Container>
            <div className="text-center">
              <p className="text-gray-500 mb-4">{t.notFound}</p>
              <Link to={lp("/")} className="text-brand underline text-sm">{t.backHome}</Link>
            </div>
          </Container>
        </section>
      </main>
    );
  }

  const author = post.author_name || post.author || "";

  return (
    <main id="main-content" tabIndex={-1}>

      {/* ── Hero image ─────────────────────────────────────────── */}
      {!isDefaultImg(post.image) && (
        <div className="w-full h-[40vh] md:h-[55vh] overflow-hidden bg-gray-100">
          <img
            src={post.image}
            alt={post.title}
            className="w-full h-full object-cover"
          />
        </div>
      )}

      {/* ── Article ────────────────────────────────────────────── */}
      <article className="py-14 md:py-20">
        <Container>
          <div className="max-w-2xl mx-auto">

            {/* Breadcrumb */}
            <nav className="text-xs text-gray-400 flex items-center gap-1.5 mb-8" aria-label="Breadcrumb">
              <Link to={lp("/")} className="hover:text-brand transition-colors">{lang === "ar" ? "الرئيسية" : "Home"}</Link>
              <span>/</span>
              <Link to={lp("/blog")} className="hover:text-brand transition-colors">{t.blog}</Link>
              <span>/</span>
              <span className="text-gray-600 line-clamp-1">{post.title}</span>
            </nav>

            {/* Category + date */}
            <div className="flex items-center gap-3 mb-4">
              {post.category && (
                <span className="text-[10px] font-semibold uppercase tracking-widest text-brand bg-brand/10 px-2.5 py-1 rounded-full">
                  {post.category.name}
                </span>
              )}
              {post.created_at && (
                <time className="text-xs text-gray-400">{post.created_at}</time>
              )}
            </div>

            {/* Title */}
            <h1 className="font-serif text-3xl md:text-4xl font-semibold text-gray-900 leading-tight mb-6">
              {post.title}
            </h1>

            {/* Author */}
            {author && (
              <div className="flex items-center gap-3 pb-6 mb-8 border-b border-gray-100">
                {post.author_logo && !isDefaultImg(post.author_logo) ? (
                  <img src={post.author_logo} alt={author} className="w-10 h-10 rounded-full object-cover" />
                ) : (
                  <div className="w-10 h-10 rounded-full bg-brand/15 flex items-center justify-center shrink-0">
                    <span className="text-brand font-bold text-sm uppercase">{author.charAt(0)}</span>
                  </div>
                )}
                <div>
                  <p className="text-sm font-semibold text-gray-800 capitalize">{author}</p>
                  <p className="text-xs text-gray-400">{t.author}</p>
                </div>
              </div>
            )}

            {/* Body */}
            {post.description && (
              <div
                className="
                  prose prose-gray prose-base max-w-none
                  prose-p:text-gray-600 prose-p:leading-relaxed
                  prose-h2:font-serif prose-h2:text-gray-900
                  prose-h3:font-serif prose-h3:text-gray-900
                  prose-a:text-brand prose-a:no-underline hover:prose-a:underline
                  prose-img:rounded-xl prose-img:shadow-sm
                "
                dangerouslySetInnerHTML={{ __html: post.description }}
              />
            )}

            {/* Back link */}
            <div className="mt-14 pt-8 border-t border-gray-100">
              <Link
                to={lp("/blog")}
                className="inline-flex items-center gap-2 text-sm font-medium text-gray-500 hover:text-brand transition-colors"
              >
                <svg viewBox="0 0 16 16" fill="none" className="w-3.5 h-3.5" aria-hidden="true">
                  <path d="M10 4L6 8l4 4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
                {t.backHome}
              </Link>
            </div>

          </div>
        </Container>
      </article>

    </main>
  );
}

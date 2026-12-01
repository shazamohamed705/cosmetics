import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import Container from "../components/ui/Container";
import { getFixedPage } from "../services/cms";
import { useLangPath } from "../hooks/useLangPath";
import { useLang } from "../context/LanguageContext";

/*
 * Maps the short route segment (e.g. /privacy, /returns) to the API slug.
 * Slugs come from GET /cms/fixed-pages — check the `slug` field in each item.
 */
/*
 * Maps short route segment → actual API slug from GET /cms/fixed-pages
 * Slugs verified from API: privacy-policy, returns-refunds-policy, shipping-delivery-policy
 */
const SLUG_MAP = {
  privacy:     "privacy-policy",
  returns:     "returns-refunds-policy",
  shipping:    "shipping-delivery-policy",
  about:       "about",
};

/** In-memory cache so navigating back doesn't re-fetch. */
const pageCache = {};

/**
 * Strip inline styles and class attributes that come from the CMS (Facebook copy-paste mess).
 * Also rewrites text colours like rgb(255,255,255) which are unreadable on white background.
 * Returns a clean HTML string.
 */
function cleanHtml(raw) {
  if (!raw) return "";
  const parser = new DOMParser();
  const doc    = parser.parseFromString(raw, "text/html");

  // Remove unwanted elements
  doc.querySelectorAll(
    "script, style, [class*='shopify'], footer, nav, svg"
  ).forEach(el => el.remove());

  function extractHtml(node) {
    if (node.nodeType === Node.TEXT_NODE) {
      return node.textContent;
    }
    if (node.nodeType !== Node.ELEMENT_NODE) return "";

    const tag  = node.tagName.toLowerCase();
    const text = node.textContent.trim();
    if (!text) return "";

    const inner = [...node.childNodes].map(extractHtml).join("");

    if (/^h[1-6]$/.test(tag)) return `<h3>${text}</h3>`;
    if (tag === "p")           return `<p>${inner}</p>`;
    if (tag === "ul")          return `<ul>${inner}</ul>`;
    if (tag === "ol")          return `<ol start="${node.getAttribute("start") || 1}">${inner}</ol>`;
    if (tag === "li")          return `<li>${inner}</li>`;
    if (tag === "strong" || tag === "b") return `<strong>${inner}</strong>`;
    if (tag === "em" || tag === "i")     return `<em>${inner}</em>`;
    if (tag === "br")          return "";
    // divs / spans / sections — recurse
    return inner;
  }

  const html = [...doc.body.childNodes].map(extractHtml).join("\n");
  return html.replace(/\n{3,}/g, "\n\n").trim();
}

export default function PolicyPage() {
  const lp      = useLangPath();
  const { lang } = useLang();
  const params  = useParams();

  // Resolve slug: from route param or URL path
  const rawSlug = params.slug
    || window.location.pathname
        .replace(/^\//, "")
        .split("/")
        .filter(s => s !== "ar" && s !== "en")[0]
    || "";
  const slug = SLUG_MAP[rawSlug] || rawSlug;

  const [section, setSection] = useState(() => pageCache[slug] ?? null);
  const [loading, setLoading] = useState(!pageCache[slug]);
  const [error,   setError]   = useState(null);

  useEffect(() => {
    if (!slug) return;
    if (pageCache[slug]) {
      setSection(pageCache[slug]);
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    getFixedPage(slug)
      .then((data) => {
        if (data) pageCache[slug] = data;
        setSection(data);
      })
      .catch(setError)
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) {
    return (
      <main id="main-content" tabIndex={-1}>
        <div className="min-h-[50vh] flex items-center justify-center">
          <div className="w-8 h-8 rounded-full border-2 border-brand border-t-transparent animate-spin" />
        </div>
      </main>
    );
  }

  if (error || !section) {
    return (
      <main id="main-content" tabIndex={-1}>
        <div className="py-20 text-center">
          <p className="text-gray-400 mb-4">Page not found.</p>
          <Link to={lp("/")} className="text-brand underline text-sm">← Home</Link>
        </div>
      </main>
    );
  }

  const title        = section.title || section.heading_title || "";
  const image        = section.images?.[0] || section.image || null;
  const hasRealImage = image && !image.includes("default.png");
  const html         = cleanHtml(section.description);

  return (
    <main id="main-content" tabIndex={-1}>

      {/* ── Header ────────────────────────────────────────────── */}
      {hasRealImage ? (
        <div className="relative h-[42vh] md:h-[52vh] overflow-hidden bg-gray-900">
          <img
            src={image}
            alt={title}
            className="absolute inset-0 w-full h-full object-cover opacity-80"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-gray-900/70 via-gray-900/10 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 pb-12 px-6 md:px-16 max-w-4xl mx-auto">
            <nav className="text-xs text-white/60 flex items-center gap-1.5 mb-3">
              <Link to={lp("/")} className="hover:text-white transition-colors">
                {lang === "ar" ? "الرئيسية" : "Home"}
              </Link>
              <span>/</span>
              <span className="text-white/80">{title}</span>
            </nav>
            <h1 className="font-serif text-3xl md:text-5xl font-semibold text-white leading-tight">
              {title}
            </h1>
          </div>
        </div>
      ) : (
        <div className="border-b border-gray-100 py-12 md:py-16">
          <Container>
            <div className="max-w-2xl">
              <nav className="text-xs text-gray-400 flex items-center gap-1.5 mb-5">
                <Link to={lp("/")} className="hover:text-brand transition-colors">
                  {lang === "ar" ? "الرئيسية" : "Home"}
                </Link>
                <span>/</span>
                <span>{title}</span>
              </nav>
              <h1 className="font-serif text-3xl md:text-4xl font-semibold text-gray-900 leading-tight">
                {title}
              </h1>
            </div>
          </Container>
        </div>
      )}

      {/* ── Body ──────────────────────────────────────────────── */}
      <section className="py-12 md:py-16">
        <Container>
          <div className="max-w-2xl">
            <div
              className="
                [&_h3]:font-serif [&_h3]:text-xl [&_h3]:font-semibold [&_h3]:text-gray-900
                [&_h3]:mt-10 [&_h3]:mb-3 [&_h3:first-child]:mt-0
                [&_p]:text-gray-600 [&_p]:text-sm [&_p]:leading-relaxed [&_p]:mb-4
                [&_ul]:pl-5 [&_ul]:mb-4 [&_ul]:space-y-1.5
                [&_ol]:pl-5 [&_ol]:mb-4 [&_ol]:space-y-1.5
                [&_li]:text-gray-600 [&_li]:text-sm
                [&_ul_li]:list-disc
                [&_ol_li]:list-decimal
                [&_strong]:font-semibold [&_strong]:text-gray-800
                [&_a]:text-brand [&_a]:underline
              "
              dangerouslySetInnerHTML={{ __html: html }}
            />

            <div className="mt-12 pt-6 border-t border-gray-100 flex items-center justify-between">
              <Link to={lp("/")} className="text-sm text-gray-400 hover:text-brand transition-colors">
                {lang === "ar" ? "→ الرئيسية" : "← Home"}
              </Link>
              <Link to={lp("/contact")} className="text-sm text-gray-600 hover:text-brand transition-colors">
                {lang === "ar" ? "→ تواصل معنا" : "Questions? Contact us →"}
              </Link>
            </div>
          </div>
        </Container>
      </section>

    </main>
  );
}



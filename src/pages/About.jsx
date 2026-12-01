import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Container from "../components/ui/Container";
import { getFixedPage } from "../services/cms";
import { useLang } from "../context/LanguageContext";
import { useLangPath } from "../hooks/useLangPath";

const T = {
  en: { shopNow: "Shop Now", contactUs: "Contact Us", ourStory: "Our Story", whoWeAre: "Who We Are", whatDrives: "What Drives Us", ourValues: "Our Values", readyToGlow: "Ready to Glow?", shopCollection: "Shop the Collection", discoverBeauty: "Discover your perfect beauty ritual.", discoverDesc: "Explore our curated collection of premium skincare, makeup, and more." },
  ar: { shopNow: "تسوق الآن", contactUs: "تواصل معنا", ourStory: "قصتنا", whoWeAre: "من نحن", whatDrives: "ما يحركنا", ourValues: "قيمنا", readyToGlow: "مستعد للتألق؟", shopCollection: "تسوق المجموعة", discoverBeauty: "اكتشف طقوس جمالك المثالية.", discoverDesc: "استكشف مجموعتنا المختارة من أفضل منتجات العناية بالبشرة والمكياج والمزيد." },
};

const STATS = [
  { value: "50+",   labelEn: "Premium Brands",  labelAr: "علامة تجارية مميزة" },
  { value: "10K+",  labelEn: "Happy Customers", labelAr: "عميل سعيد"          },
  { value: "1000+", labelEn: "Products",         labelAr: "منتج"               },
  { value: "100%",  labelEn: "Authentic",        labelAr: "أصالة مضمونة"       },
];

const VALUES = {
  en: [
    { title: "100% Authentic",    text: "Every product is sourced directly from authorized distributors — no fakes, ever." },
    { title: "Curated Selection", text: "Our experts hand-pick every brand for quality, efficacy, and luxurious experience." },
    { title: "Beauty for Everyone", text: "From everyday essentials to luxury indulgences — beauty that reflects you." },
  ],
  ar: [
    { title: "100% أصلي",          text: "كل منتج مصدره موزعون معتمدون مباشرةً — لا مزيفات أبدًا." },
    { title: "مجموعة مختارة بعناية", text: "خبراؤنا يختارون كل علامة تجارية للجودة والفعالية والتجربة الفاخرة." },
    { title: "الجمال للجميع",        text: "من الأساسيات اليومية إلى الكماليات الفاخرة — جمال يعكس شخصيتك." },
  ],
};

const ICONS = [
  <svg key="shield" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" className="w-6 h-6"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>,
  <svg key="star"   viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" className="w-6 h-6"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>,
  <svg key="heart"  viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" className="w-6 h-6"><path d="M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 00-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 000-7.78z"/></svg>,
];

export default function About() {
  const { lang } = useLang();
  const lp = useLangPath();
  const tr = T[lang] ?? T.en;
  const values = VALUES[lang] ?? VALUES.en;

  const [section, setSection] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getFixedPage("about-us")
      .then(setSection)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <main id="main-content" tabIndex={-1}>
        <div className="min-h-[60vh] flex items-center justify-center">
          <div className="w-8 h-8 rounded-full border-2 border-brand border-t-transparent animate-spin" />
        </div>
      </main>
    );
  }

  // Use image only if it's not the placeholder default
  const rawImage = section?.image || null;
  const heroImage = rawImage && !rawImage.includes("default.png") ? rawImage : null;

  // heading_title is the subtitle line, title is the main heading
  const pageTitle    = section?.title || "About Us";
  const pageSubtitle = section?.heading_title || null;

  return (
    <main id="main-content" tabIndex={-1}>

      {/* ── HERO ─────────────────────────────────────────────────── */}
      <div className="relative h-[50vh] md:h-[65vh] overflow-hidden bg-gray-900">
        {heroImage && (
          <img
            src={heroImage}
            alt={pageTitle}
            className="absolute inset-0 w-full h-full object-cover opacity-70"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-gray-900/80 via-gray-900/30 to-transparent" />
        <div className="absolute inset-0 flex flex-col items-center justify-end pb-16 px-4 text-center">
          <span className="text-xs uppercase tracking-[0.3em] text-brand font-semibold mb-4">
            {tr.ourStory}
          </span>
          <h1 className="font-serif text-4xl md:text-6xl font-semibold text-white leading-tight">
            {pageTitle}
          </h1>
          {pageSubtitle && (
            <p className="mt-4 text-white/70 text-sm md:text-base max-w-xl leading-relaxed">
              {pageSubtitle}
            </p>
          )}
        </div>
      </div>

      {/* ── STATS BAR ────────────────────────────────────────────── */}
      <div className="bg-brand/5 border-y border-brand/10">
        <Container>
          <div className="grid grid-cols-2 md:grid-cols-4 divide-x divide-brand/10">
            {STATS.map((s) => (
              <div key={s.labelEn} className="py-8 text-center px-4">
                <p className="font-serif text-3xl md:text-4xl font-bold text-gray-900">{s.value}</p>
                <p className="mt-1 text-xs uppercase tracking-widest text-gray-500 font-medium">
                  {lang === "ar" ? s.labelAr : s.labelEn}
                </p>
              </div>
            ))}
          </div>
        </Container>
      </div>

      {/* ── STORY SECTION ────────────────────────────────────────── */}
      <section className="py-20 md:py-28">
        <Container>
          <div className={`grid grid-cols-1 ${heroImage ? "lg:grid-cols-2" : ""} gap-14 lg:gap-20 items-center`}>

            {heroImage && (
              <div className="relative">
                <div className="aspect-[4/5] rounded-2xl overflow-hidden bg-gray-100">
                  <img
                    src={heroImage}
                    alt={pageTitle}
                    className="w-full h-full object-cover"
                    loading="lazy"
                  />
                </div>
                <div
                  className="absolute -bottom-6 -right-6 w-48 h-48 rounded-2xl -z-10 opacity-30"
                />
              </div>
            )}

            <div className={heroImage ? "" : "max-w-3xl mx-auto text-center"}>
              <span className="text-xs uppercase tracking-[0.25em] text-brand font-semibold">
                {tr.whoWeAre}
              </span>
              <h2 className="mt-3 font-serif text-3xl md:text-4xl font-semibold text-gray-900 leading-snug">
                {pageSubtitle || (lang === "ar"
                  ? "الجمال شكل من أشكال التعبير عن الذات."
                  : <>Beauty is a form of<br /><em className="not-italic text-brand">self‑expression.</em></>
                )}
              </h2>
              <p className="mt-6 text-gray-500 text-[15px] leading-relaxed">
                {lang === "ar"
                  ? "ميسا وجهة جمالية متميزة، تقدم أرقى منتجات العناية بالبشرة والمكياج والعناية بالشعر والعطور للمرأة العصرية."
                  : "MISA is a premium beauty destination, curating the finest skincare, makeup, haircare, and fragrance brands for the modern woman."
                }
              </p>
              <div className="mt-10 flex flex-wrap gap-3">
                <Link
                  to={lp("/products")}
                  className="inline-block bg-gray-900 hover:bg-brand text-white text-sm font-semibold uppercase tracking-widest px-8 py-3.5 transition-colors duration-200"
                >
                  {tr.shopNow}
                </Link>
                <Link
                  to={lp("/contact")}
                  className="inline-block border border-gray-300 hover:border-brand text-gray-700 hover:text-brand text-sm font-semibold uppercase tracking-widest px-8 py-3.5 transition-colors duration-200"
                >
                  {tr.contactUs}
                </Link>
              </div>
            </div>
          </div>
        </Container>
      </section>

      {/* ── VALUES ───────────────────────────────────────────────── */}
      <section className="py-20 md:py-24" style={{ backgroundColor: "#FAF6F2" }}>
        <Container>
          <div className="text-center mb-14">
            <span className="text-xs uppercase tracking-[0.25em] text-brand font-semibold">
              {tr.whatDrives}
            </span>
            <h2 className="mt-3 font-serif text-3xl md:text-4xl font-semibold text-gray-900">
              {tr.ourValues}
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {values.map((v, i) => (
              <div
                key={v.title}
                className="bg-white rounded-2xl p-8 shadow-sm border border-gray-100 flex flex-col gap-4 hover:shadow-md transition-shadow duration-300"
              >
                <div className="w-12 h-12 rounded-full bg-brand/10 flex items-center justify-center text-brand shrink-0">
                  {ICONS[i]}
                </div>
                <h3 className="font-serif text-lg font-semibold text-gray-900">{v.title}</h3>
                <p className="text-sm text-gray-500 leading-relaxed">{v.text}</p>
              </div>
            ))}
          </div>
        </Container>
      </section>

      {/* ── CTA BANNER ───────────────────────────────────────────── */}
      <section className="py-20 md:py-24 bg-gray-900 text-center">
        <Container>
          <span className="text-xs uppercase tracking-[0.25em] text-brand font-semibold">
            {tr.readyToGlow}
          </span>
          <h2 className="mt-4 font-serif text-3xl md:text-5xl font-semibold text-white leading-tight">
            {tr.discoverBeauty}
          </h2>
          <p className="mt-5 text-gray-400 text-sm max-w-md mx-auto">
            {tr.discoverDesc}
          </p>
          <Link
            to={lp("/products")}
            className="mt-8 inline-block bg-brand hover:bg-white hover:text-gray-900 text-white font-semibold text-sm uppercase tracking-widest px-10 py-4 transition-colors duration-300"
          >
            {tr.shopCollection}
          </Link>
        </Container>
      </section>

    </main>
  );
}

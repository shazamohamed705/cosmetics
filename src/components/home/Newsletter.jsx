import { useState } from "react";
import { useLang } from "../../context/LanguageContext";
import { apiFetch } from "../../services/api";

const T = {
  en: {
    titlePre: "Get 10% instant Discount by",
    titleBold: "Joining Mayysa Beauty Club",
    subtitle: "Get",
    subOffers: "exclusive offers",
    subEarly: "early access",
    subMid: "to launches, beauty tips & members-only rewards.",
    sep: ", ",
    emailLabel: "Email Address",
    placeholder: "Email Address",
    subscribe: "Subscribe",
    invalid: "Please enter a valid email address.",
    thanksTitle: "Welcome to the Club! ",
    thanksBody: "Your 10% discount code is on its way to your inbox.",
    fineprint: "No spam, ever. Unsubscribe anytime.",
  },
  ar: {
    titlePre: "احصل على خصم فوري 10%",
    titleBold: "عند الانضمام إلى نادي ميسا للتجميل",
    subtitle: "احصل على",
    subOffers: "عروض حصرية",
    subEarly: "ووصول مبكر",
    subMid: "للإصدارات الجديدة، ونصائح للتجميل ومكافآت للأعضاء فقط.",
    sep: "، ",
    emailLabel: "البريد الإلكتروني",
    placeholder: "البريد الإلكتروني",
    subscribe: "اشتراك",
    invalid: "الرجاء إدخال بريد إلكتروني صحيح.",
    thanksTitle: "أهلاً بك في النادي! 🎉",
    thanksBody: "كود الخصم 10% في طريقه إلى بريدك الإلكتروني.",
    fineprint: "بدون رسائل مزعجة أبدًا. يمكنك إلغاء الاشتراك في أي وقت.",
  },
};

/**
 * Newsletter — "Get 10% instant Discount by Joining Mayysa Beauty Club"
 * Full-width section, warm blush background, centered layout.
 */
export default function Newsletter() {
  const { lang } = useLang();
  const tr = T[lang] ?? T.ar;
  const isAr = lang === "ar";

  const [email, setEmail]         = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading]     = useState(false);
  const [error, setError]         = useState("");

  async function handleSubmit(e) {
    e.preventDefault();
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError(tr.invalid);
      return;
    }
    setError("");
    setLoading(true);
    try {
      await apiFetch("/newsletter/subscribe", {
        method: "POST",
        body: JSON.stringify({ email }),
      });
      setSubmitted(true);
    } catch (err) {
      setError(err.message || tr.invalid);
    } finally {
      setLoading(false);
    }
  }

  return (
    <section
      id="newsletter"
      className="relative py-12 sm:py-16 md:py-24 overflow-hidden bg-cover bg-center bg-no-repeat"
      style={{
        backgroundImage: `url('/dist/Elegant Ivory Silk Waves.png')`,
      }}
    >
      {/* Dark overlay */}
      <div className="absolute inset-0 bg-black/20" aria-hidden="true" />

      <div className="relative max-w-2xl mx-auto px-4 sm:px-6 text-center">
        {submitted ? (
          <div className="py-8">
            <p className="font-serif text-xl sm:text-2xl font-semibold text-white">{tr.thanksTitle}</p>
            <p className="mt-3 text-sm text-white/70">{tr.thanksBody}</p>
          </div>
        ) : (
          <>
            <h2 className="font-serif text-2xl sm:text-3xl md:text-4xl font-semibold text-black leading-tight">
              {tr.titlePre}<br />
              {tr.titleBold}{" "}
              <span style={{ color: "#C08666" }}>✦</span>
            </h2>
            <p className="mt-3 text-xs sm:text-sm text-black/80 leading-relaxed px-2">
              {tr.subtitle}{" "}
              <span className="font-medium text-black">{tr.subOffers}</span>{tr.sep}
              <span className="font-medium text-black">{tr.subEarly}</span>{" "}
              {tr.subMid}
            </p>

            <form
              onSubmit={handleSubmit}
              noValidate
              className="mt-6 sm:mt-8 flex flex-col sm:flex-row gap-2 sm:gap-0 max-w-md mx-auto"
              dir={isAr ? "rtl" : "ltr"}
            >
              <label htmlFor="newsletter-email" className="sr-only">{tr.emailLabel}</label>
              <input
                id="newsletter-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={tr.placeholder}
                autoComplete="email"
                className={[
                  "flex-1 px-4 py-3 text-sm text-gray-800 bg-white",
                  "border-0 rounded outline-none focus:ring-2 focus:ring-white",
                  "placeholder-gray-400 shadow-sm",
                  isAr ? "sm:rounded-l-none" : "sm:rounded-r-none",
                ].join(" ")}
                aria-describedby={error ? "nl-error" : undefined}
              />
              <button
                type="submit"
                disabled={loading}
                className={[
                  "w-full sm:w-auto px-6 py-3 text-white",
                  "text-[11px] font-bold uppercase tracking-[0.15em]",
                  "rounded transition-colors duration-200 whitespace-nowrap shadow-sm",
                  "disabled:opacity-60 disabled:cursor-not-allowed",
                  isAr ? "sm:rounded-r-none" : "sm:rounded-l-none",
                ].join(" ")}
                style={{ backgroundColor: "#46202F" }}
                onMouseEnter={e => !loading && (e.currentTarget.style.backgroundColor = "#5a2a3d")}
                onMouseLeave={e => (e.currentTarget.style.backgroundColor = "#46202F")}
              >
                {loading ? "..." : tr.subscribe}
              </button>
            </form>

            {error && (
              <p id="nl-error" role="alert" className="mt-2 text-xs text-red-300">{error}</p>
            )}

            <p className="mt-3 text-xs text-black/50">{tr.fineprint}</p>
          </>
        )}
      </div>
    </section>
  );
}
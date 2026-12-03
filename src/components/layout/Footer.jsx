import { useState } from "react";
import { Link } from "react-router-dom";
import { ChevronDown } from "lucide-react";
import Logo from "./Logo";
import { SITE_CONFIG } from "../../config/site";
import { useRootCategories } from "../../hooks/useRootCategories";
import { useSocials }         from "../../hooks/useSocials";
import { useContactInfo }     from "../../hooks/useContactInfo";
import { useSiteSettings }    from "../../hooks/useSiteSettings";
import { useLang }            from "../../context/LanguageContext";
import { useLangPath }        from "../../hooks/useLangPath";

/* ── Brand colour ─────────────────────────────────────────────────── */
const BG         = "#F2EFF9";
const BG_BOTTOM  = "#D7D0E8";
const BORDER     = "rgba(32, 30, 43, 0.12)";
const MUTED      = "#6b6480";
const LINK       = "#3d3858";
const HEADING    = "#201E2B";
const ACCENT     = "#201E2B";

/* ── Translations ─────────────────────────────────────────────────── */
const T = {
  en: {
    shop:       "Shop",
    quickLinks: "Quick Links",
    aboutUs:    "About Us",
    ourStory:   "Our Story",
    contactUs:  "Contact Us",
    shipping:   "Shipping Policy",
    returns:    "Return & Refund Policy",
    privacy:    "Privacy Policy",
    trackOrder: "Track Your Order",
    rights:     "All rights reserved.",
    followUs:   "Follow Us",
    contact:    "Contact",
    blog:       "Blog",
  },
  ar: {
    shop:       "تسوق",
    quickLinks: "روابط سريعة",
    aboutUs:    "من نحن",
    ourStory:   "قصتنا",
    contactUs:  "تواصل معنا",
    shipping:   "سياسة الشحن",
    returns:    "سياسة الإرجاع والاسترداد",
    privacy:    "سياسة الخصوصية",
    trackOrder: "تتبع طلبك",
    rights:     "جميع الحقوق محفوظة.",
    followUs:   "تابعنا",
    contact:    "التواصل",
    blog:       "المدونة",
  },
};

/* ── Static columns ───────────────────────────────────────────────── */
function buildStaticColumns(tr, lp) {
  return [
    {
      heading: tr.quickLinks,
      links: [
        { label: tr.trackOrder, to: lp("/orders") },
        { label: tr.shipping,   to: lp("/shipping") },
        { label: tr.returns,    to: lp("/returns") },
        { label: tr.privacy,    to: lp("/privacy") },
        { label: tr.blog,       to: lp("/blog") },
      ],
    },
    {
      heading: tr.aboutUs,
      links: [
        { label: tr.ourStory,  to: lp("/about") },
        { label: tr.contactUs, to: lp("/contact") },
      ],
    },
  ];
}

/* ── Social icons ─────────────────────────────────────────────────── */
function SocialIcon({ slug, link, size = 18 }) {
  const url = (link || "").toLowerCase();
  const s   = url.includes("instagram")  ? "instagram"
            : url.includes("tiktok")     ? "tiktok"
            : url.includes("youtube")    ? "youtube"
            : url.includes("whatsapp") || url.includes("wa.me") ? "whatsapp"
            : url.includes("facebook")   ? "facebook"
            : url.includes("twitter") || url.includes("x.com") ? "twitter"
            : (slug || "").toLowerCase().replace(/\s/g, "").replace(/\..*$/, "");

  if (s === "instagram" || s === "nstagram") return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="2" y="2" width="20" height="20" rx="5" ry="5"/>
      <circle cx="12" cy="12" r="4.5"/>
      <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none"/>
    </svg>
  );
  if (s === "tiktok") return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.89-2.89 2.89 2.89 0 0 1 2.89-2.89c.28 0 .54.04.79.1V9.01a6.33 6.33 0 0 0-.79-.05 6.34 6.34 0 0 0-6.34 6.34 6.34 6.34 0 0 0 6.34 6.34 6.34 6.34 0 0 0 6.33-6.34V8.69a8.18 8.18 0 0 0 4.78 1.52V6.77a4.85 4.85 0 0 1-1.01-.08z"/>
    </svg>
  );
  if (s === "youtube") return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M22.54 6.42a2.78 2.78 0 0 0-1.95-1.96C18.88 4 12 4 12 4s-6.88 0-8.59.46A2.78 2.78 0 0 0 1.46 6.42 29 29 0 0 0 1 12a29 29 0 0 0 .46 5.58 2.78 2.78 0 0 0 1.95 1.96C5.12 20 12 20 12 20s6.88 0 8.59-.46a2.78 2.78 0 0 0 1.95-1.96A29 29 0 0 0 23 12a29 29 0 0 0-.46-5.58z"/>
      <polygon points="9.75 15.02 15.5 12 9.75 8.98 9.75 15.02" fill="currentColor" stroke="none"/>
    </svg>
  );
  if (s === "whatsapp") return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413z"/>
    </svg>
  );
  if (s === "facebook") return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/>
    </svg>
  );
  if (s === "twitter" || s === "x") return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-4.714-6.231-5.401 6.231H2.746l7.73-8.835L1.254 2.25H8.08l4.253 5.622 5.911-5.622zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
    </svg>
  );
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <circle cx="12" cy="12" r="10"/>
      <path d="M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10A15.3 15.3 0 0 1 12 2z"/>
    </svg>
  );
}

/* ── Payment icons ───────────────────────────────────────────────── */
const paymentIcons = [
  { id: "visa",       label: "Visa",              text: "VISA" },
  { id: "mastercard", label: "Mastercard",        text: "MC" },
  { id: "amex",       label: "American Express",  text: "AMEX" },
  { id: "applepay",   label: "Apple Pay",         text: "Apple Pay" },
  { id: "googlepay",  label: "Google Pay",        text: "G Pay" },
  { id: "mada",       label: "Mada",              text: "mada" },
];

/* ── Mobile accordion ────────────────────────────────────────────── */
function AccordionColumn({ heading, links, isRtl }) {
  const [open, setOpen] = useState(false);
  return (
    <div style={{ borderBottom: `1px solid ${BORDER}` }}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="w-full flex items-center justify-between py-4"
        style={{ textAlign: isRtl ? "right" : "left" }}
        aria-expanded={open}
      >
        <span
          className="text-xs font-bold uppercase tracking-widest"
          style={{ color: HEADING }}
        >
          {heading}
        </span>
        <ChevronDown
          size={15}
          style={{ color: MUTED }}
          className={`transition-transform duration-200 flex-shrink-0 ${open ? "rotate-180" : ""} ${isRtl ? "mr-auto ml-0" : ""}`}
          aria-hidden="true"
        />
      </button>
      {open && (
        <ul className="pb-4 space-y-3">
          {links.map((l) => (
            <li key={l.to}>
              <Link
                to={l.to}
                className="text-sm transition-colors hover:opacity-100"
                style={{ color: LINK, opacity: 0.85 }}
              >
                {l.label}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/* ═══ Main Footer ════════════════════════════════════════════════════ */
export default function Footer() {
  const year               = new Date().getFullYear();
  const { categories }     = useRootCategories();
  const { socials }        = useSocials();
  const { phone, email }   = useContactInfo();
  const { name: siteName } = useSiteSettings();
  const { lang }           = useLang();
  const lp                 = useLangPath();
  const tr                 = T[lang] ?? T.ar;
  const isRtl              = lang === "ar";

  /* Shop column from API categories */
  const EXCLUDED_SLUGS  = ["wholesale", "b2b", "wholesale-b2b", "search"];
  const EXCLUDED_LABELS = ["wholesale", "b2b", "wholesale/b2b", "search"];
  const shopColumn = {
    heading: tr.shop,
    links: categories
      .filter((c) =>
        !EXCLUDED_SLUGS.includes(c.slug?.toLowerCase()) &&
        !EXCLUDED_LABELS.includes(c.name?.toLowerCase())
      )
      .slice(0, 7)
      .map((c) => ({ label: c.name, to: lp(`/collections/${c.slug}`) })),
  };

  const staticColumns = buildStaticColumns(tr, lp);
  const columns = [shopColumn, ...staticColumns];

  return (
    <footer
      style={{ background: BG, direction: isRtl ? "rtl" : "ltr" }}
      className="mt-0"
    >
      {/* ── Main body ── */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-10">

        {/* ─────── Desktop layout ─────── */}
        <div className="hidden md:grid md:grid-cols-12 gap-10 lg:gap-14">

          {/* Brand column — 4 cols */}
          <div className="col-span-4 flex flex-col gap-6">
            {/* Logo — natural colours on light bg */}
            <div className="w-fit">
              <Logo />
            </div>

            {/* Tagline */}
            <p className="text-base leading-relaxed" style={{ color: MUTED }}>
              {isRtl
                ? "جمالك أولويتنا — منتجات عناية أصيلة تصل إليك بكل ثقة."
                : "Your beauty, our priority — authentic care products delivered with confidence."}
            </p>

            {/* Social icons */}
            {socials.length > 0 && (
              <div>
                <p className="text-xs uppercase tracking-[0.2em] font-semibold mb-3" style={{ color: ACCENT }}>
                  {tr.followUs}
                </p>
                <div className="flex gap-3 flex-wrap">
                  {socials.map((s) => (
                    <a
                      key={s.id}
                      href={s.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={s.slug}
                      className="transition-opacity hover:opacity-100"
                      style={{ color: LINK, opacity: 0.7 }}
                    >
                      <SocialIcon slug={s.slug} link={s.link} size={18} />
                    </a>
                  ))}
                </div>
              </div>
            )}

            {/* Contact */}
            {(email || phone) && (
              <div>
                <p className="text-xs uppercase tracking-[0.2em] font-semibold mb-3" style={{ color: ACCENT }}>
                  {tr.contact}
                </p>
                <div className="space-y-2.5 text-base">
                  {email && (
                    <a
                      href={email.value.startsWith("http") ? email.value : `mailto:${email.value}`}
                      className="flex items-center gap-2.5 transition-opacity hover:opacity-100"
                      style={{ color: LINK, opacity: 0.75 }}
                    >
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true" className="flex-shrink-0">
                        <rect x="2" y="4" width="20" height="16" rx="2"/>
                        <path d="M2 7l10 7 10-7"/>
                      </svg>
                      <span className="truncate">{email.name || email.value}</span>
                    </a>
                  )}
                  {phone && (
                    <a
                      href={phone.value.includes("wa.me") ? (phone.value.startsWith("http") ? phone.value : `https://${phone.value}`) : `tel:${phone.value}`}
                      target={phone.value.includes("wa.me") ? "_blank" : undefined}
                      rel={phone.value.includes("wa.me") ? "noopener noreferrer" : undefined}
                      className="flex items-center gap-2.5 transition-opacity hover:opacity-100"
                      style={{ color: LINK, opacity: 0.75 }}
                    >
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true" className="flex-shrink-0">
                        <path d="M3 5a2 2 0 0 1 2-2h3.28a1 1 0 0 1 .948.684l1.498 4.493a1 1 0 0 1-.502 1.21l-2.257 1.13a11.042 11.042 0 0 0 5.516 5.516l1.13-2.257a1 1 0 0 1 1.21-.502l4.493 1.498a1 1 0 0 1 .684.949V19a2 2 0 0 1-2 2h-1C9.716 21 3 14.284 3 6V5z" strokeLinecap="round" strokeLinejoin="round"/>
                      </svg>
                      <span>{phone.name || phone.value}</span>
                    </a>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Nav columns — 8 cols split into 3 */}
          <div className="col-span-8 grid grid-cols-3 gap-8">
            {columns.map(({ heading, links }) => (
              <div key={heading}>
                <h3
                  className="text-sm font-bold uppercase tracking-[0.2em] pb-3 mb-5"
                  style={{ color: HEADING, borderBottom: `1px solid ${BORDER}` }}
                >
                  {heading}
                </h3>
                <ul className="space-y-3">
                  {links.map((l) => (
                    <li key={l.to}>
                      <Link
                        to={l.to}
                        className="text-base transition-opacity hover:opacity-100 hover:underline"
                        style={{ color: LINK, opacity: 0.75, textDecorationColor: ACCENT }}
                      >
                        {l.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        {/* ─────── Mobile layout ─────── */}
        <div className="md:hidden">
          {/* Brand block */}
          <div className="pb-8 flex flex-col gap-5" style={{ borderBottom: `1px solid ${BORDER}` }}>
            <div className="w-fit">
              <Logo />
            </div>
            <p className="text-sm leading-relaxed" style={{ color: MUTED }}>
              {isRtl
                ? "جمالك أولويتنا — منتجات عناية أصيلة تصل إليك بكل ثقة."
                : "Your beauty, our priority — authentic care products delivered with confidence."}
            </p>
            {socials.length > 0 && (
              <div className="flex gap-3 flex-wrap">
                {socials.map((s) => (
                  <a
                    key={s.id}
                    href={s.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={s.slug}
                    style={{ color: LINK }}
                  >
                    <SocialIcon slug={s.slug} link={s.link} size={20} />
                  </a>
                ))}
              </div>
            )}
          </div>

          {/* Accordion columns */}
          <div className="mt-2">
            {columns.map(({ heading, links }) => (
              <AccordionColumn key={heading} heading={heading} links={links} isRtl={isRtl} />
            ))}
          </div>

          {/* Contact mobile */}
          {(email || phone) && (
            <div className="pt-6 space-y-2.5 text-sm">
              {email && (
                <a
                  href={email.value.startsWith("http") ? email.value : `mailto:${email.value}`}
                  className="flex items-center gap-2"
                  style={{ color: LINK }}
                >
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                    <rect x="2" y="4" width="20" height="16" rx="2"/><path d="M2 7l10 7 10-7"/>
                  </svg>
                  {email.name || email.value}
                </a>
              )}
              {phone && (
                <a
                  href={phone.value.includes("wa.me") ? (phone.value.startsWith("http") ? phone.value : `https://${phone.value}`) : `tel:${phone.value}`}
                  className="flex items-center gap-2"
                  style={{ color: LINK }}
                >
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                    <path d="M3 5a2 2 0 0 1 2-2h3.28a1 1 0 0 1 .948.684l1.498 4.493a1 1 0 0 1-.502 1.21l-2.257 1.13a11.042 11.042 0 0 0 5.516 5.516l1.13-2.257a1 1 0 0 1 1.21-.502l4.493 1.498a1 1 0 0 1 .684.949V19a2 2 0 0 1-2 2h-1C9.716 21 3 14.284 3 6V5z" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                  {phone.name || phone.value}
                </a>
              )}
            </div>
          )}
        </div>
      </div>

      {/* ── Bottom bar ── */}
      <div style={{ borderTop: `1px solid ${BORDER}`, background: BG_BOTTOM }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-4">

          {/* Copyright */}
          <p className="text-sm order-last sm:order-none" style={{ color: MUTED }}>
            © {year} {siteName || SITE_CONFIG.name}. {tr.rights}
          </p>

          {/* Payment icons */}
          <div
            className="flex items-center gap-1.5 flex-wrap justify-center"
            aria-label="Accepted payment methods"
          >
            {paymentIcons.map(({ id, label, text }) => (
              <span
                key={id}
                title={label}
                aria-label={label}
                className="inline-flex items-center justify-center h-6 px-2 rounded text-[9px] font-bold tracking-tight"
                style={{
                  color: HEADING,
                  border: `1px solid ${BORDER}`,
                  background: "rgba(32, 30, 43, 0.06)",
                  minWidth: "38px",
                }}
              >
                {text}
              </span>
            ))}
          </div>

        </div>
      </div>
    </footer>
  );
}

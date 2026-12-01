import { Link } from "react-router-dom";
import { useSiteSettings } from "../../hooks/useSiteSettings";
import { useLangPath } from "../../hooks/useLangPath";

const FALLBACK_LOGO = "/logo.png";

/**
 * Logo — renders the CMS logo when available, with an immediate local fallback.
 * The local fallback prevents any empty/vite flash before settings load.
 */
export default function Logo({ className = "" }) {
  const { name, logo } = useSiteSettings();
  const lp = useLangPath();
  const logoSrc = logo || FALLBACK_LOGO;

  return (
    <Link
      to={lp("/")}
      aria-label={`${name || "Home"} — home`}
      className={`flex items-center shrink-0 ${className}`}
    >
      <img
        src={logoSrc}
        alt={name || "Logo"}
        className="h-10 w-auto object-contain"
        loading="eager"
        fetchPriority="high"
        decoding="async"
        onError={(e) => {
          if (e.currentTarget.src !== window.location.origin + FALLBACK_LOGO) {
            e.currentTarget.src = FALLBACK_LOGO;
          }
        }}
      />
    </Link>
  );
}

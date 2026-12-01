import { useEffect, useState } from "react";
import { X, Sparkles, Loader2 } from "lucide-react";
import { useGoogleLogin } from "@react-oauth/google";
import { loginWithGoogle } from "../../services/auth";
import { useAuth } from "../../context/AuthContext";
import { useLang } from "../../context/LanguageContext";

const T = {
  en: {
    badge:        "New Arrivals",
    heroLine1:    "Glow Starts",
    heroLine2:    "From Within",
    welcome:      "Welcome",
    subtitle:     "Sign in to track orders, save your wishlist, and enjoy a personalised experience.",
    terms:        "By continuing you agree to our",
    termsLink:    "Terms",
    privacyLink:  "Privacy Policy",
    googleBtn:    "Continue with Google",
    signingIn:    "Signing in…",
    googleCancel: "Google sign-in was cancelled.",
    googleFail:   "Google sign-in failed. Please try again.",
  },
  ar: {
    badge:        "وصل حديثاً",
    heroLine1:    "البريق يبدأ",
    heroLine2:    "من الداخل",
    welcome:      "أهلاً بك",
    subtitle:     "سجّل دخولك لتتابع طلباتك وتحفظ قائمة أمنياتك وتستمتع بتجربة مخصصة.",
    terms:        "بالمتابعة فأنت توافق على",
    termsLink:    "الشروط",
    privacyLink:  "سياسة الخصوصية",
    googleBtn:    "المتابعة بحساب جوجل",
    signingIn:    "جارٍ تسجيل الدخول…",
    googleCancel: "تم إلغاء تسجيل الدخول عبر جوجل.",
    googleFail:   "فشل تسجيل الدخول عبر جوجل. يرجى المحاولة مرة أخرى.",
  },
};

/**
 * AuthModal — centered card with Google-only sign-in.
 */
export default function AuthModal({ open, onClose }) {
  const { lang } = useLang();
  const tr = T[lang] ?? T.en;

  // Close on Escape
  useEffect(() => {
    if (!open) return;
    const handle = (e) => { if (e.key === "Escape") onClose(); };
    document.addEventListener("keydown", handle);
    return () => document.removeEventListener("keydown", handle);
  }, [open, onClose]);

  // Lock body scroll
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [open]);

  return (
    <>
      {/* Backdrop */}
      <div
        aria-hidden="true"
        onClick={onClose}
        className={`fixed inset-0 z-40 bg-black/60 backdrop-blur-sm transition-opacity duration-300
          ${open ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"}`}
      />

      {/* Modal */}
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Account"
        className={`fixed z-50 inset-0 flex items-center justify-center p-4 transition-all duration-300
          ${open ? "opacity-100 scale-100 pointer-events-auto" : "opacity-0 scale-95 pointer-events-none"}`}
      >
        <div className="relative bg-white rounded-3xl shadow-2xl w-full max-w-sm overflow-hidden">

          {/* Close button */}
          <button
            onClick={onClose}
            aria-label="Close"
            className="absolute top-4 right-4 z-10 p-1.5 rounded-full hover:bg-black/10 transition-colors text-white"
          >
            <X size={18} aria-hidden="true" />
          </button>

          {/* Hero image */}
          <div className="relative h-48 overflow-hidden" style={{ backgroundColor: "#e8d9c4" }}>
            <img
              src="https://images.unsplash.com/photo-1598440947619-2c35fc9aa908?w=600&q=85&auto=format&fit=crop"
              alt=""
              className="w-full h-full object-cover object-top opacity-80"
              loading="lazy"
            />
            {/* overlay text */}
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-1">
              <div className="bg-white/80 backdrop-blur-sm rounded-full px-3 py-1 flex items-center gap-1.5 shadow-sm mb-2">
                <Sparkles size={11} className="text-brand" />
                <span className="text-[10px] font-bold text-brand-dark tracking-widest uppercase">{tr.badge}</span>
              </div>
              <p className="font-serif text-2xl font-semibold text-white drop-shadow text-center leading-snug">
                {tr.heroLine1}<br /><em>{tr.heroLine2}</em>
              </p>
            </div>
          </div>

          {/* Content */}
          <div className="px-8 py-7 flex flex-col items-center text-center gap-5">
            <div>
              <h2 className="font-serif text-xl font-semibold text-brand-dark">{tr.welcome}</h2>
              <p className="text-xs text-gray-400 mt-1 leading-relaxed">{tr.subtitle}</p>
            </div>

            <GoogleButton onSuccess={onClose} tr={tr} />

            <p className="text-[11px] text-gray-300">
              {tr.terms}{" "}
              <a href="/policies/terms" className="underline hover:text-gray-400 transition-colors">{tr.termsLink}</a>
              {" "}&amp;{" "}
              <a href="/policies/privacy" className="underline hover:text-gray-400 transition-colors">{tr.privacyLink}</a>.
            </p>
          </div>

        </div>
      </div>
    </>
  );
}

/* ─── Google Sign-in Button ──────────────────────────────────────────────── */
function GoogleButton({ onSuccess, tr }) {
  const { login } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error,   setError]   = useState(null);

  const googleLogin = useGoogleLogin({
    onSuccess: async (tokenResponse) => {
      setLoading(true);
      setError(null);
      try {
        const profileRes = await fetch("https://www.googleapis.com/oauth2/v3/userinfo", {
          headers: { Authorization: `Bearer ${tokenResponse.access_token}` },
        });
        const profile = await profileRes.json();

        const { user, token } = await loginWithGoogle({
          token       : tokenResponse.access_token,
          provider_id : profile.sub,
          email       : profile.email,
          first_name  : profile.given_name  ?? "",
          last_name   : profile.family_name ?? "",
        });

        if (!user.image && profile.picture) {
          user.image = profile.picture;
        }

        login(user, token);
        onSuccess?.();
      } catch (err) {
        setError(err.message ?? tr.googleFail);
      } finally {
        setLoading(false);
      }
    },
    onError: () => setError(tr.googleCancel),
  });

  return (
    <div className="flex flex-col items-center gap-2 w-full">
      <button
        type="button"
        onClick={() => { setError(null); googleLogin(); }}
        disabled={loading}
        className="w-full flex items-center justify-center gap-3 border border-gray-200 rounded-xl py-3 px-4 text-sm font-semibold text-gray-700 hover:bg-gray-50 hover:border-gray-300 transition-all disabled:opacity-60 shadow-sm"
      >
        {loading ? (
          <Loader2 size={16} className="animate-spin text-brand" />
        ) : (
          <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true">
            <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/>
            <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/>
            <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/>
            <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.18 1.48-4.97 2.31-8.16 2.31-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/>
          </svg>
        )}
        {loading ? tr.signingIn : tr.googleBtn}
      </button>
      {error && <p className="text-xs text-red-500 text-center">{error}</p>}
    </div>
  );
}

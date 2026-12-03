import { useEffect, useRef, useState } from "react";
import { useLang } from "../../context/LanguageContext";

function IconAuthentic() {
  return (
    <svg viewBox="0 0 48 48" fill="none" className="w-7 h-7" aria-hidden="true">
      <circle cx="24" cy="19" r="9" stroke="currentColor" strokeWidth="1.5"/>
      <path d="M9 43c0-8.284 6.716-15 15-15s15 6.716 15 15" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
      <path d="M19 19l3 3L28 15" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  );
}
function IconDelivery() {
  return (
    <svg viewBox="0 0 48 48" fill="none" className="w-7 h-7" aria-hidden="true">
      <rect x="3" y="15" width="27" height="17" rx="2" stroke="currentColor" strokeWidth="1.5"/>
      <path d="M30 21h8l5 7v6H30V21z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round"/>
      <circle cx="11" cy="34" r="3" stroke="currentColor" strokeWidth="1.5"/>
      <circle cx="37" cy="34" r="3" stroke="currentColor" strokeWidth="1.5"/>
    </svg>
  );
}
function IconSecure() {
  return (
    <svg viewBox="0 0 48 48" fill="none" className="w-7 h-7" aria-hidden="true">
      <path d="M24 4l17 6v13c0 10-7 17-17 21C14 40 7 33 7 23V10l17-6z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round"/>
      <path d="M17 24l5 5 9-10" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  );
}
function IconLoyalty() {
  return (
    <svg viewBox="0 0 48 48" fill="none" className="w-7 h-7" aria-hidden="true">
      <rect x="6" y="20" width="36" height="22" rx="2" stroke="currentColor" strokeWidth="1.5"/>
      <path d="M6 28h36" stroke="currentColor" strokeWidth="1.5"/>
      <path d="M24 20v-5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
      <path d="M17 20c0-3.866 3.134-7 7-7s7 3.134 7 7" stroke="currentColor" strokeWidth="1.5"/>
      <path d="M24 28v9M19 32h10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
    </svg>
  );
}
function IconSupport() {
  return (
    <svg viewBox="0 0 48 48" fill="none" className="w-7 h-7" aria-hidden="true">
      <path d="M9 27c0-8.284 6.716-15 15-15s15 6.716 15 15v2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
      <rect x="7" y="27" width="6" height="10" rx="2" stroke="currentColor" strokeWidth="1.5"/>
      <rect x="35" y="27" width="6" height="10" rx="2" stroke="currentColor" strokeWidth="1.5"/>
      <path d="M41 37c0 4-7.163 7-17 7" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
    </svg>
  );
}

const TRUST_ITEMS = {
  en: [
    { id: 1, Icon: IconAuthentic, label: "100% Authentic",    desc: "Genuine K-Beauty products sourced from Korea" },
    { id: 2, Icon: IconDelivery,  label: "Fast UAE Delivery", desc: "Quick & reliable delivery across UAE" },
    { id: 3, Icon: IconSecure,    label: "Secure Payments",   desc: "Safe & encrypted checkout" },
    { id: 4, Icon: IconLoyalty,   label: "Loyalty Rewards",   desc: "Earn points & enjoy exclusive member benefits" },
    { id: 5, Icon: IconSupport,   label: "Dedicated Support", desc: "We're here to help you anytime" },
  ],
  ar: [
    { id: 1, Icon: IconAuthentic, label: "100% أصلي",        desc: "منتجات K-Beauty أصلية مصدرها كوريا" },
    { id: 2, Icon: IconDelivery,  label: "توصيل سريع",       desc: "توصيل سريع وموثوق في جميع أنحاء الإمارات" },
    { id: 3, Icon: IconSecure,    label: "دفع آمن",           desc: "دفع مشفّر وآمن" },
    { id: 4, Icon: IconLoyalty,   label: "مكافآت الولاء",    desc: "اكسب نقاطاً واستمتع بمزايا حصرية" },
    { id: 5, Icon: IconSupport,   label: "دعم مخصص",         desc: "نحن هنا لمساعدتك في أي وقت" },
  ],
};

export default function TrustBar() {
  const { lang } = useLang();
  const items = TRUST_ITEMS[lang] ?? TRUST_ITEMS.ar;

  const ref = useRef(null);
  const [visItems, setVisItems] = useState([]);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          // Stagger each item in
          items.forEach((_, i) => {
            setTimeout(() => {
              setVisItems(prev => [...new Set([...prev, i])]);
            }, i * 100);
          });
          obs.disconnect();
        }
      },
      { threshold: 0.15 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [items]);

  return (
    <section id="trust" ref={ref} className="py-12 bg-white border-y border-gray-100 overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-px bg-gray-100 rounded-sm overflow-hidden">
          {items.map((item, i) => (
            <div
              key={item.id}
              className={`
                group relative flex flex-col items-center text-center gap-3 px-4 py-7
                bg-white hover:bg-gray-50
                transition-all duration-500 ease-out cursor-default
                ${visItems.includes(i)
                  ? "opacity-100 translate-y-0"
                  : "opacity-0 translate-y-6"}
              `}
            >
              {/* Icon with animated circle */}
              <div className="relative">
                <div className="
                  w-14 h-14 rounded-full
                  flex items-center justify-center
                  bg-gray-50 group-hover:bg-brand/10
                  border border-gray-100 group-hover:border-brand/20
                  transition-all duration-300
                  group-hover:scale-110
                ">
                  <span className="text-gray-600 group-hover:text-brand transition-colors duration-300">
                    <item.Icon />
                  </span>
                </div>
                {/* Ping animation dot */}
                <span className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-brand/60 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
              </div>

              <div>
                <p className="text-xs font-bold tracking-wide text-gray-900 uppercase mb-1" dir="ltr">
                  {item.label}
                </p>
                <p className="text-xs text-gray-500 leading-relaxed">
                  {item.desc}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

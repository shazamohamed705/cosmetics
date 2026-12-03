import { useLang } from "../../context/LanguageContext";

const SUB_MESSAGES = {
  en: [
    { text: "✦  FREE STANDARD SHIPPING ON ORDERS OVER ", bold: false },
    { text: "AED 150",                                   bold: true  },
    { text: "   ✦  EASY RETURNS WITHIN ",               bold: false },
    { text: "30 DAYS",                                   bold: true  },
    { text: "   ✦  AUTHENTIC PRODUCTS GUARANTEED",       bold: false },
    { text: "   ✦  SHOP NOW & SAVE UP TO ",              bold: false },
    { text: "30%",                                       bold: true  },
    { text: " ON SELECTED ITEMS",                        bold: false },
  ],
  ar: [
    { text: "✦  شحن مجاني للطلبات التي تتجاوز ",       bold: false },
    { text: "١٥٠ درهم",                                 bold: true  },
    { text: "   ✦  إرجاع سهل خلال ",                   bold: false },
    { text: "٣٠ يوماً",                                 bold: true  },
    { text: "   ✦  منتجات أصلية مضمونة",               bold: false },
    { text: "   ✦  تسوق الآن ووفر حتى ",               bold: false },
    { text: "٣٠٪",                                      bold: true  },
    { text: " على منتجات مختارة",                       bold: false },
  ],
};

const REPEAT = 4;

function Segment({ seg, i }) {
  return seg.bold
    ? <strong key={i} className="font-semibold text-gray-900">{seg.text}</strong>
    : <span key={i}>{seg.text}</span>;
}

function Message({ messages }) {
  return (
    <span className="inline-flex items-center whitespace-nowrap" style={{ padding: "0 2.5rem" }}>
      {messages.map((seg, i) => <Segment key={i} seg={seg} i={i} />)}
    </span>
  );
}

export default function SubAnnouncementBar() {
  const { lang } = useLang();
  const messages = SUB_MESSAGES[lang] ?? SUB_MESSAGES.ar;

  const track = Array.from({ length: REPEAT }, (_, i) => (
    <Message key={i} messages={messages} />
  ));

  return (
    <div
      style={{ backgroundColor: "rgba(183, 207, 235, 0.55)" }}
      className="w-full h-9 flex items-center overflow-hidden border-b border-black/5 text-[11px] tracking-widest uppercase text-gray-900"
      aria-label="Promotions"
      dir="ltr"
    >
      <div className="animate-marquee flex shrink-0">
        {track}
        {track}
      </div>
    </div>
  );
}

import { useLang } from "../../context/LanguageContext";

const ANNOUNCEMENT = {
  en: [
    { text: "FREE",               bold: true  },
    { text: " SHIPPING FOR ALL ", bold: false },
    { text: "ORDERS",             bold: true  },
    { text: " OVER ",             bold: false },
    { text: "AED 150",            bold: true  },
  ],
  ar: [
    { text: "شحن مجاني",          bold: true  },
    { text: " لجميع الطلبات التي تتجاوز ", bold: false },
    { text: "150 درهم",           bold: true  },
  ],
};

/* 4 نسخ تكفي لملء الشاشة + seamless loop */
const REPEAT = 4;

function Segment({ seg, i }) {
  return seg.bold
    ? <strong key={i} className="font-bold">{seg.text}</strong>
    : <span key={i} className="font-normal">{seg.text}</span>;
}

function Message({ segments, isAr }) {
  return (
    <span
      className={`inline-flex items-center gap-1 whitespace-nowrap text-white select-none
        ${isAr
          ? "text-[13px] tracking-normal"
          : "text-xs tracking-widest uppercase"
        }`}
      style={{ padding: "0 3rem" }}
    >
      {segments.map((seg, i) => <Segment key={i} seg={seg} i={i} />)}
      <span style={{ margin: "0 1.5rem", opacity: 0.6 }}>✦</span>
    </span>
  );
}

export default function AnnouncementBar() {
  const { lang } = useLang();
  const segments = ANNOUNCEMENT[lang] ?? ANNOUNCEMENT.ar;
  const isAr = lang === "ar";

  /* نبني track واحد = REPEAT نسخة، ونكرره مرتين جنب بعض (للـ seamless loop) */
  const track = Array.from({ length: REPEAT }, (_, i) => (
    <Message key={i} segments={segments} isAr={isAr} />
  ));

  return (
    <div
      style={{ backgroundColor: "#C18665" }}
      className="fixed top-0 left-0 right-0 w-full h-10 min-h-[40px] flex items-center z-40 overflow-hidden"
      role="banner"
      aria-label="Announcement"
      dir="ltr"
    >
      {/*
        Track 1 + Track 2 متطابقان جنب بعض.
        الـ animation تحرك الكل بـ -50% → لما Track 1 يخرج، Track 2 يكمله بسلاسة.
      */}
      <div className="animate-marquee flex shrink-0">
        {track}
        {track}
      </div>
    </div>
  );
}

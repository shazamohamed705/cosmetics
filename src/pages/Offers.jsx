import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  Check, ChevronDown, LayoutGrid, LayoutList,
  PackageOpen, SlidersHorizontal, X,
} from "lucide-react";
import ProductCard from "../components/ui/ProductCard";
import { buildQuery } from "../services/api";
import { adaptProduct } from "../services/products";
import { useOffers } from "../hooks/useOffers";
import { useLang } from "../context/LanguageContext";
import { useLangPath } from "../hooks/useLangPath";

/* ══════════════════════════════════════════════════════════════════════════
   Translations
══════════════════════════════════════════════════════════════════════════ */
const T = {
  ar: {
    home: "الرئيسية",
    specialOffers: "العروض الخاصة",
    products: "منتج",
    items: "منتج",
    item: "منتج",
    sort: "الترتيب",
    sortFeatured: "مميز",
    sortNewest: "الأحدث",
    sortTopSeller: "الأكثر مبيعاً",
    sortPriceAsc: "السعر: من الأقل",
    sortPriceDesc: "السعر: من الأعلى",
    discount: "نسبة الخصم",
    discountRange: "نطاق الخصم",
    price: "السعر",
    priceRange: "نطاق السعر",
    label: "التصنيف",
    clearAll: "مسح الكل",
    reset: "إعادة ضبط",
    noOffers: "لا توجد عروض لهذا النطاق.",
    clearFilters: "مسح الفلاتر ←",
    offersUpTo: "خصم حتى",
    offersFrom: "عروض بخصم",
    off: "خصم",
    upTo: "حتى",
  },
  en: {
    home: "Home",
    specialOffers: "Special Offers",
    products: "products",
    items: "items",
    item: "item",
    sort: "Sort",
    sortFeatured: "Featured",
    sortNewest: "Newest",
    sortTopSeller: "Best Sellers",
    sortPriceAsc: "Price: Low → High",
    sortPriceDesc: "Price: High → Low",
    discount: "Discount %",
    discountRange: "Discount Range",
    price: "Price",
    priceRange: "Price Range",
    label: "Label",
    clearAll: "Clear all",
    reset: "Reset",
    noOffers: "No offers found for this discount range.",
    clearFilters: "Clear filters →",
    offersUpTo: "Offers — Up to",
    offersFrom: "Offers —",
    off: "% Off",
    upTo: "Up to",
  },
};

/* Direct endpoint — bypasses /catalog/ prefix used by the shared service */
const PRODUCTS_API = "https://mayysa.com/api/products";

async function fetchOffersPage(params) {
  const lang = localStorage.getItem("site_lang") ?? "ar";
  const qs   = buildQuery(params);
  const res  = await fetch(`${PRODUCTS_API}${qs}`, {
    headers: { Accept: "application/json", "Accept-Language": lang },
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

/* ══════════════════════════════════════════════════════════════════════════
   Constants
══════════════════════════════════════════════════════════════════════════ */
const SORT_VALUES = ["featured", "newest", "top-seller", "price-asc", "price-desc"];

function getSortOptions(tr) {
  return [
    { value: "featured",   label: tr.sortFeatured   },
    { value: "newest",     label: tr.sortNewest     },
    { value: "top-seller", label: tr.sortTopSeller  },
    { value: "price-asc",  label: tr.sortPriceAsc   },
    { value: "price-desc", label: tr.sortPriceDesc  },
  ];
}

function applyClientSort(arr, sort) {
  const a = [...arr];
  switch (sort) {
    case "price-asc":  return a.sort((x, y) => x.price - y.price);
    case "price-desc": return a.sort((x, y) => y.price - x.price);
    default:           return a;
  }
}

function sortToApiParams(sort) {
  switch (sort) {
    case "newest":     return { new: 1 };
    case "top-seller": return { top_seller: 1 };
    default:           return {};
  }
}

/* ══════════════════════════════════════════════════════════════════════════
   Products hook for offers (discount-filtered)
══════════════════════════════════════════════════════════════════════════ */
function useOffersProducts(params = {}) {
  const [products, setProducts] = useState([]);
  const [meta,     setMeta]     = useState(null);
  const [loading,  setLoading]  = useState(true);
  const [error,    setError]    = useState(null);

  const paramsKey = JSON.stringify(params);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    setProducts([]);

    async function fetchPage1() {
      const json  = await fetchOffersPage({ ...JSON.parse(paramsKey), page: 1, per_page: 20 });
      const payload    = json.data;
      const firstItems = Array.isArray(payload) ? payload : (payload?.items ?? []);
      const metaData   = Array.isArray(payload) ? null    : (payload?.meta  ?? null);

      if (cancelled) return;
      setMeta(metaData);
      setProducts(firstItems.map(adaptProduct));

      // Fetch remaining pages
      const lastPage = metaData?.last_page ?? 1;
      if (lastPage > 1) {
        const pageNums  = Array.from({ length: lastPage - 1 }, (_, i) => i + 2);
        const remaining = await Promise.all(
          pageNums.map((p) =>
            fetchOffersPage({ ...JSON.parse(paramsKey), page: p, per_page: 20 })
              .then((r) => {
                const pl = r.data;
                return Array.isArray(pl) ? pl : (pl?.items ?? []);
              })
              .catch(() => [])
          )
        );
        if (cancelled) return;
        setProducts([firstItems, ...remaining].flat().map(adaptProduct));
      }
    }

    fetchPage1()
      .catch((err) => { if (!cancelled) setError(err); })
      .finally(() => { if (!cancelled) setLoading(false); });

    return () => { cancelled = true; };
  }, [paramsKey]); // eslint-disable-line react-hooks/exhaustive-deps

  return { products, meta, loading, error };
}

/* ══════════════════════════════════════════════════════════════════════════
   UI helpers
══════════════════════════════════════════════════════════════════════════ */
function useOutsideClick(ref, handler) {
  useEffect(() => {
    function listener(e) {
      if (ref.current && !ref.current.contains(e.target)) handler();
    }
    document.addEventListener("mousedown", listener);
    return () => document.removeEventListener("mousedown", listener);
  }, [ref, handler]);
}

function FilterDropdown({ label, activeCount = 0, children }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  useOutsideClick(ref, () => setOpen(false));
  const hasActive = activeCount > 0;
  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen(v => !v)}
        className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border rounded-full
          transition-colors duration-150 whitespace-nowrap select-none
          ${hasActive ? "bg-gray-900 text-white border-gray-900" : "bg-white text-gray-700 border-gray-300 hover:border-gray-500"}`}
      >
        {label}
        {hasActive && (
          <span className="ml-0.5 bg-white text-gray-900 rounded-full w-4 h-4 flex items-center justify-center text-[10px] font-bold leading-none">
            {activeCount}
          </span>
        )}
        <ChevronDown size={12} className={`transition-transform duration-150 ${open ? "rotate-180" : ""}`} />
      </button>
      {open && (
        <div className="absolute start-0 top-full mt-1.5 z-30 bg-white border border-gray-200 rounded-xl shadow-xl min-w-[200px] p-3">
          {children}
        </div>
      )}
    </div>
  );
}

function CheckRow({ label, checked, onChange, count }) {
  return (
    <label className="flex items-center justify-between gap-3 py-1.5 cursor-pointer group">
      <div className="flex items-center gap-2">
        <span className={`w-4 h-4 rounded border flex items-center justify-center shrink-0 transition-colors
          ${checked ? "bg-gray-900 border-gray-900" : "border-gray-300 group-hover:border-gray-500"}`}>
          {checked && <Check size={10} className="text-white" strokeWidth={3} />}
        </span>
        <input type="checkbox" className="sr-only" checked={checked} onChange={onChange} />
        <span className="text-xs text-gray-700">{label}</span>
      </div>
      {count != null && <span className="text-[10px] text-gray-400">{count}</span>}
    </label>
  );
}

function PriceFilter({ min, max, value, onChange, currency = "SAR" }) {
  const [lo, setLo] = useState(value[0]);
  const [hi, setHi] = useState(value[1]);
  useEffect(() => { setLo(value[0]); setHi(value[1]); }, [value]);
  function commit(newLo, newHi) { setLo(newLo); setHi(newHi); onChange([newLo, newHi]); }
  return (
    <div className="flex flex-col gap-3 pt-1" dir="ltr">
      <div className="flex items-center justify-between text-xs text-gray-500">
        <span>{lo} {currency}</span><span>{hi} {currency}</span>
      </div>
      <input type="range" min={min} max={max} step={1} value={lo}
        onChange={e => commit(Math.min(Number(e.target.value), hi - 1), hi)}
        className="w-full accent-gray-900 h-1 cursor-pointer" />
      <input type="range" min={min} max={max} step={1} value={hi}
        onChange={e => commit(lo, Math.max(Number(e.target.value), lo + 1))}
        className="w-full accent-gray-900 h-1 cursor-pointer" />
    </div>
  );
}

function SkeletonCard() {
  return (
    <div className="rounded-sm overflow-hidden border border-gray-100 bg-white animate-pulse">
      <div className="aspect-square bg-gray-100" />
      <div className="p-3 space-y-2">
        <div className="h-2.5 w-1/3 bg-gray-100 rounded" />
        <div className="h-3 w-3/4 bg-gray-100 rounded" />
        <div className="h-8 w-full bg-gray-100 rounded mt-2" />
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════════════════
   Discount range filter widget
══════════════════════════════════════════════════════════════════════════ */
function DiscountFilter({ value, onChange }) {
  // value = [min, max] in %
  const [lo, setLo] = useState(value[0]);
  const [hi, setHi] = useState(value[1]);
  useEffect(() => { setLo(value[0]); setHi(value[1]); }, [value]);
  function commit(newLo, newHi) { setLo(newLo); setHi(newHi); onChange([newLo, newHi]); }
  return (
    <div className="flex flex-col gap-3 pt-1" dir="ltr">
      <div className="flex items-center justify-between text-xs text-gray-500">
        <span>{lo}%</span><span>{hi}%</span>
      </div>
      <input type="range" min={0} max={100} step={1} value={lo}
        onChange={e => commit(Math.min(Number(e.target.value), hi - 1), hi)}
        className="w-full accent-gray-900 h-1 cursor-pointer" />
      <input type="range" min={0} max={100} step={1} value={hi}
        onChange={e => commit(lo, Math.max(Number(e.target.value), lo + 1))}
        className="w-full accent-gray-900 h-1 cursor-pointer" />
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════════════════
   Offers Hero Banner
   - shows offer.image when it's a real image (not default.png)
   - falls back to a scrolling strip of discounted product thumbnails
══════════════════════════════════════════════════════════════════════════ */
function OffersHero({ offer, products = [], tr }) {
  if (!offer) return null;

  const headline = offer.heading_title || tr.specialOffers;
  const sub      = offer.description  || "";
  const disc     = offer.discount_percentage ? parseFloat(offer.discount_percentage) : null;

  // Treat "default.png" (or missing) as no image → show product scroll instead
  const hasRealImage =
    offer.image &&
    !offer.image.includes("default.png") &&
    !offer.image.includes("default.");

  // Build scroll images from products that have a thumbnail
  const scrollImgs = products
    .map(p => p.image || p._raw?.thumbnail || null)
    .filter(Boolean)
    .slice(0, 20);

  // Duplicate for seamless loop
  const loopImgs = scrollImgs.length > 0
    ? [...scrollImgs, ...scrollImgs]
    : [];

  return (
    <div
      className="relative overflow-hidden rounded-2xl mb-8 flex flex-col sm:flex-row items-stretch justify-between gap-0 min-h-[200px] sm:min-h-[220px]"
      style={{ background: "linear-gradient(135deg, #1a1a1a 0%, #3a2a1a 100%)" }}
    >
      {/* Decorative glows */}
      <span className="absolute -top-10 -right-10 w-52 h-52 rounded-full opacity-10 pointer-events-none"
        style={{ background: "radial-gradient(circle, #d4a85a 0%, transparent 70%)" }} aria-hidden="true" />
      <span className="absolute -bottom-8 -left-8 w-40 h-40 rounded-full opacity-10 pointer-events-none"
        style={{ background: "radial-gradient(circle, #d4a85a 0%, transparent 70%)" }} aria-hidden="true" />

      {/* ── Left: text copy ── */}
      <div className="relative z-10 flex-1 px-8 py-10">
        {disc && (
          <span className="inline-block bg-brand text-white text-xs font-bold px-3 py-1 rounded-full tracking-wide mb-3">
            {tr.upTo} {disc}% {tr.off.replace("%", "").trim()}
          </span>
        )}
        <h1 className="font-serif text-2xl sm:text-3xl md:text-4xl font-semibold text-white leading-snug">
          {headline}
        </h1>
        {sub && (
          <p className="mt-3 text-sm text-gray-300 leading-relaxed max-w-sm">{sub}</p>
        )}
      </div>

      {/* ── Right: real image OR product scroll strip ── */}
      <div className="relative z-10 flex-shrink-0 flex items-center justify-center
                      w-full sm:w-72 md:w-80 h-52 sm:h-56 overflow-hidden">
        {hasRealImage ? (
          /* Real offer image */
          <img
            src={offer.image}
            alt={headline}
            className="w-full h-full object-cover object-center"
            loading="eager"
          />
        ) : loopImgs.length > 0 ? (
          /* Scrolling product thumbnails */
          <div className="w-full h-full flex flex-col gap-2 overflow-hidden py-3 px-2">
            {/* Row 1 — scrolls left */}
            <div className="flex gap-2 animate-marquee-slow whitespace-nowrap">
              {loopImgs.map((src, i) => (
                <img key={i} src={src} alt="" aria-hidden="true"
                  className="w-20 h-20 rounded-lg object-cover flex-shrink-0 opacity-90 hover:opacity-100 transition-opacity"
                  loading="lazy" />
              ))}
            </div>
            {/* Row 2 — scrolls right (reverse) */}
            <div className="flex gap-2 animate-marquee-reverse whitespace-nowrap">
              {[...loopImgs].reverse().map((src, i) => (
                <img key={i} src={src} alt="" aria-hidden="true"
                  className="w-20 h-20 rounded-lg object-cover flex-shrink-0 opacity-90 hover:opacity-100 transition-opacity"
                  loading="lazy" />
              ))}
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════════════════
   Main Offers page
══════════════════════════════════════════════════════════════════════════ */
export default function Offers() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { lang } = useLang();
  const lp = useLangPath();
  const tr = T[lang] ?? T.ar;

  // Read discount filters from URL query params
  const urlMin = searchParams.get("min_discount");
  const urlMax = searchParams.get("max_discount");

  // Local discount range state (synced with URL)
  const [discountRange, setDiscountRange] = useState([
    urlMin ? parseFloat(urlMin) : 0,
    urlMax ? parseFloat(urlMax) : 100,
  ]);

  // Update URL when discount range changes
  function applyDiscountRange([lo, hi]) {
    setDiscountRange([lo, hi]);
    const next = new URLSearchParams(searchParams);
    if (lo > 0)   next.set("min_discount", String(lo));
    else          next.delete("min_discount");
    if (hi < 100) next.set("max_discount", String(hi));
    else          next.delete("max_discount");
    setSearchParams(next, { replace: true });
  }

  const [sort,       setSort]       = useState("featured");
  const [compact,    setCompact]    = useState(false);
  const [sortOpen,   setSortOpen]   = useState(false);
  const sortRef = useRef(null);
  useOutsideClick(sortRef, () => setSortOpen(false));
  const [priceRange, setPriceRange] = useState([0, 1000]);
  const [badgeFilter,setBadgeFilter]= useState(new Set());

  const { offer } = useOffers();

  // Build API params: always pass min_discount = 1 as baseline so we only
  // show discounted products, then layer in the user's chosen range.
  const apiParams = useMemo(() => {
    const p = {
      ...sortToApiParams(sort),
      min_discount: discountRange[0] > 0 ? discountRange[0] : 1,
    };
    if (discountRange[1] < 100) p.max_discount = discountRange[1];
    return p;
  }, [sort, discountRange]);

  const { products: raw, meta, loading } = useOffersProducts(apiParams);

  // Derive filter ranges from products
  const priceMin  = useMemo(() => raw.length ? Math.floor(Math.min(...raw.map(p => p.price))) : 0, [raw]);
  const priceMax  = useMemo(() => raw.length ? Math.ceil( Math.max(...raw.map(p => p.price))) : 1000, [raw]);
  const badgeOpts = useMemo(() => [...new Set(raw.map(p => p.badge).filter(Boolean))].sort(), [raw]);

  useEffect(() => {
    setPriceRange([priceMin, priceMax]);
    setBadgeFilter(new Set());
  }, [priceMin, priceMax]);

  // Apply client-side filters
  const products = useMemo(() => {
    let list = raw;
    list = list.filter(p => p.price >= priceRange[0] && p.price <= priceRange[1]);
    if (badgeFilter.size > 0) list = list.filter(p => p.badge && badgeFilter.has(p.badge));
    return applyClientSort(list, sort);
  }, [raw, priceRange, badgeFilter, sort]);

  const priceActive = (priceRange[0] > priceMin || priceRange[1] < priceMax) ? 1 : 0;
  const discActive  = (discountRange[0] > 0 || discountRange[1] < 100) ? 1 : 0;
  const totalActive = priceActive + badgeFilter.size + discActive;

  function toggleBadge(b) {
    setBadgeFilter(p => { const n = new Set(p); n.has(b) ? n.delete(b) : n.add(b); return n; });
  }
  function clearAll() {
    setPriceRange([priceMin, priceMax]);
    setBadgeFilter(new Set());
    applyDiscountRange([0, 100]);
  }

  const SORT_OPTIONS = getSortOptions(tr);
  const currentSortLabel = SORT_OPTIONS.find(o => o.value === sort)?.label ?? tr.sort;

  // Build page title from URL params
  const pageTitle = urlMin
    ? `${tr.offersFrom} ${urlMin}%+`
    : urlMax
      ? `${tr.offersUpTo} ${urlMax}%`
      : tr.specialOffers;

  useEffect(() => { window.scrollTo({ top: 0, behavior: "smooth" }); }, []);

  return (
    <main id="main-content" tabIndex={-1}>
      <div className="max-w-screen-2xl mx-auto px-4 sm:px-6 xl:px-10 pt-8 pb-14">

        {/* Breadcrumb */}
        <nav className="text-xs text-gray-400 mb-4 flex items-center gap-1.5" aria-label="Breadcrumb">
          <Link to={lp("/")} className="hover:text-brand transition-colors">{tr.home}</Link>
          <span>/</span>
          <span className="text-gray-700">{tr.specialOffers}</span>
        </nav>

        {/* Offer hero */}
        <OffersHero offer={offer} products={raw} tr={tr} />

        {/* Title + count */}
        <div className="mb-6">
          <h2 className="font-serif text-2xl md:text-3xl font-semibold text-gray-900 leading-tight">
            {pageTitle}
          </h2>
          {!loading && (
            <p className="mt-1 text-sm text-gray-400">
              {meta?.total ?? raw.length} {tr.products}
            </p>
          )}
        </div>

        {/* Toolbar */}
        <div className="flex flex-wrap items-center gap-2 py-3 border-t border-b border-gray-200 mb-6">
          <div className="flex items-center gap-2 flex-wrap flex-1">
            <SlidersHorizontal size={15} className="text-gray-500 shrink-0" aria-hidden="true" />

            {/* Discount range filter */}
            <FilterDropdown label={tr.discount} activeCount={discActive}>
              <p className="text-[11px] font-semibold text-gray-500 uppercase tracking-wide mb-1">{tr.discountRange}</p>
              <DiscountFilter value={discountRange} onChange={applyDiscountRange} />
              {discActive > 0 && (
                <button onClick={() => applyDiscountRange([0, 100])} className="mt-2 text-xs text-brand hover:underline">{tr.reset}</button>
              )}
            </FilterDropdown>

            {/* Price filter */}
            {priceMax > priceMin && (
              <FilterDropdown label={tr.price} activeCount={priceActive}>
                <p className="text-[11px] font-semibold text-gray-500 uppercase tracking-wide mb-1">{tr.priceRange}</p>
                <PriceFilter min={priceMin} max={priceMax} value={priceRange} onChange={setPriceRange} currency="SAR" />
                {priceActive > 0 && (
                  <button onClick={() => setPriceRange([priceMin, priceMax])} className="mt-2 text-xs text-brand hover:underline">{tr.reset}</button>
                )}
              </FilterDropdown>
            )}

            {/* Badge filter */}
            {badgeOpts.length > 0 && (
              <FilterDropdown label={tr.label} activeCount={badgeFilter.size}>
                {badgeOpts.map(b => (
                  <CheckRow key={b} label={b} checked={badgeFilter.has(b)} onChange={() => toggleBadge(b)}
                    count={raw.filter(p => p.badge === b).length} />
                ))}
              </FilterDropdown>
            )}

            {totalActive > 0 && (
              <button onClick={clearAll} className="inline-flex items-center gap-1 text-xs text-gray-500 hover:text-gray-900 transition-colors ml-1">
                <X size={12} /> {tr.clearAll}
              </button>
            )}
          </div>

          <div className="flex items-center gap-3 shrink-0 ml-auto">
            <span className="hidden sm:block text-xs text-gray-500">
              {products.length} {products.length === 1 ? tr.item : tr.items}
            </span>

            {/* Sort */}
            <div className="relative" ref={sortRef}>
              <button
                type="button"
                onClick={() => setSortOpen(v => !v)}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-gray-700 hover:text-gray-900 transition-colors"
              >
                <span className="hidden sm:inline text-gray-400">{tr.sort}:</span> {currentSortLabel}
                <ChevronDown size={12} className={`transition-transform duration-150 ${sortOpen ? "rotate-180" : ""}`} />
              </button>
              {sortOpen && (
                <ul role="listbox" className="absolute end-0 top-full mt-1 z-30 bg-white border border-gray-200 shadow-xl rounded-xl min-w-[190px] py-1 text-xs">
                  {SORT_OPTIONS.map(opt => (
                    <li key={opt.value} role="option" aria-selected={sort === opt.value}
                      onClick={() => { setSort(opt.value); setSortOpen(false); }}
                      className={`flex items-center gap-2 px-4 py-2.5 cursor-pointer transition-colors
                        ${sort === opt.value ? "text-brand font-semibold" : "text-gray-700 hover:bg-gray-50"}`}>
                      <span className={`w-3 h-3 rounded-full border-2 flex items-center justify-center shrink-0 ${sort === opt.value ? "border-brand" : "border-gray-300"}`}>
                        {sort === opt.value && <span className="w-1.5 h-1.5 rounded-full bg-brand block" />}
                      </span>
                      {opt.label}
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {/* Grid density */}
            <div className="hidden sm:flex items-center gap-0.5 border border-gray-200 rounded-lg p-0.5">
              <button type="button" aria-label="4-column grid" onClick={() => setCompact(false)}
                className={`p-1.5 rounded-md transition-colors ${!compact ? "bg-gray-900 text-white" : "text-gray-400 hover:text-gray-600"}`}>
                <LayoutGrid size={15} aria-hidden="true" />
              </button>
              <button type="button" aria-label="5-column grid" onClick={() => setCompact(true)}
                className={`p-1.5 rounded-md transition-colors ${compact ? "bg-gray-900 text-white" : "text-gray-400 hover:text-gray-600"}`}>
                <LayoutList size={15} aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>

        {/* Active filter chips */}
        {totalActive > 0 && (
          <div className="flex flex-wrap gap-2 mb-5">
            {discActive > 0 && (
              <span className="inline-flex items-center gap-1 text-xs bg-gray-100 text-gray-700 rounded-full px-2.5 py-1">
                {discountRange[0]}%–{discountRange[1]}% off
                <button onClick={() => applyDiscountRange([0, 100])} className="hover:text-gray-900 ml-0.5"><X size={11} /></button>
              </span>
            )}
            {priceActive > 0 && (
              <span className="inline-flex items-center gap-1 text-xs bg-gray-100 text-gray-700 rounded-full px-2.5 py-1">
                {priceRange[0]}–{priceRange[1]} SAR
                <button onClick={() => setPriceRange([priceMin, priceMax])} className="hover:text-gray-900 ml-0.5"><X size={11} /></button>
              </span>
            )}
            {[...badgeFilter].map(b => (
              <span key={b} className="inline-flex items-center gap-1 text-xs bg-gray-100 text-gray-700 rounded-full px-2.5 py-1">
                {b}<button onClick={() => toggleBadge(b)} className="hover:text-gray-900 ml-0.5"><X size={11} /></button>
              </span>
            ))}
          </div>
        )}

        {/* Product grid */}
        {loading ? (
          <div className={`grid gap-4 md:gap-5 ${compact ? "grid-cols-2 sm:grid-cols-3 lg:grid-cols-5" : "grid-cols-2 sm:grid-cols-3 lg:grid-cols-4"}`}>
            {Array.from({ length: 8 }).map((_, i) => <SkeletonCard key={i} />)}
          </div>
        ) : products.length > 0 ? (
          <div className={`grid gap-4 md:gap-5 ${compact ? "grid-cols-2 sm:grid-cols-3 lg:grid-cols-5" : "grid-cols-2 sm:grid-cols-3 lg:grid-cols-4"}`}>
            {products.map((p, i) => (
              <div key={p.id} className="animate-card-in" style={{ animationDelay: `${Math.min(i, 16) * 35}ms` }}>
                <ProductCard {...p} />
              </div>
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center text-center py-32">
            <PackageOpen size={48} aria-hidden="true" className="text-gray-300" />
            <p className="mt-4 text-gray-400 text-sm">{tr.noOffers}</p>
            {totalActive > 0 && (
              <button type="button" onClick={clearAll} className="mt-5 text-sm font-semibold text-brand hover:text-brand-dark transition-colors">
                {tr.clearFilters}
              </button>
            )}
          </div>
        )}
      </div>
    </main>
  );
}

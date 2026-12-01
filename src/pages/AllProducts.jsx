import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  Check, ChevronDown, LayoutGrid, LayoutList,
  PackageOpen, SlidersHorizontal, X,
} from "lucide-react";
import ProductCard from "../components/ui/ProductCard";
import { apiFetch, buildQuery } from "../services/api";
import { adaptProduct } from "../services/products";
import { useLangPath } from "../hooks/useLangPath";

/* ══════════════════════════════════════════════════════════════════════════
   Constants
══════════════════════════════════════════════════════════════════════════ */
const SORT_OPTIONS = [
  { value: "featured",   label: "Featured"          },
  { value: "newest",     label: "Newest"            },
  { value: "top-seller", label: "Best Sellers"      },
  { value: "price-asc",  label: "Price: Low → High" },
  { value: "price-desc", label: "Price: High → Low" },
];

function applyClientSort(arr, sort) {
  const a = [...arr];
  if (sort === "price-asc")  return a.sort((x, y) => x.price - y.price);
  if (sort === "price-desc") return a.sort((x, y) => y.price - x.price);
  return a;
}

function sortToApiParams(sort) {
  if (sort === "newest")     return { new: 1 };
  if (sort === "top-seller") return { top_seller: 1 };
  return {};
}

/* ══════════════════════════════════════════════════════════════════════════
   Skeleton
══════════════════════════════════════════════════════════════════════════ */
function SkeletonCard({ list = false }) {
  if (list) {
    return (
      <div className="flex gap-4 rounded-xl border border-gray-100 bg-white animate-pulse p-3">
        <div className="w-28 h-28 shrink-0 bg-gray-100 rounded-lg" />
        <div className="flex-1 flex flex-col justify-center gap-2">
          <div className="h-2.5 w-1/4 bg-gray-100 rounded" />
          <div className="h-4 w-2/3 bg-gray-100 rounded" />
          <div className="h-3 w-full bg-gray-100 rounded" />
          <div className="h-3 w-4/5 bg-gray-100 rounded" />
          <div className="h-8 w-32 bg-gray-100 rounded mt-1" />
        </div>
      </div>
    );
  }
  return (
    <div className="rounded-xl overflow-hidden border border-gray-100 bg-white animate-pulse">
      <div className="aspect-square bg-gray-100" />
      <div className="p-3 space-y-2">
        <div className="h-2.5 w-1/3 bg-gray-100 rounded" />
        <div className="h-3 w-3/4 bg-gray-100 rounded" />
        <div className="h-8 w-full bg-gray-100 rounded mt-2" />
      </div>
    </div>
  );
}

/* ═════════════════════��════════════════════════════════════════════════════
   List Row (horizontal card for list view)
══════════════════════════════════════════════════════════════════════════ */
function ProductListRow({ product }) {
  const lp = useLangPath();
  return (
    <Link
      to={lp(`/products/${product.slug || product.id}`)}
      className="group flex gap-4 rounded-xl border border-gray-100 bg-white hover:shadow-md transition-shadow duration-200 p-3 sm:p-4"
    >
      {/* Image */}
      <div className="relative w-28 h-28 sm:w-36 sm:h-36 shrink-0 rounded-lg overflow-hidden bg-gray-50">
        {product.image ? (
          <img
            src={product.image}
            alt={product.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-gray-200">
            <PackageOpen size={32} />
          </div>
        )}
        {product.badge && (
          <span className="absolute top-2 left-2 text-[10px] font-semibold uppercase tracking-wide bg-gray-900 text-white px-2 py-0.5 rounded-full">
            {product.badge}
          </span>
        )}
      </div>

      {/* Info */}
      <div className="flex flex-1 flex-col justify-between gap-1 min-w-0">
        <div>
          {product.brand && (
            <p className="text-[11px] font-medium text-gray-400 uppercase tracking-wide mb-0.5">{product.brand}</p>
          )}
          <h3 className="text-sm sm:text-base font-semibold text-gray-900 leading-snug line-clamp-2 group-hover:text-brand transition-colors">
            {product.name}
          </h3>
          {product.description && (
            <p className="mt-1 text-xs text-gray-500 line-clamp-2 hidden sm:block">{product.description}</p>
          )}
        </div>
        <div className="flex items-center justify-between flex-wrap gap-2 mt-1">
          <div className="flex items-baseline gap-2">
            <span className="text-base font-bold text-gray-900">{product.price} SAR</span>
            {product.originalPrice && product.originalPrice > product.price && (
              <span className="text-xs text-gray-400 line-through">{product.originalPrice} SAR</span>
            )}
          </div>
        </div>
      </div>
    </Link>
  );
}

/* ══════════════════════════════════════════════════════════════════════════
   Filter helpers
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
        onClick={() => setOpen((v) => !v)}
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
        <div className="absolute left-0 top-full mt-1.5 z-30 bg-white border border-gray-200 rounded-xl shadow-xl min-w-[200px] p-3">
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

function PriceFilter({ min, max, value, onChange }) {
  const [lo, setLo] = useState(value[0]);
  const [hi, setHi] = useState(value[1]);
  useEffect(() => { setLo(value[0]); setHi(value[1]); }, [value]);
  function commit(newLo, newHi) { setLo(newLo); setHi(newHi); onChange([newLo, newHi]); }
  return (
    <div className="flex flex-col gap-3 pt-1">
      <div className="flex items-center justify-between text-xs text-gray-500">
        <span>{lo} SAR</span><span>{hi} SAR</span>
      </div>
      <input type="range" min={min} max={max} step={1} value={lo}
        onChange={(e) => commit(Math.min(Number(e.target.value), hi - 1), hi)}
        className="w-full accent-gray-900 h-1 cursor-pointer" />
      <input type="range" min={min} max={max} step={1} value={hi}
        onChange={(e) => commit(lo, Math.max(Number(e.target.value), lo + 1))}
        className="w-full accent-gray-900 h-1 cursor-pointer" />
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════════════════
   Main Page
══════════════════════════════════════════════════════════════════════════ */
export default function AllProducts() {
  const [searchParams] = useSearchParams();
  const maxDiscount = searchParams.get("max_discount") ?? null;
  const minDiscount = searchParams.get("min_discount") ?? null;
  const searchQuery = searchParams.get("search")       ?? "";

  const [sort,       setSort]       = useState("featured");
  const [listView,   setListView]   = useState(false);
  const [sortOpen,   setSortOpen]   = useState(false);
  const sortRef = useRef(null);
  useOutsideClick(sortRef, () => setSortOpen(false));

  const [avail,      setAvail]      = useState([]);
  const [priceRange, setPriceRange] = useState([0, 1000]);
  const [badgeFilter,setBadgeFilter]= useState(new Set());

  /* ── fetch ── */
  const [rawProducts, setRawProducts] = useState([]);
  const [meta,        setMeta]        = useState(null);
  const [loading,     setLoading]     = useState(true);
  const [error,       setError]       = useState(null);

  const paramsKey = JSON.stringify({ maxDiscount, minDiscount, searchQuery, sort });

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    setRawProducts([]);

    const apiParams = {
      per_page: 20,
      ...sortToApiParams(sort),
      ...(maxDiscount  ? { max_discount: maxDiscount } : {}),
      ...(minDiscount  ? { min_discount: minDiscount } : {}),
      ...(searchQuery  ? { search: searchQuery }       : {}),
    };

    apiFetch(`/catalog/products${buildQuery({ ...apiParams, page: 1 })}`)
      .then((res) => {
        if (cancelled) return;
        const payload    = res.data;
        const firstItems = payload?.items ?? [];
        const metaData   = payload?.meta  ?? null;
        setMeta(metaData);
        setRawProducts(firstItems.map(adaptProduct));
      })
      .catch((err) => { if (!cancelled) setError(err); })
      .finally(() => { if (!cancelled) setLoading(false); });

    return () => { cancelled = true; };
  }, [paramsKey]); // eslint-disable-line react-hooks/exhaustive-deps

  /* ── derive filter ranges ── */
  const priceMin  = useMemo(() => rawProducts.length ? Math.floor(Math.min(...rawProducts.map((p) => p.price))) : 0,    [rawProducts]);
  const priceMax  = useMemo(() => rawProducts.length ? Math.ceil(Math.max(...rawProducts.map((p) => p.price)))  : 1000, [rawProducts]);
  const badgeOpts = useMemo(() => [...new Set(rawProducts.map((p) => p.badge).filter(Boolean))].sort(), [rawProducts]);

  useEffect(() => {
    setPriceRange([priceMin, priceMax]);
    setBadgeFilter(new Set());
    setAvail([]);
  }, [priceMin, priceMax]);

  /* ── apply client-side filters ── */
  const products = useMemo(() => {
    let list = rawProducts;
    if (avail.includes("on-sale")) list = list.filter((p) => p.originalPrice && p.originalPrice > p.price);
    list = list.filter((p) => p.price >= priceRange[0] && p.price <= priceRange[1]);
    if (badgeFilter.size > 0) list = list.filter((p) => p.badge && badgeFilter.has(p.badge));
    return applyClientSort(list, sort);
  }, [rawProducts, avail, priceRange, badgeFilter, sort]);

  const priceActive = priceRange[0] > priceMin || priceRange[1] < priceMax ? 1 : 0;
  const totalActive = avail.length + priceActive + badgeFilter.size;

  function toggleAvail(val) { setAvail((p) => p.includes(val) ? p.filter((v) => v !== val) : [...p, val]); }
  function toggleBadge(b) { setBadgeFilter((p) => { const n = new Set(p); n.has(b) ? n.delete(b) : n.add(b); return n; }); }
  function clearAll() { setAvail([]); setPriceRange([priceMin, priceMax]); setBadgeFilter(new Set()); }

  /* ── page title ── */
  const pageTitle = searchQuery
    ? `Search: "${searchQuery}"`
    : maxDiscount
      ? `Offers — Up to ${maxDiscount}% Off`
      : minDiscount
        ? `Offers — ${minDiscount}% Off & More`
        : "All Products";

  const currentSortLabel = SORT_OPTIONS.find((o) => o.value === sort)?.label ?? "Sort";

  return (
    <main id="main-content" tabIndex={-1}>
      <div className="max-w-screen-2xl mx-auto px-4 sm:px-6 xl:px-10 pt-8 pb-14">

        {/* Breadcrumb */}
        <nav className="text-xs text-gray-400 mb-4 flex items-center gap-1.5" aria-label="Breadcrumb">
          <Link to={lp("/")} className="hover:text-brand transition-colors">Home</Link>
          <span>/</span>
          <span className="text-gray-700">{pageTitle}</span>
        </nav>

        {/* Title */}
        <div className="mb-6">
          <h1 className="font-serif text-3xl md:text-4xl font-semibold text-gray-900 leading-tight">
            {pageTitle}
          </h1>
          {!loading && (
            <p className="mt-1 text-sm text-gray-400">
              {meta?.total ?? rawProducts.length} products
            </p>
          )}
        </div>

        {/* Toolbar */}
        <div className="flex flex-wrap items-center gap-2 py-3 border-t border-b border-gray-200 mb-6">
          <div className="flex items-center gap-2 flex-wrap flex-1">
            <SlidersHorizontal size={15} className="text-gray-500 shrink-0" aria-hidden="true" />

            <FilterDropdown label="Availability" activeCount={avail.length}>
              <CheckRow label="On Sale" checked={avail.includes("on-sale")} onChange={() => toggleAvail("on-sale")} />
            </FilterDropdown>

            {priceMax > priceMin && (
              <FilterDropdown label="Price" activeCount={priceActive}>
                <p className="text-[11px] font-semibold text-gray-500 uppercase tracking-wide mb-1">Price Range</p>
                <PriceFilter min={priceMin} max={priceMax} value={priceRange} onChange={setPriceRange} />
                {priceActive > 0 && (
                  <button onClick={() => setPriceRange([priceMin, priceMax])} className="mt-2 text-xs text-brand hover:underline">Reset</button>
                )}
              </FilterDropdown>
            )}

            {badgeOpts.length > 0 && (
              <FilterDropdown label="Label" activeCount={badgeFilter.size}>
                {badgeOpts.map((b) => (
                  <CheckRow key={b} label={b} checked={badgeFilter.has(b)} onChange={() => toggleBadge(b)}
                    count={rawProducts.filter((p) => p.badge === b).length} />
                ))}
              </FilterDropdown>
            )}

            {totalActive > 0 && (
              <button onClick={clearAll} className="inline-flex items-center gap-1 text-xs text-gray-500 hover:text-gray-900 transition-colors ml-1">
                <X size={12} /> Clear all
              </button>
            )}
          </div>

          <div className="flex items-center gap-3 shrink-0 ml-auto">
            <span className="hidden sm:block text-xs text-gray-500">
              {products.length} {products.length === 1 ? "item" : "items"}
            </span>

            {/* Sort */}
            <div className="relative" ref={sortRef}>
              <button
                type="button"
                onClick={() => setSortOpen((v) => !v)}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-gray-700 hover:text-gray-900 transition-colors"
              >
                <span className="hidden sm:inline text-gray-400">Sort:</span> {currentSortLabel}
                <ChevronDown size={12} className={`transition-transform duration-150 ${sortOpen ? "rotate-180" : ""}`} />
              </button>
              {sortOpen && (
                <ul role="listbox" className="absolute right-0 top-full mt-1 z-30 bg-white border border-gray-200 shadow-xl rounded-xl min-w-[190px] py-1 text-xs">
                  {SORT_OPTIONS.map((opt) => (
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

            {/* Grid / List toggle */}
            <div className="hidden sm:flex items-center gap-0.5 border border-gray-200 rounded-lg p-0.5">
              <button type="button" aria-label="Grid view" onClick={() => setListView(false)}
                className={`p-1.5 rounded-md transition-colors ${!listView ? "bg-gray-900 text-white" : "text-gray-400 hover:text-gray-600"}`}>
                <LayoutGrid size={15} aria-hidden="true" />
              </button>
              <button type="button" aria-label="List view" onClick={() => setListView(true)}
                className={`p-1.5 rounded-md transition-colors ${listView ? "bg-gray-900 text-white" : "text-gray-400 hover:text-gray-600"}`}>
                <LayoutList size={15} aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>

        {/* Active filter chips */}
        {totalActive > 0 && (
          <div className="flex flex-wrap gap-2 mb-5">
            {avail.map((v) => (
              <span key={v} className="inline-flex items-center gap-1 text-xs bg-gray-100 text-gray-700 rounded-full px-2.5 py-1">
                {v === "on-sale" ? "On Sale" : v}
                <button onClick={() => toggleAvail(v)} className="hover:text-gray-900 ml-0.5"><X size={11} /></button>
              </span>
            ))}
            {priceActive > 0 && (
              <span className="inline-flex items-center gap-1 text-xs bg-gray-100 text-gray-700 rounded-full px-2.5 py-1">
                {priceRange[0]}–{priceRange[1]} SAR
                <button onClick={() => setPriceRange([priceMin, priceMax])} className="hover:text-gray-900 ml-0.5"><X size={11} /></button>
              </span>
            )}
            {[...badgeFilter].map((b) => (
              <span key={b} className="inline-flex items-center gap-1 text-xs bg-gray-100 text-gray-700 rounded-full px-2.5 py-1">
                {b}<button onClick={() => toggleBadge(b)} className="hover:text-gray-900 ml-0.5"><X size={11} /></button>
              </span>
            ))}
          </div>
        )}

        {/* Error */}
        {error && !loading && (
          <div className="text-center py-16 text-sm text-red-500">
            Failed to load products. Please try again.
          </div>
        )}

        {/* Product grid / list */}
        {loading ? (
          listView ? (
            <div className="flex flex-col gap-3">
              {Array.from({ length: 6 }).map((_, i) => <SkeletonCard key={i} list />)}
            </div>
          ) : (
            <div className="grid gap-4 md:gap-5 grid-cols-2 sm:grid-cols-3 lg:grid-cols-4">
              {Array.from({ length: 8 }).map((_, i) => <SkeletonCard key={i} />)}
            </div>
          )
        ) : products.length > 0 ? (
          listView ? (
            <div className="flex flex-col gap-3">
              {products.map((p, i) => (
                <div key={p.id} className="animate-card-in" style={{ animationDelay: `${Math.min(i, 16) * 35}ms` }}>
                  <ProductListRow product={p} />
                </div>
              ))}
            </div>
          ) : (
            <div className="grid gap-4 md:gap-5 grid-cols-2 sm:grid-cols-3 lg:grid-cols-4">
              {products.map((p, i) => (
                <div key={p.id} className="animate-card-in" style={{ animationDelay: `${Math.min(i, 16) * 35}ms` }}>
                  <ProductCard {...p} />
                </div>
              ))}
            </div>
          )
        ) : (
          <div className="flex flex-col items-center justify-center text-center py-32">
            <PackageOpen size={48} aria-hidden="true" className="text-gray-300" />
            <p className="mt-4 text-gray-400 text-sm">No products found.</p>
            {totalActive > 0 && (
              <button type="button" onClick={clearAll} className="mt-5 text-sm font-semibold text-brand hover:text-brand-dark transition-colors">
                Clear filters →
              </button>
            )}
          </div>
        )}
      </div>
    </main>
  );
}

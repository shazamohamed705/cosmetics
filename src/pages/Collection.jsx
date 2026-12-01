import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import {
  Check, ChevronDown, LayoutGrid, LayoutList,
  PackageOpen, SlidersHorizontal, X,
} from "lucide-react";
import ProductCard from "../components/ui/ProductCard";
import { apiFetch, buildQuery } from "../services/api";
import { adaptProduct } from "../services/products";
import { useLang } from "../context/LanguageContext";
import { useLangPath } from "../hooks/useLangPath";
import { useBrand, useBrands } from "../hooks/useBrands";
import { cacheGet, cacheSet, cacheDel } from "../services/cache";

/* ══════════════════════════════════════════════════════════════════════════
   i18n strings
══════════════════════════════════════════════════════════════════════════ */
const T = {
  ar: {
    home:          "الرئيسية",
    search:        "بحث",
    products:      "منتجاً",
    product:       "منتج",
    item:          "منتج",
    items:         "منتجات",
    offersBase:    "عروض",
    offAndMore:    "خصم % وأكثر",
    upTo:          "خصم حتى %",
    specialOffers: "عروض خاصة",
    allProducts:   "جميع المنتجات",
    availability:  "التوفر",
    onSale:        "تخفيض",
    price:         "السعر",
    priceRange:    "نطاق السعر",
    reset:         "إعادة ضبط",
    label:         "التصنيف",
    brand:         "الماركة",
    clearAll:      "مسح الكل",
    sort:          "ترتيب",
    defaultSort:   "الافتراضي",
    featured:      "مميز",
    newest:        "الأحدث",
    bestSellers:   "الأكثر مبيعاً",
    priceLowHigh:  "السعر: من الأقل",
    priceHighLow:  "السعر: من الأعلى",
    noProducts:    "لا توجد منتجات في هذا القسم.",
    clearFilters:  "مسح الفلاتر ←",
    grid4:         "شبكة 4 أعمدة",
    grid5:         "شبكة 5 أعمدة",
    sar:           "ر.س",
  },
  en: {
    home:          "Home",
    search:        "Search",
    products:      "products",
    product:       "product",
    item:          "item",
    items:         "items",
    offersBase:    "Offers",
    offAndMore:    "% Off & More",
    upTo:          "Up to % Off",
    specialOffers: "Special Offers",
    allProducts:   "All Products",
    availability:  "Availability",
    onSale:        "On Sale",
    price:         "Price",
    priceRange:    "Price Range",
    reset:         "Reset",
    label:         "Label",
    brand:         "Brand",
    clearAll:      "Clear all",
    sort:          "Sort",
    defaultSort:   "Default",
    featured:      "Featured",
    newest:        "Newest",
    bestSellers:   "Best Sellers",
    priceLowHigh:  "Price: Low → High",
    priceHighLow:  "Price: High → Low",
    noProducts:    "No products found in this category.",
    clearFilters:  "Clear filters →",
    grid4:         "4-column grid",
    grid5:         "5-column grid",
    sar:           "SAR",
  },
};

/* ══════════════════════════════════════════════════════════════════════════
   Constants
══════════════════════════════════════════════════════════════════════════ */
function getSortOptions(t) {
  return [
    { value: "default",    label: t.defaultSort },
    { value: "featured",   label: t.featured    },
    { value: "newest",     label: t.newest      },
    { value: "top-seller", label: t.bestSellers },
    { value: "price-asc",  label: t.priceLowHigh },
    { value: "price-desc", label: t.priceHighLow },
  ];
}

function applyClientSort(arr, sort) {
  const a = [...arr];
  switch (sort) {
    case "price-asc":  return a.sort((x, y) => x.price - y.price);
    case "price-desc": return a.sort((x, y) => y.price - x.price);
    default:           return a; // API already sorted
  }
}

/** Map UI sort value to API params */
function sortToApiParams(sort) {
  switch (sort) {
    case "newest":     return { new: 1 };
    case "top-seller": return { top_seller: 1 };
    case "featured":   return { featured: 1 };
    default:           return {};
  }
}

/**
 * Virtual slugs that don't map to real API categories.
 * Fetch all products with the matching API flag param.
 */
const VIRTUAL_SLUGS = {
  "best-sellers": "top-seller",
  "new-arrivals": "newest",
  "all":          "default",
  "all-products": "default",
};

function isVirtualSlug(slug) {
  return slug ? slug in VIRTUAL_SLUGS : false;
}

/* ══════════════════════════════════════════════════════════════════════════
   Hooks
══════════════════════════════════════════════════════════════════════════ */

/**
 * Resolve a category slug to its full object (id, name, children…)
 * Cached per language so navigation between categories is instant.
 */
function useCategoryBySlug(slug) {
  const { lang } = useLang();
  const [category, setCategory] = useState(null);
  const [loading,  setLoading]  = useState(Boolean(slug && !isVirtualSlug(slug)));

  useEffect(() => {
    if (!slug || isVirtualSlug(slug)) {
      setCategory(null);
      setLoading(false);
      return;
    }

    // Always clear the previous category immediately so old name doesn't flash
    setCategory(null);

    const treeKey = `cat_tree_${lang}`;

    // Remove any tree cached under the other language to prevent stale names
    const otherLang = lang === "ar" ? "en" : "ar";
    cacheDel(`cat_tree_${otherLang}`);

    function findInTree(nodes) {
      for (const n of nodes) {
        if (n.slug === slug) return n;
        if (n.children?.length) {
          const found = findInTree(n.children);
          if (found) return found;
        }
      }
      return null;
    }

    const cached = cacheGet(treeKey);
    if (cached) {
      setCategory(findInTree(cached));
      setLoading(false);
      return;
    }

    // No cache for this lang — fetch fresh with correct Accept-Language header
    setLoading(true);
    apiFetch("/catalog/categories?tree=true")
      .then((json) => {
        const all = Array.isArray(json.data) ? json.data : [];
        cacheSet(treeKey, all);
        setCategory(findInTree(all));
      })
      .catch(() => setCategory(null))
      .finally(() => setLoading(false));
  }, [slug, lang]); // eslint-disable-line react-hooks/exhaustive-deps

  return { category, loading };
}

/**
 * Fetch ALL products for a category across all pages.
 * Accepts { id, slug } — uses category_id when available, falls back to category_slug.
 */
function useCollectionProducts(category, sortParams = {}) {
  const { lang } = useLang();
  const [products, setProducts] = useState([]);
  const [meta,     setMeta]     = useState(null);
  const [loading,  setLoading]  = useState(true);
  const [error,    setError]    = useState(null);

  const paramsKey = JSON.stringify({ category, sortParams });
  const cacheKey  = `collection_${lang}_${paramsKey}`;

  const isDiscountMode  = category?._discountMode === true;
  const isVirtual       = category?._virtual === true;
  const hasBrandFilter  = Boolean(sortParams?.brand_id);
  const hasAppFilter    = Boolean(sortParams?.application_id);

  useEffect(() => {
    // Skip if no category, not in discount/virtual mode, and no brand or app filter
    if (!isDiscountMode && !isVirtual && !hasBrandFilter && !hasAppFilter && !category?.id && !category?.slug) {
      setLoading(false);
      setProducts([]);
      return;
    }

    // Check cache first
    const hit = cacheGet(cacheKey);
    if (hit) {
      setProducts(hit.products);
      setMeta(hit.meta);
      setLoading(false);
      setError(null);
      return;
    }

    let cancelled = false;
    setLoading(true);
    setError(null);
    setProducts([]);

    async function fetchAllPages() {
      // ── Application mode: use dedicated /applications/:id endpoint ──
      const appId = sortParams?.application_id;
      if (appId) {
        const json = await apiFetch(`/applications/${appId}`);
        const data = json?.data ?? {};
        const items = (data.products?.items ?? []).map(adaptProduct);
        if (!cancelled) {
          setMeta(data.products?.meta ?? null);
          setProducts(items);
        }
        return;
      }

      const baseParams = {
        // No category filter for virtual or discount mode
        ...(!isDiscountMode && !isVirtual && category?.id   ? { category_id: category.id }     : {}),
        ...(!isDiscountMode && !isVirtual && category?.slug ? { category_slug: category.slug } : {}),
        // Send sortParams (top_seller=1, new=1, featured=1) to API for all modes
        ...sortParams,
        per_page: 20,
      };

      const first = await apiFetch(`/catalog/products${buildQuery({ ...baseParams, page: 1 })}`);
      const payload    = first.data;
      const firstItems = Array.isArray(payload) ? payload : (payload?.items ?? []);
      const metaData   = Array.isArray(payload) ? null    : (payload?.meta  ?? null);
      const lastPage   = (isDiscountMode || isVirtual) ? (metaData?.last_page ?? 1) : (metaData?.last_page ?? 1);

      if (cancelled) return;
      setMeta(metaData);
      setProducts(firstItems.map(adaptProduct));

      if (lastPage > 1) {
        const pageNums  = Array.from({ length: lastPage - 1 }, (_, i) => i + 2);
        const remaining = await Promise.all(
          pageNums.map((p) =>
            apiFetch(`/catalog/products${buildQuery({ ...baseParams, page: p })}`)
              .then((r) => {
                const pl = r.data;
                return Array.isArray(pl) ? pl : (pl?.items ?? []);
              })
              .catch(() => [])
          )
        );
        if (cancelled) return;
        const allItems = [firstItems, ...remaining].flat().map(adaptProduct);
        setProducts(allItems);
        cacheSet(cacheKey, { products: allItems, meta: metaData });
      } else {
        const firstAdapted = firstItems.map(adaptProduct);
        cacheSet(cacheKey, { products: firstAdapted, meta: metaData });
      }
    }

    fetchAllPages()
      .catch((err) => { if (!cancelled) setError(err); })
      .finally(() => { if (!cancelled) setLoading(false); });

    return () => { cancelled = true; };
  }, [paramsKey, lang]); // eslint-disable-line react-hooks/exhaustive-deps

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

function PriceFilter({ min, max, value, onChange, sar = "SAR" }) {
  const [lo, setLo] = useState(value[0]);
  const [hi, setHi] = useState(value[1]);
  useEffect(() => { setLo(value[0]); setHi(value[1]); }, [value]);
  function commit(newLo, newHi) { setLo(newLo); setHi(newHi); onChange([newLo, newHi]); }
  return (
    <div className="flex flex-col gap-3 pt-1">
      <div className="flex items-center justify-between text-xs text-gray-500">
        <span>{lo} {sar}</span><span>{hi} {sar}</span>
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

/* ── Skeleton ── */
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
   Main Collection page
══════════════════════════════════════════════════════════════════════════ */
export default function Collection() {
  const { lang }     = useLang();
  const lp           = useLangPath();
  const t            = T[lang] ?? T.en;
  const SORT_OPTIONS = getSortOptions(t);

  const { slug, sub, brandId: brandIdParam } = useParams();
  const [searchParams] = useSearchParams();
  const searchQuery  = searchParams.get("search")          ?? "";
  const minDiscount  = searchParams.get("min_discount")    ?? null;
  const maxDiscount  = searchParams.get("max_discount")    ?? null;
  const brandId      = brandIdParam ?? searchParams.get("brand_id") ?? null;
  const applicationId = searchParams.get("application_id") ?? null;
  const activeSlug   = sub || slug;

  const isPartnerPage  = Boolean(brandIdParam);
  const { brand: partner, loading: partnerLoading } = useBrand(isPartnerPage ? brandIdParam : null);

  const isDiscountMode = !activeSlug && (minDiscount || maxDiscount);
  // Treat bare /collections (no slug, no discount filters) as "all products"
  const isAllProducts  = !activeSlug && !minDiscount && !maxDiscount && !brandId && !applicationId;
  const isVirtual      = isVirtualSlug(activeSlug) || isAllProducts;

  // For virtual slugs, pre-select the matching sort; normal categories show all by default
  const defaultSort = isVirtual ? (VIRTUAL_SLUGS[activeSlug] ?? "default") : "default";

  const [sort,        setSort]        = useState(defaultSort);
  const [compact,     setCompact]     = useState(false);
  const [sortOpen,    setSortOpen]    = useState(false);
  const sortRef = useRef(null);
  useOutsideClick(sortRef, () => setSortOpen(false));
  const [avail,       setAvail]       = useState([]);
  const [priceRange,  setPriceRange]  = useState([0, 1000]);
  const [badgeFilter, setBadgeFilter] = useState(new Set());
  const [brandFilter, setBrandFilter] = useState(new Set());

  // ── Partner page: category filter ───────────────────────────────────────
  // Categories come directly from the partner API response
  const partnerCategories = useMemo(
    () => (isPartnerPage && Array.isArray(partner?.categories) ? partner.categories : []),
    [isPartnerPage, partner]
  );
  // Which category ids the user selected on the partner page
  const [partnerCatFilter, setPartnerCatFilter] = useState(new Set());

  // Reset partner category filter when partner changes
  useEffect(() => {
    if (isPartnerPage) setPartnerCatFilter(new Set());
  }, [brandIdParam, isPartnerPage]);

  function togglePartnerCat(id) {
    setPartnerCatFilter(prev => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  }

  // Fetch products for partner page from /catalog/products?brand_id=X[&category_id=Y]
  const [partnerProds,    setPartnerProds]    = useState([]);
  const [partnerMeta,     setPartnerMeta]     = useState(null);
  const [partnerProdsLoading, setPartnerProdsLoading] = useState(false);

  // Use the numeric id from the resolved partner object (not the slug from the URL)
  const partnerNumericId = partner?.id ?? null;

  const partnerFetchKey = JSON.stringify({
    partnerNumericId,
    catIds: [...partnerCatFilter].sort(),
    sort,
    lang: undefined, // lang handled by apiFetch header
  });

  useEffect(() => {
    if (!isPartnerPage || !partnerNumericId) return;

    let cancelled = false;
    setPartnerProdsLoading(true);
    setPartnerProds([]);

    async function fetchPartnerProducts() {
      // Use products already embedded in the partner object from /company/partners/:id
      const embedded = Array.isArray(partner?.products) ? partner.products : [];
      if (embedded.length > 0) {
        if (!cancelled) {
          setPartnerProds(embedded.map(adaptProduct));
          setPartnerMeta(null);
        }
        return;
      }

      // Fallback: fetch from /catalog/products?brand_id=<numeric_id>
      const catIds = [...partnerCatFilter];
      const requests = catIds.length > 0
        ? catIds.map(catId =>
            apiFetch(`/catalog/products${buildQuery({
              brand_id: partnerNumericId,
              category_id: catId,
              ...sortToApiParams(sort),
              per_page: 50,
            })}`)
          )
        : [apiFetch(`/catalog/products${buildQuery({
            brand_id: partnerNumericId,
            ...sortToApiParams(sort),
            per_page: 50,
          })}`)];

      const results = await Promise.all(requests.map(r => r.catch(() => null)));
      if (cancelled) return;

      const merged = new Map();
      let lastMeta = null;
      for (const json of results) {
        if (!json) continue;
        const payload = json.data;
        const items   = Array.isArray(payload) ? payload : (payload?.items ?? []);
        lastMeta      = Array.isArray(payload) ? null    : (payload?.meta  ?? null);
        items.map(adaptProduct).forEach(p => merged.set(p.id, p));
      }
      setPartnerProds([...merged.values()]);
      setPartnerMeta(lastMeta);
    }

    fetchPartnerProducts()
      .catch(() => {})
      .finally(() => { if (!cancelled) setPartnerProdsLoading(false); });

    return () => { cancelled = true; };
  }, [partnerFetchKey, isPartnerPage]); // eslint-disable-line react-hooks/exhaustive-deps

  // Fetch partners for brand filter (non-partner pages)
  const { brands: allBrands } = useBrands({ activeOnly: true });

  const { category, loading: catLoading } = useCategoryBySlug(activeSlug);

  // Filter brands to only those that belong to the current category.
  // Each partner in /company/partners has a `categories` array we can use directly —
  // no extra API requests needed; just match by id or slug, or by parent_id match.
  const availableBrands = useMemo(() => {
    if (isPartnerPage) return [];
    if (!allBrands.length) return [];

    const catId     = category?.id        ?? null;
    const catSlug   = category?.slug      ?? null;
    const parentId  = category?.parent_id ?? null;

    // No specific category (virtual / all-products) → show all active brands
    if (!catId && !catSlug) return allBrands;

    return allBrands.filter((b) => {
      const cats = Array.isArray(b.categories) ? b.categories : [];
      return cats.some((c) =>
        // exact match on current category
        (catId   && c.id   === catId)   ||
        (catSlug && c.slug === catSlug) ||
        // current category is a child → also match brands that cover the parent
        (parentId && c.id === parentId)
      );
    });
  }, [allBrands, category?.id, category?.slug, category?.parent_id, isPartnerPage]);

  // When brands are selected, fetch each partner by numeric id to get their products
  const [brandProducts, setBrandProducts] = useState([]);
  const [brandLoading,  setBrandLoading]  = useState(false);

  useEffect(() => {
    if (isPartnerPage || brandFilter.size === 0) {
      setBrandProducts([]);
      return;
    }

    const selectedBrands = availableBrands.filter(b => brandFilter.has(b.name));
    if (!selectedBrands.length) {
      setBrandProducts([]);
      return;
    }

    let cancelled = false;
    setBrandLoading(true);
    setBrandProducts([]);

    Promise.all(
      selectedBrands.map(b =>
        apiFetch(`/company/partners/${b.id}`)
          .then(json => {
            const data = json?.data ?? {};
            return Array.isArray(data.products) ? data.products.map(adaptProduct) : [];
          })
          .catch(() => [])
      )
    ).then(results => {
      if (cancelled) return;
      const merged = new Map();
      results.flat().forEach(p => merged.set(p.id, p));
      setBrandProducts([...merged.values()]);
    }).finally(() => {
      if (!cancelled) setBrandLoading(false);
    });

    return () => { cancelled = true; };
  }, [brandFilter, availableBrands, isPartnerPage]); // eslint-disable-line react-hooks/exhaustive-deps

  const extraApiParams = {
    ...sortToApiParams(sort),
    ...(searchQuery    ? { search: searchQuery }          : {}),
    ...(minDiscount    ? { min_discount: minDiscount }    : {}),
    ...(maxDiscount    ? { max_discount: maxDiscount }    : {}),
    ...(brandId && !isPartnerPage ? { brand_id: brandId } : {}),
    ...(applicationId  ? { application_id: applicationId } : {}),
  };

  const categoryParam = isPartnerPage
    ? null
    : isDiscountMode
      ? { _discountMode: true }
      : applicationId
        ? { _virtual: true }
        : isVirtual
          ? { _virtual: true }
          : (category ?? (activeSlug ? { slug: activeSlug } : null));

  const { products: fetchedRaw, meta: fetchedMeta, loading: prodsLoading } = useCollectionProducts(
    categoryParam,
    extraApiParams
  );

  const raw     = isPartnerPage ? partnerProds   : fetchedRaw;
  const meta    = isPartnerPage ? partnerMeta    : fetchedMeta;
  const loading = isPartnerPage
    ? (partnerLoading || partnerProdsLoading)
    : (isDiscountMode || isVirtual) ? prodsLoading : (catLoading || prodsLoading);

  /* ── derive filter options ── */
  const priceMin  = useMemo(() => raw.length ? Math.floor(Math.min(...raw.map(p => p.price))) : 0, [raw]);
  const priceMax  = useMemo(() => raw.length ? Math.ceil(Math.max(...raw.map(p => p.price)))  : 1000, [raw]);
  const badgeOpts = useMemo(() => [...new Set(raw.map(p => p.badge).filter(Boolean))].sort(), [raw]);

  // Reset filters only when the collection identity changes
  const collectionKey = isPartnerPage ? `partner:${brandIdParam}` : (activeSlug || "__all__");
  const prevCollectionKeyRef = useRef(collectionKey);
  const priceInitRef = useRef(false);
  useEffect(() => {
    if (prevCollectionKeyRef.current === collectionKey) return;
    prevCollectionKeyRef.current = collectionKey;
    setAvail([]);
    setBadgeFilter(new Set());
    setBrandFilter(new Set());
    setSort(isVirtual ? (VIRTUAL_SLUGS[activeSlug] ?? "default") : "default");
    priceInitRef.current = false;
  }, [collectionKey, activeSlug, isVirtual]);

  // Sync price range bounds once per slug — when real bounds first arrive from the API.
  useEffect(() => {
    if (priceMin === 0 && priceMax === 1000) return; // still at defaults, skip
    if (priceInitRef.current) return;               // already initialised for this slug
    priceInitRef.current = true;
    setPriceRange([priceMin, priceMax]);
  }, [priceMin, priceMax]);

  /* ── apply filters ── */
  const products = useMemo(() => {
    // If brands selected → use brand products pool instead of category pool
    let list = brandFilter.size > 0 ? brandProducts : raw;
    // Only filter by discount in discount mode
    if (isDiscountMode) list = list.filter(p => p.originalPrice && p.originalPrice > p.price);
    list = list.filter(p => p.price >= priceRange[0] && p.price <= priceRange[1]);
    if (badgeFilter.size > 0)       list = list.filter(p => p.badge && badgeFilter.has(p.badge));
    return applyClientSort(list, sort);
  }, [raw, brandProducts, brandFilter, avail, priceRange, badgeFilter, sort, isDiscountMode]);

  const isLoadingAny = loading || brandLoading;
  const priceActive  = (priceRange[0] > priceMin || priceRange[1] < priceMax) ? 1 : 0;
  const totalActive  = avail.length + priceActive + badgeFilter.size + brandFilter.size;

  function toggleAvail(val) { setAvail(p => p.includes(val) ? p.filter(v => v !== val) : [...p, val]); }
  function toggleBadge(b) {
    setBadgeFilter(p => { const n = new Set(p); n.has(b) ? n.delete(b) : n.add(b); return n; });
  }
  function toggleBrand(name) {
    setBrandFilter(p => { const n = new Set(p); n.has(name) ? n.delete(name) : n.add(name); return n; });
  }
  function clearAll() { setAvail([]); setPriceRange([priceMin, priceMax]); setBadgeFilter(new Set()); setBrandFilter(new Set()); }

  useEffect(() => { window.scrollTo({ top: 0, behavior: "smooth" }); }, [activeSlug, brandIdParam]);

  const virtualTitles = {
    en: { "best-sellers": "Best Sellers", "new-arrivals": "New Arrivals", "all": "All Products", "all-products": "All Products" },
    ar: { "best-sellers": "الأكثر مبيعاً", "new-arrivals": "وصل حديثاً", "all": "جميع المنتجات", "all-products": "جميع المنتجات" },
  };

  const pageTitle = searchQuery
    ? `${t.search}: "${searchQuery}"`
    : isPartnerPage
      ? (partner?.name ?? t.allProducts)
      : applicationId
        ? (searchParams.get("application_name") ?? (lang === "ar" ? "نوع البشرة" : "Skin Type"))
        : isDiscountMode
          ? minDiscount
            ? `${t.offersBase} — ${minDiscount}${t.offAndMore}`
            : maxDiscount
              ? `${t.offersBase} — ${t.upTo.replace("%", maxDiscount)}`
              : t.specialOffers
          : isVirtual
            ? (virtualTitles[lang]?.[activeSlug] ?? activeSlug?.replace(/-/g, " "))
            : category?.name ?? (slug ? slug.replace(/-/g, " ") : t.allProducts);
  const currentSortLabel = SORT_OPTIONS.find(o => o.value === sort)?.label ?? t.sort;

  return (
    <main id="main-content" tabIndex={-1}>
      <div className="max-w-screen-2xl mx-auto px-4 sm:px-6 xl:px-10 pt-8 pb-14">

        {/* Breadcrumb */}
        <nav className="text-xs text-gray-400 mb-4 flex items-center gap-1.5" aria-label="Breadcrumb">
          <Link to={lp("/")} className="hover:text-brand transition-colors">{t.home}</Link>
          <span>/</span>
          {sub && slug && (
            <>
              <Link to={lp(`/collections/${slug}`)} className="hover:text-brand transition-colors capitalize">
                {slug.replace(/-/g, " ")}
              </Link>
              <span>/</span>
            </>
          )}
          <span className="text-gray-700 capitalize">{pageTitle}</span>
        </nav>

        {/* Title */}
        <div className="mb-6">
          <h1 className="font-serif text-3xl md:text-4xl font-semibold text-gray-900 leading-tight capitalize">
            {pageTitle}
          </h1>
          {!loading && (
            <p className="mt-1 text-sm text-gray-400">
              {meta?.total ?? raw.length} {t.products}
            </p>
          )}
        </div>



        {/* Toolbar */}
        <div className="flex flex-wrap items-center gap-2 py-3 border-t border-b border-gray-200 mb-6">
          <div className="flex items-center gap-2 flex-wrap flex-1">
            <SlidersHorizontal size={15} className="text-gray-500 shrink-0" aria-hidden="true" />

            <FilterDropdown label={t.availability} activeCount={avail.length}>
              <CheckRow label={t.onSale} checked={avail.includes("on-sale")} onChange={() => toggleAvail("on-sale")} />
            </FilterDropdown>

            {priceMax > priceMin && (
              <FilterDropdown label={t.price} activeCount={priceActive}>
                <p className="text-[11px] font-semibold text-gray-500 uppercase tracking-wide mb-1">{t.priceRange}</p>
                <PriceFilter min={priceMin} max={priceMax} value={priceRange} onChange={setPriceRange} sar={t.sar} />
                {priceActive > 0 && (
                  <button onClick={() => setPriceRange([priceMin, priceMax])} className="mt-2 text-xs text-brand hover:underline">{t.reset}</button>
                )}
              </FilterDropdown>
            )}

            {badgeOpts.length > 0 && (
              <FilterDropdown label={t.label} activeCount={badgeFilter.size}>
                {badgeOpts.map(b => (
                  <CheckRow key={b} label={b} checked={badgeFilter.has(b)} onChange={() => toggleBadge(b)}
                    count={raw.filter(p => p.badge === b).length} />
                ))}
              </FilterDropdown>
            )}

            {availableBrands.length > 0 && (
              <FilterDropdown label={t.brand} activeCount={brandFilter.size}>
                <div className="max-h-52 overflow-y-auto pr-1">
                  {availableBrands.map(b => (
                    <CheckRow
                      key={b.id}
                      label={b.name}
                      checked={brandFilter.has(b.name)}
                      onChange={() => toggleBrand(b.name)}
                    />
                  ))}
                </div>
              </FilterDropdown>
            )}

            {totalActive > 0 && (
              <button onClick={clearAll} className="inline-flex items-center gap-1 text-xs text-gray-500 hover:text-gray-900 transition-colors ml-1">
                <X size={12} /> {t.clearAll}
              </button>
            )}
          </div>

          <div className="flex items-center gap-3 shrink-0 ml-auto">
            <span className="hidden sm:block text-xs text-gray-500">
              {products.length} {products.length === 1 ? t.item : t.items}
            </span>

            {/* Sort */}
            <div className="relative" ref={sortRef}>
              <button
                type="button"
                onClick={() => setSortOpen(v => !v)}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-gray-700 hover:text-gray-900 transition-colors"
              >
                <span className="hidden sm:inline text-gray-400">{t.sort}:</span> {currentSortLabel}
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
              <button type="button" aria-label={t.grid4} onClick={() => setCompact(false)}
                className={`p-1.5 rounded-md transition-colors ${!compact ? "bg-gray-900 text-white" : "text-gray-400 hover:text-gray-600"}`}>
                <LayoutGrid size={15} aria-hidden="true" />
              </button>
              <button type="button" aria-label={t.grid5} onClick={() => setCompact(true)}
                className={`p-1.5 rounded-md transition-colors ${compact ? "bg-gray-900 text-white" : "text-gray-400 hover:text-gray-600"}`}>
                <LayoutList size={15} aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>

        {/* Active filter chips */}
        {totalActive > 0 && (
          <div className="flex flex-wrap gap-2 mb-5">
            {avail.map(v => (
              <span key={v} className="inline-flex items-center gap-1 text-xs bg-gray-100 text-gray-700 rounded-full px-2.5 py-1">
                {v === "on-sale" ? t.onSale : v}
                <button onClick={() => toggleAvail(v)} className="hover:text-gray-900 ml-0.5"><X size={11} /></button>
              </span>
            ))}
            {priceActive > 0 && (
              <span className="inline-flex items-center gap-1 text-xs bg-gray-100 text-gray-700 rounded-full px-2.5 py-1">
                {priceRange[0]}–{priceRange[1]} {t.sar}
                <button onClick={() => setPriceRange([priceMin, priceMax])} className="hover:text-gray-900 ml-0.5"><X size={11} /></button>
              </span>
            )}
            {[...badgeFilter].map(b => (
              <span key={b} className="inline-flex items-center gap-1 text-xs bg-gray-100 text-gray-700 rounded-full px-2.5 py-1">
                {b}<button onClick={() => toggleBadge(b)} className="hover:text-gray-900 ml-0.5"><X size={11} /></button>
              </span>
            ))}
            {[...brandFilter].map(b => (
              <span key={b} className="inline-flex items-center gap-1 text-xs bg-brand-50 text-brand-dark border border-brand-200 rounded-full px-2.5 py-1">
                {b}<button onClick={() => toggleBrand(b)} className="hover:text-brand ml-0.5"><X size={11} /></button>
              </span>
            ))}
          </div>
        )}

        {/* Product grid */}
        {isLoadingAny ? (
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
            <p className="mt-4 text-gray-400 text-sm">{t.noProducts}</p>
            {totalActive > 0 && (
              <button type="button" onClick={clearAll} className="mt-5 text-sm font-semibold text-brand hover:text-brand-dark transition-colors">
                {t.clearFilters}
              </button>
            )}
          </div>
        )}
      </div>
    </main>
  );
}

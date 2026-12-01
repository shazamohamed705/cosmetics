/**
 * products.js — All product-related API calls.
 *
 * Endpoint: GET /catalog/products
 *
 * Response shape:
 * {
 *   status: true,
 *   data: {
 *     items: [
 *       {
 *         id, slug, name, description,
 *         category: { id, slug, name, … },
 *         is_hot, is_popular, featured, top_seller, new,
 *         price: "9.99",          ← string
 *         currency, currency_code,
 *         stock, is_has_price,
 *         thumbnail: string | null
 *       }
 *     ],
 *     meta: { current_page, last_page, per_page, total }
 *   }
 * }
 *
 * adaptProduct() normalises each raw item into the shape ProductCard expects:
 *   { id, name, brand, price, originalPrice, image, handle, badge, rating, reviews }
 */

import { apiFetch, buildQuery } from "./api";

/* ─── URL helpers ────────────────────────────────────────────────────────── */

/** Slugify a product name for use in URLs. */
export function slugifyName(text) {
  return String(text ?? "")
    .toLowerCase()
    .trim()
    .replace(/[^\p{L}\p{N}\s-]/gu, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

/**
 * Build a product URL segment that keeps the name visible but includes the ID for lookup.
 * Example: "27-vitamin-c-brightening-serum"
 */
export function buildProductHandle(raw) {
  const id   = raw?.id != null ? String(raw.id) : "";
  const slug = raw?.slug || slugifyName(raw?.name || "");
  if (id && slug) return `${id}-${slug}`;
  return id || slug || "";
}

/** Extract the numeric product ID from a URL param like "27" or "27-vitamin-c-serum". */
export function extractProductId(handle) {
  const raw = String(handle ?? "").trim();
  if (!raw) return null;
  if (/^\d+$/.test(raw)) return raw;
  const m = raw.match(/^(\d+)-/);
  return m ? m[1] : null;
}

/* ─── Adapter ────────────────────────────────────────────────────────────── */

/**
 * Convert a raw API product into the shape consumed by <ProductCard />.
 *
 * @param {object} raw  — item from data.items
 * @returns {object}    — ProductCard-compatible object
 */
export function adaptProduct(raw) {
  // Derive a badge from API flags
  let badge = null;
  if (raw.new)        badge = "New";
  if (raw.is_hot)     badge = "Hot";
  if (raw.featured)   badge = "Featured";
  if (raw.top_seller) badge = "Top Seller";

  // Try to get default variant id from the raw object (present in list endpoint)
  const defaultVariant = raw.variants?.find((v) => v.is_default) ?? raw.variants?.[0];

  // Build images array from variant images → fallback to thumbnail array
  const variantImages = defaultVariant?.images?.map((img) => img.image).filter(Boolean) ?? [];
  const thumbnailRaw  = raw.thumbnail ?? null;
  const thumbnailArr  = Array.isArray(thumbnailRaw)
    ? thumbnailRaw.filter(Boolean)
    : thumbnailRaw ? [thumbnailRaw] : [];
  const images = variantImages.length > 0 ? variantImages : thumbnailArr;

  return {
    // identity
    id           : raw.id,
    handle       : buildProductHandle(raw),

    // variant — may be null for list endpoint (no variants returned)
    variant_id   : defaultVariant?.id ?? null,

    // display
    name         : raw.name,
    brand        : raw.category?.name ?? null,
    image        : images[0] ?? null,
    images       : images,
    badge,

    // pricing
    price        : parseFloat(raw.price_after_discount ?? raw.price) || 0,
    originalPrice: raw.price_before_discount
                     ? parseFloat(raw.price_before_discount) || null
                     : null,

    // extras
    rating       : raw.reviews_summary?.average_rating ?? 0,
    reviews      : raw.reviews_summary?.total_reviews  ?? 0,

    _raw         : raw,
  };
}

/* ─── Types (JSDoc) ──────────────────────────────────────────────────────
 * @typedef {Object} ProductListParams
 * @property {number}  [page]           - Page number (default 1)
 * @property {number}  [per_page]       - Items per page
 * @property {number}  [category_id]    - Filter by category id
 * @property {string}  [category_slug]  - Filter by category slug
 * @property {string}  [slug]           - Filter by product slug
 * @property {string}  [search]         - Search keyword
 * @property {1|0}     [featured]       - Featured products only
 * @property {1|0}     [is_hot]         - Hot products only
 * @property {1|0}     [top_seller]     - Top sellers only
 * @property {1|0}     [new]            - New arrivals only
 * @property {1|0}     [is_popular]     - Popular products only
 */

/* ─── Core fetch ─────────────────────────────────────────────────────────── */

/**
 * Fetch a paginated/filtered product list.
 * Returns raw items — use adaptProduct() to normalise.
 *
 * @param {ProductListParams} [params]
 * @returns {Promise<{ items: object[], meta: object }>}
 */
export async function getProducts(params = {}) {
  const query = buildQuery(params);
  const json  = await apiFetch(`/catalog/products${query}`);
  return json.data; // { items, meta }
}

/**
 * Same as getProducts but returns adapted ProductCard-compatible items.
 *
 * @param {ProductListParams} [params]
 * @returns {Promise<{ items: object[], meta: object }>}
 */
export async function getAdaptedProducts(params = {}) {
  const { items, meta } = await getProducts(params);
  return { items: items.map(adaptProduct), meta };
}

/* ─── Single product ─────────────────────────────────────────────────────── */

/**
 * Fetch a single product by slug.
 *
 * Strategy:
 *  1. Query the list endpoint with slug filter to get the product ID.
 *  2. Use that ID to call /products{id} which returns the full detail
 *     (variants, options, images …).
 *
 * @param {string} slug
 * @returns {Promise<object|null>}
 */
export async function getProductBySlug(handle) {
  try {
    if (!handle) return null;

    const rawHandle = String(handle).trim();

    // 1. Prefer ID lookup (supports "27" and "27-product-name" formats).
    const productId = extractProductId(rawHandle);
    if (productId) {
      try {
        const json = await apiFetch(`/catalog/products/${productId}`);
        if (json?.data) return json.data;
      } catch {
        // fall through to slug-based resolution
      }
    }

    // 2. Slug-based lookup for legacy/slug-only URLs.
    try {
      const listJson = await apiFetch(`/catalog/products?search=${encodeURIComponent(rawHandle)}&per_page=20`);
      const items = listJson?.data?.items ?? [];

      // Find exact slug match
      let match = items.find((p) => p.slug === rawHandle);

      // If API ignored slug filter or returned fuzzy results, try looser match
      if (!match) {
        match = items.find((p) => String(p.slug ?? "").toLowerCase() === rawHandle.toLowerCase());
      }

      if (match?.id != null) {
        const json = await apiFetch(`/catalog/products/${match.id}`);
        return json?.data ?? null;
      }

      // Last fallback: if list returned something, try first item
      if (items[0]?.id != null) {
        const json = await apiFetch(`/catalog/products/${items[0].id}`);
        return json?.data ?? null;
      }
    } catch {
      // ignore and return null
    }

    return null;
  } catch {
    return null;
  }
}

export async function getFeaturedProducts(page = 1) {
  return getAdaptedProducts({ featured: 1, page });
}

export async function getNewArrivals(page = 1) {
  return getAdaptedProducts({ new: 1, page });
}

export async function getTopSellers(page = 1) {
  return getAdaptedProducts({ top_seller: 1, page });
}

export async function getHotProducts(page = 1) {
  return getAdaptedProducts({ is_hot: 1, page });
}

export async function getPopularProducts(page = 1) {
  return getAdaptedProducts({ is_popular: 1, page });
}

export async function getProductsByCategory(categorySlug, extra = {}) {
  return getAdaptedProducts({ category_slug: categorySlug, ...extra });
}

export async function getProductsByCategoryId(categoryId, extra = {}) {
  return getAdaptedProducts({ category_id: categoryId, ...extra });
}

export async function searchProducts(keyword, extra = {}) {
  return getAdaptedProducts({ search: keyword, ...extra });
}

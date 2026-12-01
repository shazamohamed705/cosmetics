const fs = require('fs');
let content = fs.readFileSync('src/services/products.js', 'utf8');

// 1. Add helper functions before the "Core fetch" section if not already present
if (!content.includes('export function extractProductId')) {
  const helpers = `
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

/** Build a product URL segment that keeps the name visible but includes the ID for lookup. Example: "27-vitamin-c-brightening-serum" */
export function buildProductHandle(raw) {
  const id = raw?.id != null ? String(raw.id) : "";
  const slug = raw?.slug || slugifyName(raw?.name || "");
  if (id && slug) return \`\${id}-\${slug}\`;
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

`;
  content = content.replace('/* ─── Core fetch', helpers + '/* ─── Core fetch');
}

// 2. Update adaptProduct handle line
content = content.replace(
  'handle: raw.slug || String(raw.id ?? ""),',
  'handle: buildProductHandle(raw),'
);
// try with spaces variant
content = content.replace(
  /handle\s*:\s*raw\.slug\s*\|\|\s*String\(raw\.id\s*\?\?\s*""\),/g,
  'handle: buildProductHandle(raw),'
);

// 3. Replace getProductBySlug body - find from "export async function getProductBySlug" to the next "export async function getFeaturedProducts"
const newFn = `export async function getProductBySlug(handle) {
  try {
    if (!handle) return null;

    const rawHandle = String(handle).trim();

    // 1. Prefer ID lookup (supports "27" and "27-product-name" formats).
    const productId = extractProductId(rawHandle);
    if (productId) {
      try {
        const json = await apiFetch(\`/products\${productId}\`);
        if (json?.data) return json.data;
      } catch {
        // fall through to slug-based resolution
      }
    }

    // 2. Slug-based lookup for legacy/slug-only URLs.
    try {
      const listJson = await apiFetch("/catalog/products", { search: rawHandle, per_page: 20 });
      const items = listJson?.data?.items ?? [];

      // Find exact slug match
      let match = items.find((p) => p.slug === rawHandle);

      // If API ignored slug filter or returned fuzzy results, try looser match
      if (!match) {
        match = items.find((p) => String(p.slug ?? "").toLowerCase() === rawHandle.toLowerCase());
      }

      if (match?.id != null) {
        const json = await apiFetch(\`/products\${match.id}\`);
        return json?.data ?? null;
      }

      // Last fallback: if list returned something, try first item
      if (items[0]?.id != null) {
        const json = await apiFetch(\`/products\${items[0].id}\`);
        return json?.data ?? null;
      }
    } catch {
      // ignore and return null
    }

    return null;
  } catch {
    return null;
  }
}`;

const startMarker = 'export async function getProductBySlug(handle)';
const endMarker = 'export async function getFeaturedProducts';
const startIdx = content.indexOf(startMarker);
const endIdx = content.indexOf(endMarker, startIdx);
if (startIdx !== -1 && endIdx !== -1) {
  content = content.slice(0, startIdx) + newFn + '\n\n' + content.slice(endIdx);
  console.log('Replaced getProductBySlug');
} else {
  console.log('Could not find markers', startIdx, endIdx);
}

// Clean up duplicate "Core fetch" headers if any
content = content.replace(/(\/\* ─── Core fetch[^\n]*\n)\s*\1/g, '$1');

fs.writeFileSync('src/services/products.js', content);
console.log('Done');

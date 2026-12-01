/**
 * categories.js — All category-related API calls.
 *
 * Endpoint: GET /catalog/categories
 *
 * The API returns a FLAT list inside data.items with parent_id references:
 * {
 *   status: true,
 *   data: {
 *     items: [
 *       { id, slug, name, image, parent_id, is_active, products_count, … },
 *       …
 *     ],
 *     meta: { … }
 *   }
 * }
 *
 * We build the nested tree ourselves using _buildTree().
 * Result shape (what all helpers return):
 *   [
 *     { id:1, slug:"kids", parent_id:null, children: [
 *         { id:10, slug:"clothing", parent_id:1, children: [
 *             { id:16, slug:"tops", parent_id:10, children:[] },
 *             …
 *         ]},
 *         …
 *     ]},
 *     …
 *   ]
 */

import { apiFetch } from "./api";

/* ─── Tree builder ───────────────────────────────────────────────────────── */

/**
 * Convert a flat array of category objects (with parent_id) into a nested tree.
 * Nodes with parent_id === null become root-level entries.
 *
 * @param {object[]} flat
 * @returns {object[]}  root categories, each with a `.children` array
 */
function _buildTree(flat) {
  // Clone each item and add an empty children array
  const map = {};
  flat.forEach((c) => {
    map[c.id] = { ...c, children: [] };
  });

  const roots = [];
  flat.forEach((c) => {
    if (c.parent_id === null || c.parent_id === undefined) {
      roots.push(map[c.id]);
    } else if (map[c.parent_id]) {
      map[c.parent_id].children.push(map[c.id]);
    }
    // If parent_id references a missing node we simply drop that item
  });

  return roots;
}

/* ─── Raw fetch ──────────────────────────────────────────────────────────── */

/**
 * Fetch the full category tree (all levels).
 *
 * @returns {Promise<object[]>}  root categories with nested .children
 *
 * @example
 * const tree = await getCategories();
 * // [{ id:1, slug:"kids", children:[{ id:10, slug:"clothing", children:[…] }] }, …]
 */
export async function getCategories() {
  const json = await apiFetch("/catalog/categories");

  // Handle both response shapes gracefully:
  //   shape A — data is an array directly (old nested endpoint)
  //   shape B — data.items is a flat array  (current endpoint)
  const flat = Array.isArray(json.data)
    ? json.data                   // already a nested/flat root array
    : json.data?.items ?? [];     // flat list inside data.items

  return _buildTree(flat);
}

/* ─── Filtered helpers ───────────────────────────────────────────────────── */

/**
 * Fetch only active root categories.
 *
 * @returns {Promise<object[]>}
 */
export async function getActiveCategories() {
  const tree = await getCategories();
  return tree.filter((c) => c.is_active);
}

/**
 * Find a root category by slug (top-level only).
 *
 * @param {string} slug
 * @returns {Promise<object|null>}
 */
export async function getCategoryBySlug(slug) {
  const tree = await getCategories();
  return tree.find((c) => c.slug === slug) ?? null;
}

/**
 * Get the direct children of a root category by its slug.
 *
 * @param {string} parentSlug  e.g. "kids"
 * @returns {Promise<object[]>}
 */
export async function getCategoryChildren(parentSlug) {
  const parent = await getCategoryBySlug(parentSlug);
  return parent?.children ?? [];
}

/**
 * Recursively search all levels for a category by slug.
 *
 * @param {string} slug  e.g. "tops"
 * @returns {Promise<object|null>}
 */
export async function findCategoryBySlug(slug) {
  const tree = await getCategories();
  return _searchTree(tree, slug);
}

function _searchTree(nodes, slug) {
  for (const node of nodes) {
    if (node.slug === slug) return node;
    if (node.children?.length) {
      const found = _searchTree(node.children, slug);
      if (found) return found;
    }
  }
  return null;
}

/**
 * Extract level-2 categories (direct children of root categories) from a flat list.
 * The API returns data.items as a flat array with parent_id references.
 * We pick items whose parent is itself a root (parent_id === null).
 *
 * @param {object[]} flat  - full flat list from the API
 * @returns {object[]}     - level-2 items, each augmented with rootImage
 */
function extractLevel2(flat) {
  const isDefaultImg = (url) => !url || url.includes("default.png");

  // Build a quick lookup: id → item
  const byId = {};
  flat.forEach((c) => { byId[c.id] = c; });

  return flat
    .filter((c) => {
      // Keep only items whose direct parent is a root (parent_id of a root = null)
      if (!c.parent_id) return false;
      const parent = byId[c.parent_id];
      return parent && parent.parent_id === null;
    })
    .map((c) => {
      const parent = byId[c.parent_id];
      return {
        id:        c.id,
        label:     c.name,
        slug:      c.slug,
        image:     isDefaultImg(c.image) ? null : c.image,
        rootImage: parent && !isDefaultImg(parent.image) ? parent.image : null,
        to:        `/collections/${c.slug}`,
      };
    });
}

export { extractLevel2 };

/**
 * useProduct.js — React hook for fetching a single product by slug.
 *
 * Usage:
 *   const { product, loading, error } = useProduct("michelin-pilot-sport-4-225-45-r17");
 */

import { useEffect, useRef, useState } from "react";
import { getProductBySlug } from "../services/products";

/**
 * @param {string} slug
 * @returns {{
 *   product : object | null,
 *   loading : boolean,
 *   error   : Error | null,
 * }}
 */
export function useProduct(slug) {
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState(null);

  const abortRef = useRef(null);

  useEffect(() => {
    if (!slug) {
      setLoading(false);
      return;
    }

    abortRef.current?.abort();
    abortRef.current = new AbortController();

    setLoading(true);
    setError(null);
    setProduct(null);

    getProductBySlug(slug)
      .then(setProduct)
      .catch((err) => {
        if (err.name !== "AbortError") setError(err);
      })
      .finally(() => setLoading(false));

    return () => abortRef.current?.abort();
  }, [slug]);

  return { product, loading, error };
}

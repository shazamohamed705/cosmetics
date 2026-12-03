import { createContext, useContext, useReducer, useEffect, useCallback } from "react";
import {
  apiFetchCart,
  apiAddCartItem,
  apiUpdateCartItem,
  apiRemoveCartItem,
  apiClearCart,
  saveGuestCartToken,
} from "../services/cart";

const CartContext = createContext(null);

/*
 * Normalise an item from the API response into the shape the UI expects.
 *
 * API item shape:
 * {
 *   id, quantity, unit_price, subtotal, currency,
 *   image, thumbnail,
 *   product: { id, name, image, thumbnail },
 *   variant: { id, title, price, image, thumbnail, selected_options[] }
 * }
 */
function normaliseItem(apiItem) {
  return {
    id      : apiItem.id,                              // cart-item id (used for PATCH/DELETE)
    name    : apiItem.product?.name ?? "",
    price   : parseFloat(apiItem.unit_price ?? 0),
    image   : apiItem.image || apiItem.product?.image || "",
    quantity: apiItem.quantity ?? 1,
    variantId: apiItem.variant?.id,
    variantTitle: apiItem.variant?.title ?? "",
  };
}

const initialState = {
  items   : [],
  subtotal: 0,
  total   : 0,
  discount: 0,
  currency: "",
  coupon  : null,
  loading : false,
  error   : null,
};

function cartReducer(state, action) {
  switch (action.type) {
    case "SET_LOADING":
      return { ...state, loading: action.payload };

    case "SET_ERROR":
      return { ...state, error: action.payload, loading: false };

    case "SET_CART": {
      const raw = action.payload ?? {};
      // GET /cart/items may return an array of items; mutations often return a cart object.
      const data = Array.isArray(raw) ? { items: raw } : (raw?.cart ?? raw?.data ?? raw);
      const items = (Array.isArray(data) ? data : (data.items ?? data.cart_items ?? [])).map(normaliseItem);
      const subtotal = parseFloat(data.subtotal ?? 0) || items.reduce((s, i) => s + i.price * i.quantity, 0);
      const total = parseFloat(data.total ?? 0) || subtotal - parseFloat(data.discount ?? 0);
      return {
        ...state,
        items,
        subtotal,
        total,
        discount: parseFloat(data.discount ?? 0),
        currency: data.currency ?? state.currency,
        coupon  : data.coupon ?? null,
        loading : false,
        error   : null,
      };
    }

    case "CLEAR_LOCAL":
      return { ...initialState };

    default:
      return state;
  }
}

export function CartProvider({ children }) {
  const [state, dispatch] = useReducer(cartReducer, initialState);

  /* ── Derived values ─────────────────────────────────────────────── */
  const itemCount = state.items.reduce((sum, i) => sum + i.quantity, 0);

  /* ── Fetch cart from API ────────────────────────────────────────── */
  const fetchCart = useCallback(async () => {
    dispatch({ type: "SET_LOADING", payload: true });
    try {
      const json = await apiFetchCart();
      const token = json?.data?.guest_cart_token ?? json?.guest_cart_token;
      if (token) saveGuestCartToken(token);

      const payload = json?.data ?? json;
      const hasItems = Array.isArray(payload) || Array.isArray(payload?.items) || Array.isArray(payload?.cart_items) || Array.isArray(payload?.cart?.items);
      const ok = json?.status === true || json?.status === "success" || json?.success === true || hasItems;
      if (ok && payload != null) {
        dispatch({ type: "SET_CART", payload });
      } else if (json?.status === false && !hasItems) {
        dispatch({ type: "SET_CART", payload: { items: [], subtotal: 0, total: 0, discount: 0, currency: "" } });
      } else {
        dispatch({ type: "SET_LOADING", payload: false });
      }
    } catch (err) {
      // Network/auth error: don't wipe existing cart UI.
      dispatch({ type: "SET_LOADING", payload: false });
    }
  }, []);

  // Hydrate cart on first mount
  useEffect(() => { fetchCart(); }, [fetchCart]);

  /* ── Mutations ──────────────────────────────────────────────────── */

  /**
   * Add a variant to the cart.
   * @param {{ variant_id?: number, product_id?: number, quantity?: number }} payload
   *   Pass variant_id when known (ProductDetails, SkinTypeBundles).
   *   Pass product_id as fallback when only the product id is available
   *   (ProductCard, HoverProductCard) — the service will auto-resolve the
   *   default variant from the product detail endpoint.
   */
  const addItem = useCallback(async ({ variant_id, product_id, quantity = 1 }) => {
    dispatch({ type: "SET_LOADING", payload: true });
    try {
      const json = await apiAddCartItem({ variant_id, product_id, quantity });
      if (json?.data) dispatch({ type: "SET_CART", payload: json.data });
      dispatch({ type: "SET_LOADING", payload: false });
      return { success: true };
    } catch (err) {
      // Parse the most useful message: prefer API-level message over generic HTTP error
      const msg = err.apiBody?.message || err.message || "Could not add item to cart";
      dispatch({ type: "SET_ERROR", payload: msg });
      return { success: false, error: msg };
    }
  }, []);

  /**
   * Update the quantity of a cart item.
   * @param {number|string} itemId  — the cart item's id (not variant id)
   * @param {number}        quantity
   */
  const updateQty = useCallback(async (itemId, quantity) => {
    // Optimistic update
    dispatch({
      type   : "SET_CART",
      payload: {
        ...state,
        items: state.items.map((i) =>
          i.id === itemId ? { ...i, quantity } : i
        ),
      },
    });
    try {
      const json = await apiUpdateCartItem(itemId, quantity);
      if (json?.data) dispatch({ type: "SET_CART", payload: json.data });
    } catch (err) {
      // Roll back by re-fetching
      fetchCart();
    }
  }, [state, fetchCart]);

  /**
   * Remove a single item from the cart.
   * @param {number|string} itemId
   */
  const removeItem = useCallback(async (itemId) => {
    // Optimistic remove
    dispatch({
      type   : "SET_CART",
      payload: {
        ...state,
        items: state.items.filter((i) => i.id !== itemId),
      },
    });
    try {
      const json = await apiRemoveCartItem(itemId);
      if (json?.data) dispatch({ type: "SET_CART", payload: json.data });
    } catch (err) {
      fetchCart();
    }
  }, [state, fetchCart]);

  /**
   * Clear the entire cart.
   */
  const clearCart = useCallback(async () => {
    dispatch({ type: "CLEAR_LOCAL" });
    try {
      await apiClearCart();
    } catch {
      // Best-effort; local state already cleared
    }
  }, []);

  return (
    <CartContext.Provider
      value={{
        items    : state.items,
        itemCount,
        subtotal : state.subtotal,
        total    : state.total,
        discount : state.discount,
        currency : state.currency,
        coupon   : state.coupon,
        loading  : state.loading,
        error    : state.error,
        addItem,
        removeItem,
        updateQty,
        clearCart,
        fetchCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside <CartProvider>");
  return ctx;
}

import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Heart, ShoppingCart, Trash2 } from "lucide-react";
import { fetchWishlist, toggleWishlist } from "../../services/wishlist";
import { buildProductHandle } from "../../services/products";
import { useCart } from "../../context/CartContext";
import { useLang } from "../../context/LanguageContext";
import { useLangPath } from "../../hooks/useLangPath";
import Toast from "../ui/Toast";

/**
 * Normalise a wishlist item from the API into a consistent shape.
 * The GET /wishlist endpoint returns product objects directly in data[].
 * Shape: { id, slug, name, thumbnail, price_after_discount, currency_code, ... }
 */
const T = {
  en: {
    empty: "Your wishlist is empty.",
    discover: "Browse Products",
    heading: "My Wishlist",
    addToCart: "Add to Cart",
    remove: "Remove from wishlist",
  },
  ar: {
    empty: "قائمة الأمنيات فارغة.",
    discover: "استعرض المنتجات",
    heading: "قائمة الأمنيات",
    addToCart: "أضف للسلة",
    remove: "إزالة من الأمنيات",
  },
};

function normaliseItem(raw) {
  // thumbnail can be a string OR an array of URLs
  const thumb = raw.thumbnail ?? raw.image ?? null;
  const image = Array.isArray(thumb) ? (thumb[0] ?? null) : thumb;

  return {
    id      : raw.id,
    name    : raw.name ?? "Product",
    handle  : raw.slug ?? raw.id,
    image,
    price   : parseFloat(raw.price_after_discount ?? raw.price ?? 0),
    currency: raw.currency_code ?? raw.currency ?? "USD",
  };
}

export default function WishlistTab() {
  const [items,      setItems]      = useState([]);
  const [loading,    setLoading]    = useState(true);
  const [removingId, setRemovingId] = useState(null);
  const [cartError,  setCartError]  = useState(null);
  const { addItem } = useCart();
  const { lang } = useLang();
  const lp = useLangPath();
  const tr = T[lang] ?? T.ar;

  useEffect(() => {
    fetchWishlist()
      .then((data) => {
        // API returns data as array directly
        const list = Array.isArray(data) ? data : [];
        setItems(list.map(normaliseItem));
      })
      .catch(() => setItems([]))
      .finally(() => setLoading(false));
  }, []);

  async function handleRemove(productId) {
    setRemovingId(productId);
    try {
      await toggleWishlist(productId);
      setItems((prev) => prev.filter((p) => p.id !== productId));
    } finally {
      setRemovingId(null);
    }
  }

  async function handleAddToCart(productId) {
    const result = await addItem({ product_id: productId, quantity: 1 });
    if (result?.success === false) setCartError(result.error);
  }

  /* ── Loading ─────────────────────────────────────────────────────────── */
  if (loading) {
    return (
      <div className="flex justify-center py-16">
        <div className="w-8 h-8 border-4 border-brand/30 border-t-brand rounded-full animate-spin" />
      </div>
    );
  }

  /* ── Empty ───────────────────────────────────────────────────────────── */
  if (items.length === 0) {
    return (
      <div className="text-center py-16 text-gray-400">
        <Heart className="w-12 h-12 mx-auto mb-3 opacity-20" />
        <p className="text-sm mb-4">{tr.empty}</p>
        <Link
          to={lp("/")}
          className="inline-block px-6 py-2.5 bg-brand text-white rounded-xl text-sm font-medium hover:bg-brand-dark transition"
        >
          {tr.discover}
        </Link>
      </div>
    );
  }

  /* ── Grid ────────────────────────────────────────────────────────────── */
  return (
    <div>
      <Toast message={cartError} type="error" onClose={() => setCartError(null)} />

      <h2 className="font-serif text-2xl font-semibold text-gray-900 mb-6">
        {tr.heading}
        <span className="ms-2 text-base font-normal text-gray-400">({items.length})</span>
      </h2>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
        {items.map((item) => (
          <div
            key={item.id}
            className="group relative rounded-2xl border border-gray-100 overflow-hidden bg-white hover:border-gray-200 hover:shadow-sm transition"
          >
            {/* Remove button */}
            <button
              onClick={() => handleRemove(item.id)}
              disabled={removingId === item.id}
              aria-label={tr.remove}
              className="absolute top-2.5 end-2.5 z-10 w-7 h-7 rounded-full bg-white/80 backdrop-blur flex items-center justify-center hover:bg-red-50 transition"
            >
              {removingId === item.id ? (
                <div className="w-3.5 h-3.5 border-2 border-red-300 border-t-red-500 rounded-full animate-spin" />
              ) : (
                <Trash2 size={13} className="text-red-400" />
              )}
            </button>

            {/* Image */}
            <Link
              to={lp(`/products/${buildProductHandle(item) || item.handle}`)}
              className="block aspect-square bg-gray-50 overflow-hidden"
            >
              {item.image ? (
                <img
                  src={item.image}
                  alt={item.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-gray-200 text-4xl font-serif select-none">
                  {item.name.charAt(0)}
                </div>
              )}
            </Link>

            {/* Info */}
            <div className="p-3">
              <Link
                to={lp(`/products/${buildProductHandle(item) || item.handle}`)}
                className="block text-sm font-medium text-gray-800 hover:text-brand transition line-clamp-2 leading-snug mb-1.5"
              >
                {item.name}
              </Link>

              <p className="text-sm font-semibold text-brand mb-2.5">
                <span dir="ltr" style={{ fontFamily: "'Inter', ui-sans-serif, system-ui, sans-serif" }}>
                  {item.price.toFixed(2)} {item.currency}
                </span>
              </p>

              <button
                onClick={() => handleAddToCart(item.id)}
                className="w-full flex items-center justify-center gap-1.5 py-1.5 border border-brand text-brand text-xs font-medium rounded-xl hover:bg-brand hover:text-white transition"
              >
                <ShoppingCart size={12} />
                {tr.addToCart}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

import { useState, useRef, useMemo } from "react";
import { ShoppingCart, Star, Check } from "lucide-react";
import { Link } from "react-router-dom";
import { useCart } from "../../context/CartContext";
import { useCurrency } from "../../context/CurrencyContext";
import { useFlyingCart } from "../../context/FlyingCartContext";
import { useLang } from "../../context/LanguageContext";
import { useLangPath } from "../../hooks/useLangPath";
import Toast from "./Toast";


const T = {
  en: { addToCart: "Add to Cart", added: "Added!" },
  ar: { addToCart: "أضف إلى السلة", added: "تمت الإضافة!" },
};

// Shared cache: stores image URLs only after the image itself is loaded
const imageCache = new Map();

function preloadImage(src) {
  if (!src) return Promise.resolve(null);

  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(src);
    img.onerror = () => resolve(null);
    img.src = src;

    // Cached browser image
    if (img.complete && img.naturalWidth > 0) {
      resolve(src);
    }
  });
}

/**
 * ProductCard — hover shows second image with smooth animation.
 * Images are preloaded intelligently before hover.
 */
export default function ProductCard({
  id, name, brand, price, originalPrice, image, images = [], handle, badge, rating = 0, reviews = 0,
  variant_id = null,
}) {
  const { addItem }     = useCart();
  const { formatPrice } = useCurrency();
  const { flyToCart }   = useFlyingCart();
  const { lang }        = useLang();
  const lp              = useLangPath();
  const tr              = T[lang] ?? T.ar;
  const btnRef          = useRef(null);
  const [adding,   setAdding]   = useState(false);
  const [errorMsg, setErrorMsg] = useState(null);

  const initialImages = useMemo(
    () => (images.length > 0 ? images : [image].filter(Boolean)),
    [images, image]
  );

  const [hoverImage, setHoverImage] = useState(null);

  // Preload second image only on first hover — no upfront loading
  const hoverTriggered = useRef(false);

  function handleMouseEnter() {
    if (hoverTriggered.current || !initialImages[1]) return;
    hoverTriggered.current = true;

    const secondImage = initialImages[1];

    if (imageCache.has(secondImage)) {
      setHoverImage(imageCache.get(secondImage));
      return;
    }

    preloadImage(secondImage).then((loaded) => {
      if (loaded) {
        imageCache.set(secondImage, loaded);
        setHoverImage(loaded);
      }
    });
  }

  async function handleAddToCart(e) {
    e.preventDefault();
    if (adding) return;
    setAdding(true);
    const result = await addItem({ variant_id: variant_id || undefined, product_id: id, quantity: 1 });
    if (result?.success === false) {
      setErrorMsg(result.error);
      setAdding(false);
      return;
    }
    flyToCart(btnRef.current);
    setTimeout(() => setAdding(false), 700);
  }

  const discount = originalPrice
    ? Math.round(((originalPrice - price) / originalPrice) * 100)
    : 0;

  const mainImage = initialImages[0] ?? null;

  return (
    <>
      <Toast message={errorMsg} type="error" onClose={() => setErrorMsg(null)} />
      <article
        onMouseEnter={handleMouseEnter}
        className="
          group relative flex flex-col bg-white border border-gray-100
          hover:border-brand/30 hover:shadow-2xl hover:-translate-y-2
          transition-all duration-500 ease-out
          rounded-sm overflow-hidden cursor-pointer
          hover:scale-[1.02]
        "
      >
        {/* ── Badge ─────────────────────────────────── */}
        {badge && (
          <span className="absolute top-2 left-2 z-10 bg-brand text-white text-[10px] font-bold px-2 py-0.5 tracking-wide uppercase">
            {badge}
          </span>
        )}
        {discount >= 10 && (
          <span
            className={`absolute z-10 bg-red-500 text-white text-[10px] font-bold px-2 py-0.5 tracking-wide ${badge ? "top-2 right-2" : "top-2 left-2"}`}
          >
            -{discount}%
          </span>
        )}

        {/* ── Image ─────────────────────────────────── */}
        <div className="relative overflow-hidden bg-[#f9f6f3] aspect-square">
          {/* Shimmer overlay on hover */}
          <div
            className="absolute inset-0 z-10 opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none"
            style={{ background: "linear-gradient(135deg, transparent 40%, rgba(255,255,255,0.08) 50%, transparent 60%)" }}
          />
          <Link
            to={lp(`/products/${handle}`)}
            className="block w-full h-full"
            tabIndex={-1}
            aria-hidden="true"
          >
            {/* Main image */}
            {mainImage && (
              <img
                src={mainImage}
                alt={name}
                loading="lazy"
                className={`
                  absolute inset-0 w-full h-full object-cover object-center
                  transition-all duration-700 ease-out
                  opacity-100 scale-100
                  ${hoverImage ? "group-hover:opacity-0 group-hover:scale-105" : ""}
                `}
              />
            )}

            {/* Second image (hover only) */}
            {hoverImage && (
              <img
                src={hoverImage}
                alt=""
                decoding="async"
                className="
                  absolute inset-0 w-full h-full object-cover object-center
                  transition-all duration-500 ease-out
                  opacity-0 scale-95 translate-x-4
                  group-hover:opacity-100 group-hover:scale-100 group-hover:translate-x-0
                "
              />
            )}

            {!mainImage && (
              <div className="w-full h-full flex items-center justify-center text-gray-300 text-sm">
                No image
              </div>
            )}
          </Link>
        </div>

        {/* ── Info ──────────────────────────────────── */}
        <div className="flex flex-col flex-1 p-3 pt-3 gap-1 transition-all duration-300 group-hover:bg-stone-50/50">

          {/* Brand */}
          {brand && (
            <p className="text-[10px] text-gray-400 uppercase tracking-widest font-medium">
              {brand}
            </p>
          )}

          {/* Name */}
          <Link
            to={lp(`/products/${handle}`)}
            className="text-[11px] md:text-xs font-semibold text-gray-800 uppercase tracking-wide leading-snug line-clamp-2 hover:text-brand transition-colors"
          >
            {name}
          </Link>

          {/* Stars */}
          <div className="flex items-center gap-1 mt-0.5" aria-label={`Rating: ${rating} out of 5`}>
            {Array.from({ length: 5 }).map((_, i) => (
              <Star
                key={i}
                size={11}
                aria-hidden="true"
                className={
                  i < Math.floor(rating)
                    ? "fill-amber-400 text-amber-400"
                    : "fill-gray-200 text-gray-200"
                }
              />
            ))}
            {reviews > 0 && (
              <span className="text-[10px] text-gray-400 ml-0.5">({reviews})</span>
            )}
          </div>

          {/* Price row */}
          <div className="flex items-center gap-2 mt-1">
            <span className="text-brand font-bold text-sm">
              Dhs.{price.toFixed(2)}
            </span>
            {originalPrice && originalPrice > price && (
              <span className="text-gray-400 text-xs line-through">
                Dhs.{originalPrice.toFixed(2)}
              </span>
            )}
          </div>

          {/* Add to cart button */}
          <button
            ref={btnRef}
            onClick={handleAddToCart}
            aria-label={`Add ${name} to cart`}
            className={`
              mt-auto w-full flex items-center justify-center gap-2
              bg-gray-900 hover:bg-brand active:bg-brand-dark
              text-white text-[11px] font-bold uppercase tracking-widest
              py-2.5 overflow-hidden relative
              transition-colors duration-200
              focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand
              ${adding ? "btn-squish-active bg-brand" : ""}
            `}
          >
            <span className={`flex items-center gap-2 transition-opacity duration-150 ${adding ? "opacity-0" : "opacity-100"}`}>
              <ShoppingCart size={13} aria-hidden="true" className={adding ? "icon-fly-active" : ""} />
              {tr.addToCart}
            </span>
            <span
              aria-hidden="true"
              className={`absolute inset-0 flex items-center justify-center gap-1.5 transition-opacity duration-150 ${adding ? "opacity-100" : "opacity-0"}`}
            >
              <Check size={13} className={adding ? "check-flash-active" : ""} />
              {tr.added}
            </span>
          </button>
        </div>
      </article>
    </>
  );
}

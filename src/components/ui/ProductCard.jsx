import { useState, useRef, useMemo } from "react";
import { ShoppingCart, Star } from "lucide-react";
import { Link } from "react-router-dom";
import { useCart } from "../../context/CartContext";
import { useCurrency } from "../../context/CurrencyContext";
import { useFlyingCart } from "../../context/FlyingCartContext";
import { useLang } from "../../context/LanguageContext";
import { useLangPath } from "../../hooks/useLangPath";
import Toast from "./Toast";

// Shared image preload cache
const imageCache = new Map();

function preloadImage(src) {
  if (!src) return Promise.resolve(null);
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(src);
    img.onerror = () => resolve(null);
    img.src = src;
    if (img.complete && img.naturalWidth > 0) resolve(src);
  });
}

export default function ProductCard({
  id, name, brand, price, originalPrice, image, images = [], handle, badge, rating = 0, reviews = 0,
  variant_id = null,
}) {
  const { addItem }     = useCart();
  const { formatPrice } = useCurrency();
  const { flyToCart }   = useFlyingCart();
  const { lang }        = useLang();
  const lp              = useLangPath();
  const btnRef          = useRef(null);
  const [adding,   setAdding]   = useState(false);
  const [errorMsg, setErrorMsg] = useState(null);

  const initialImages = useMemo(
    () => (images.length > 0 ? images : [image].filter(Boolean)),
    [images, image]
  );

  const [hoverImage, setHoverImage] = useState(null);
  const hoverTriggered = useRef(false);

  function handleMouseEnter() {
    if (hoverTriggered.current || !initialImages[1]) return;
    hoverTriggered.current = true;
    const secondImage = initialImages[1];
    if (imageCache.has(secondImage)) { setHoverImage(imageCache.get(secondImage)); return; }
    preloadImage(secondImage).then((loaded) => {
      if (loaded) { imageCache.set(secondImage, loaded); setHoverImage(loaded); }
    });
  }

  async function handleAddToCart(e) {
    e.preventDefault();
    e.stopPropagation();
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

  const discount = originalPrice ? Math.round(((originalPrice - price) / originalPrice) * 100) : 0;
  const mainImage = initialImages[0] ?? null;

  return (
    <>
      <Toast message={errorMsg} type="error" onClose={() => setErrorMsg(null)} />
      <article
        onMouseEnter={handleMouseEnter}
        className="group relative flex flex-col h-full bg-white border border-gray-100
          hover:border-brand/30 hover:-translate-y-1
          transition-all duration-300 ease-out rounded-sm overflow-hidden cursor-pointer"
      >
        {/* ── Badges ───────────────────────────────── */}
        {badge && (
          <span className="absolute top-2 start-2 z-10 bg-brand text-white text-[10px] font-bold px-2 py-0.5 tracking-wide uppercase">
            {badge}
          </span>
        )}
        {discount >= 10 && (
          <span className={`absolute z-10 bg-red-500 text-white text-[10px] font-bold px-2 py-0.5 tracking-wide ${badge ? "top-2 end-2" : "top-2 start-2"}`}>
            -{discount}%
          </span>
        )}

        {/* ── Image ────────────────────────────────── */}
        <Link to={lp(`/products/${handle}`)} className="relative block overflow-hidden bg-[#f9f6f3] aspect-square">
          {/* Main image */}
          {mainImage && (
            <img
              src={mainImage}
              alt={name}
              loading="lazy"
              className={`absolute inset-0 w-full h-full object-cover object-center
                transition-all duration-700 ease-out
                ${hoverImage ? "group-hover:opacity-0 group-hover:scale-105" : "group-hover:scale-105"}`}
            />
          )}
          {/* Hover image */}
          {hoverImage && (
            <img
              src={hoverImage}
              alt=""
              decoding="async"
              className="absolute inset-0 w-full h-full object-cover object-center
                transition-all duration-500 ease-out
                opacity-0 scale-95
                group-hover:opacity-100 group-hover:scale-100"
            />
          )}
          {!mainImage && (
            <div className="w-full h-full flex items-center justify-center text-gray-300 text-sm">No image</div>
          )}

          {/* ── Cart badge — appears on hover ── */}
          <button
            ref={btnRef}
            onClick={handleAddToCart}
            aria-label={`Add ${name} to cart`}
            className={`
              absolute bottom-3 end-3 z-20
              w-9 h-9 rounded-full
              flex items-center justify-center
              bg-gray-900 text-white
              opacity-0 scale-75 translate-y-2
              group-hover:opacity-100 group-hover:scale-100 group-hover:translate-y-0
              transition-all duration-300 ease-out
              hover:bg-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand
              shadow-lg
              ${adding ? "bg-brand scale-110" : ""}
            `}
          >
            <ShoppingCart size={15} aria-hidden="true" />
          </button>
        </Link>

        {/* ── Info ─────────────────────────────────── */}
        <div className="flex flex-col flex-1 p-3 gap-1">
          {brand && (
            <p className="text-[10px] text-gray-400 uppercase tracking-widest font-medium">{brand}</p>
          )}
          <Link
            to={lp(`/products/${handle}`)}
            className="text-[11px] md:text-xs font-semibold text-gray-800 uppercase tracking-wide leading-snug line-clamp-2 hover:text-brand transition-colors"
          >
            {name}
          </Link>
          <div className="flex items-center gap-1 mt-0.5" aria-label={`Rating: ${rating} out of 5`}>
            {Array.from({ length: 5 }).map((_, i) => (
              <Star key={i} size={11} aria-hidden="true"
                className={i < Math.floor(rating) ? "fill-amber-400 text-amber-400" : "fill-gray-200 text-gray-200"}
              />
            ))}
            {reviews > 0 && <span className="text-[10px] text-gray-400 ml-0.5">({reviews})</span>}
          </div>
          <div className="flex items-center gap-2 mt-1">
            <span className="text-brand font-bold text-sm">Dhs.{price.toFixed(2)}</span>
            {originalPrice && originalPrice > price && (
              <span className="text-gray-400 text-xs line-through">Dhs.{originalPrice.toFixed(2)}</span>
            )}
          </div>
        </div>
      </article>
    </>
  );
}

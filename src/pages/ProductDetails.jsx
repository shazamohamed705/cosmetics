import { useState, useEffect, useRef } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import {
  ShoppingBag, Heart, Share2, Star, StarHalf,
  ChevronRight, Minus, Plus, Check, Truck,
  RotateCcw, ShieldCheck, ChevronLeft,
} from "lucide-react";

import Container from "../components/ui/Container";
import TrustBar from "../components/home/TrustBar";
import Newsletter from "../components/home/Newsletter";
import Toast from "../components/ui/Toast";
import { useCart } from "../context/CartContext";
import { useCurrency } from "../context/CurrencyContext";
import { useProduct } from "../hooks/useProduct";
import { buildProductHandle, extractProductId } from "../services/products";
import { useAuth } from "../context/AuthContext";
import { toggleWishlist } from "../services/wishlist";
import { fetchProductReviews, submitReview } from "../services/reviews";
import { useLang } from "../context/LanguageContext";
import { useLangPath } from "../hooks/useLangPath";

/* ─── Translations ──────────────────────────────────────────────────────── */
const T = {
  en: {
    home: "Home",
    writeReview: "Write a Review",
    reviews: "reviews",
    save: "Save",
    color: "Color",
    size: "Size",
    ml: "ML",
    decreaseQty: "Decrease quantity",
    increaseQty: "Increase quantity",
    addToCart: "Add to Cart",
    added: "Added!",
    wishlist: "Wishlist",
    inStock: "In stock",
    left: "left",
    outOfStock: "Out of stock",
    freeDelivery: "Free Delivery",
    freeDeliverySub: "Orders over $50",
    easyReturns: "Easy Returns",
    easyReturnsSub: "30-day policy",
    authentic: "Authentic",
    authenticSub: "100% genuine",
    description: "Description",
    keyFeatures: "Key Features",
    summary: "Summary",
    noDescription: "No description available.",
    productNotFound: "Product not found",
    goBack: "← Go back",
    noImage: "No image",
    customerReviews: "Customer Reviews",
    noReviews: "No reviews yet. Be the first!",
    writeFirstReview: "Write the first review",
    writeAReview: "Write a Review",
    mustBeLoggedIn: "You must be",
    loggedIn: "logged in",
    toWriteReview: "to write a review.",
    thankYou: "Thank you for your review!",
    afterModeration: "It will appear after moderation.",
    close: "Close",
    rating: "Rating",
    title: "Title",
    titlePlaceholder: "Great product!",
    comment: "Comment",
    commentPlaceholder: "Share your experience with this product…",
    purchase: "Purchase",
    loadingOrders: "Loading your orders…",
    needToPurchase: "You need to purchase this product before reviewing it.",
    orderNotDelivered: "Order not delivered yet",
    reviewsAvailableAfter: "Reviews are available after your order is delivered. Your order is currently",
    photos: "Photos (optional)",
    filesSelected: "file(s) selected",
    submitting: "Submitting…",
    submitReview: "Submit Review",
    order: "Order",
    previousImage: "Previous image",
    nextImage: "Next image",
    view: "View",
    addToWishlist: "Add to wishlist",
    new: "New",
    hot: "Hot",
  },
  ar: {
    home: "الرئيسية",
    writeReview: "كتابة تقييم",
    reviews: "تقييمات",
    save: "وفّر",
    color: "اللون",
    size: "الحجم",
    ml: "مل",
    decreaseQty: "تقليل الكمية",
    increaseQty: "زيادة الكمية",
    addToCart: "أضف إلى السلة",
    added: "تمت الإضافة!",
    wishlist: "المفضلة",
    inStock: "متوفر في المخزن",
    left: "متبقي",
    outOfStock: "نفد المخزون",
    freeDelivery: "توصيل مجاني",
    freeDeliverySub: "للطلبات فوق $50",
    easyReturns: "إرجاع سهل",
    easyReturnsSub: "سياسة 30 يوم",
    authentic: "أصلي %100",
    authenticSub: "منتج أصلي مضمون",
    description: "الوصف",
    keyFeatures: "المميزات الرئيسية",
    summary: "الملخص",
    noDescription: "لا يوجد وصف متاح.",
    productNotFound: "المنتج غير موجود",
    goBack: "→ العودة",
    noImage: "لا توجد صورة",
    customerReviews: "تقييمات العملاء",
    noReviews: "لا توجد تقييمات بعد. كن أول من يقيّم!",
    writeFirstReview: "اكتب أول تقييم",
    writeAReview: "كتابة تقييم",
    mustBeLoggedIn: "يجب أن تكون",
    loggedIn: "مسجلاً للدخول",
    toWriteReview: "لكتابة تقييم.",
    thankYou: "شكراً على تقييمك!",
    afterModeration: "سيظهر بعد المراجعة.",
    close: "إغلاق",
    rating: "التقييم",
    title: "العنوان",
    titlePlaceholder: "منتج رائع!",
    comment: "التعليق",
    commentPlaceholder: "شاركنا تجربتك مع هذا المنتج…",
    purchase: "الطلب",
    loadingOrders: "جارٍ تحميل طلباتك…",
    needToPurchase: "يجب أن تشتري هذا المنتج قبل كتابة تقييم.",
    orderNotDelivered: "الطلب لم يُسلَّم بعد",
    reviewsAvailableAfter: "يمكن التقييم بعد استلام طلبك. حالة طلبك الحالية هي",
    photos: "صور (اختياري)",
    filesSelected: "ملف/ملفات محددة",
    submitting: "جارٍ الإرسال…",
    submitReview: "إرسال التقييم",
    order: "طلب",
    previousImage: "الصورة السابقة",
    nextImage: "الصورة التالية",
    view: "عرض",
    addToWishlist: "إضافة للمفضلة",
    new: "جديد",
    hot: "رائج",
  },
};

/* ─── Helper: detect light colours so we can add a visible border ───────── */
function isLightColor(hex) {
  if (!hex) return false;
  const h = hex.replace("#", "");
  if (h.length < 6) return false;
  const r = parseInt(h.slice(0, 2), 16);
  const g = parseInt(h.slice(2, 4), 16);
  const b = parseInt(h.slice(4, 6), 16);
  // Perceived luminance formula
  return (r * 299 + g * 587 + b * 114) / 1000 > 180;
}

/* ─── Star renderer ─────────────────────────────────────────────────────── */
function Stars({ rating }) {
  const full  = Math.floor(rating);
  const half  = rating - full >= 0.5;
  const empty = 5 - full - (half ? 1 : 0);
  return (
    <span className="flex items-center gap-0.5">
      {Array.from({ length: full }).map((_, i) => (
        <Star key={`f${i}`} size={13} className="fill-amber-400 text-amber-400" />
      ))}
      {half && <StarHalf size={13} className="fill-amber-400 text-amber-400" />}
      {Array.from({ length: empty }).map((_, i) => (
        <Star key={`e${i}`} size={13} className="text-gray-200" />
      ))}
    </span>
  );
}

/* ─── Thumbnail ─────────────────────────────────────────────────────────── */
function Thumb({ src, alt, active, onClick }) {
  return (
    <button
      onClick={onClick}
      className={`w-16 h-16 rounded-xl overflow-hidden border-2 transition-all duration-200 flex-shrink-0
        ${active ? "border-brand shadow-md scale-105" : "border-transparent hover:border-brand-200"}`}
    >
      <img src={src} alt={alt} className="w-full h-full object-cover" loading="lazy" />
    </button>
  );
}

/* ─── Animated section wrapper ─────────────────────────────────────────── */
function FadeIn({ children, delay = 0, className = "" }) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) { setVisible(true); obs.disconnect(); } },
      { threshold: 0.12 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      style={{
        opacity  : visible ? 1 : 0,
        transform: visible ? "translateY(0)" : "translateY(28px)",
        transition: `opacity 0.55s ease-out ${delay}ms, transform 0.55s ease-out ${delay}ms`,
      }}
      className={className}
    >
      {children}
    </div>
  );
}

/* ─── Skeleton loader ───────────────────────────────────────────────────── */
function Skeleton({ className = "" }) {
  return <div className={`animate-pulse bg-gray-200 rounded-xl ${className}`} />;
}

/* ═══════════════════════════════════════════════════════════════════════════
   Reviews Section
   ═══════════════════════════════════════════════════════════════════════════ */
function StarPicker({ value, onChange }) {
  const [hovered, setHovered] = useState(null);
  return (
    <div className="flex gap-1">
      {[1, 2, 3, 4, 5].map((s) => (
        <button
          key={s}
          type="button"
          onClick={() => onChange(s)}
          onMouseEnter={() => setHovered(s)}
          onMouseLeave={() => setHovered(null)}
          aria-label={`${s} star${s > 1 ? "s" : ""}`}
        >
          <Star
            size={22}
            className={
              s <= (hovered ?? value)
                ? "fill-[#B7CFEB] text-[#B7CFEB]"
                : "text-gray-200 fill-gray-200"
            }
          />
        </button>
      ))}
    </div>
  );
}

function ReviewsSection({ productId, drawerOpen, onDrawerClose, onOpenDrawer, t }) {
  const { isLoggedIn } = useAuth();
  const [reviews,      setReviews]      = useState([]);
  const [loadingR,     setLoadingR]     = useState(true);

  /* eligible order items for this product */
  const [orderItems,   setOrderItems]   = useState([]);   // [{ id, order_number, variant_title }]
  const [loadingItems, setLoadingItems] = useState(false);

  /* form state */
  const [title,        setTitle]        = useState("");
  const [comment,      setComment]      = useState("");
  const [rating,       setRating]       = useState(5);
  const [orderItemId,  setOrderItemId]  = useState("");
  const [images,       setImages]       = useState([]);
  const [submitting,   setSubmitting]   = useState(false);
  const [submitErr,    setSubmitErr]    = useState("");
  const [submitted,    setSubmitted]    = useState(false);

  useEffect(() => {
    fetchProductReviews(productId, { per_page: 10 })
      .then((data) => setReviews(data.items ?? []))
      .catch(() => {})
      .finally(() => setLoadingR(false));
  }, [productId]);

  // Lock scroll when drawer open + fetch eligible order items
  useEffect(() => {
    document.body.style.overflow = drawerOpen ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [drawerOpen]);

  useEffect(() => {
    if (!drawerOpen || !isLoggedIn) return;
    setOrderItems([]);
    setLoadingItems(true);
    import("../services/orders").then(({ fetchOrders }) =>
      fetchOrders()
        .then((data) => {
          // Response: { items: [...orders], meta, counts }
          const orders = Array.isArray(data)
            ? data
            : data?.items ?? data?.orders ?? [];

          const eligible = [];
          orders.forEach((order) => {
            const items = order.items ?? order.order_items ?? [];
            items.forEach((item) => {
              // API uses product_id directly (not nested under product object)
              const pId = item.product_id ?? item.product?.id;
              if (String(pId) === String(productId)) {
                eligible.push({
                  id           : item.id,
                  order_number : order.order_number ?? order.id,
                  variant_title: item.variant_title ?? item.variant?.title ?? "",
                  status       : order.status_key ?? order.status ?? "",
                });
              }
            });
          });

          setOrderItems(eligible);
          if (eligible.length > 0) setOrderItemId(String(eligible[0].id));
        })
        .catch(() => {})
        .finally(() => setLoadingItems(false))
    );
  }, [drawerOpen, isLoggedIn, productId]);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!rating) { setSubmitErr("Please choose a star rating."); return; }
    setSubmitting(true);
    setSubmitErr("");
    try {
      await submitReview(productId, { title, comment, rating, order_item_id: Number(orderItemId), images });
      setSubmitted(true);
      fetchProductReviews(productId, { per_page: 10 })
        .then((data) => setReviews(data.items ?? []));
    } catch (err) {
      const msg = err.apiBody?.errors?.order_item_id
        ?? err.apiBody?.message
        ?? err.message
        ?? "Failed to submit review.";
      // Friendlier message for the "completed purchase" validation
      setSubmitErr(
        msg.toLowerCase().includes("completed purchase")
          ? "This order hasn't been delivered yet. You can review products after your order is completed."
          : msg
      );
    } finally {
      setSubmitting(false);
    }
  }

  function resetForm() {
    setTitle(""); setComment(""); setRating(5);
    setOrderItemId(""); setImages([]); setSubmitErr(""); setSubmitted(false);
  }

  function closeDrawer() {
    onDrawerClose();
    setTimeout(resetForm, 300);
  }

  return (
    <>
      {/* ── Review Drawer ────────────────────────────────────────── */}
      {/* Backdrop */}
      <div
        aria-hidden="true"
        onClick={closeDrawer}
        className={`fixed inset-0 z-40 bg-black/40 transition-opacity duration-300
          ${drawerOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"}`}
      />

      {/* Modal */}
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Write a review"
        className={`fixed inset-0 z-50 flex items-center justify-center p-4
          transition-all duration-300
          ${drawerOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"}`}
      >
        <div className={`bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto
          transform transition-transform duration-300
          ${drawerOpen ? "scale-100" : "scale-95"}`}
        >
          {/* Header */}
          <div className="flex items-center justify-between px-6 pt-6 pb-4 border-b border-gray-100">
            <h3 className="font-serif text-xl font-semibold text-gray-900">{t.writeAReview}</h3>
            <button onClick={closeDrawer} className="p-1.5 rounded-full hover:bg-gray-100 text-gray-400 transition-colors">✕</button>
          </div>

          {/* Body */}
          <div className="px-6 py-5">
            {!isLoggedIn ? (
              <p className="text-sm text-gray-400 py-4 text-center">
                {t.mustBeLoggedIn} <span className="text-[#B7CFEB] font-medium">{t.loggedIn}</span> {t.toWriteReview}
              </p>
            ) : submitted ? (
              <div className="text-center py-8">
                <p className="text-3xl mb-3">🎉</p>
                <p className="font-semibold text-gray-900 mb-1">{t.thankYou}</p>
                <p className="text-sm text-gray-400 mb-5">{t.afterModeration}</p>
                <button
                  onClick={closeDrawer}
                  className="px-6 py-2.5 bg-[#B7CFEB] text-white rounded-xl text-sm font-medium hover:bg-[#8aaecc] transition"
                >
                  {t.close}
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                {/* Rating stars */}
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-2">{t.rating} *</label>
                  <StarPicker value={rating} onChange={setRating} />
                </div>

                {/* Title */}
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">{t.title} *</label>
                  <input
                    value={title} onChange={(e) => setTitle(e.target.value)} required
                    placeholder={t.titlePlaceholder}
                    className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#B7CFEB]/40"
                  />
                </div>

                {/* Comment */}
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">{t.comment} *</label>
                  <textarea
                    value={comment} onChange={(e) => setComment(e.target.value)} required
                    rows={4} placeholder={t.commentPlaceholder}
                    className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#B7CFEB]/40 resize-none"
                  />
                </div>

                {/* Order Item — auto-populated from orders */}
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">
                    {t.purchase} *
                  </label>
                  {loadingItems ? (
                    <div className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm text-gray-400 animate-pulse bg-gray-50">
                      {t.loadingOrders}
                    </div>
                  ) : orderItems.length === 0 ? (
                    <div className="w-full border border-amber-200 bg-amber-50 rounded-xl px-3.5 py-2.5 text-sm text-amber-700">
                      {t.needToPurchase}
                    </div>
                  ) : !orderItems.some(oi => oi.status === "delivered" || oi.status === "completed") ? (
                    <div className="w-full border border-amber-200 bg-amber-50 rounded-xl px-3.5 py-3 text-sm text-amber-800 space-y-1">
                      <p className="font-medium">{t.orderNotDelivered}</p>
                      <p className="text-xs text-amber-700">{t.reviewsAvailableAfter} <span className="font-semibold">{orderItems[0]?.status ?? "pending"}</span>.</p>
                    </div>
                  ) : (
                    <select
                      value={orderItemId}
                      onChange={(e) => setOrderItemId(e.target.value)}
                      required
                      className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#B7CFEB]/40 bg-white"
                    >
                      {orderItems
                        .filter(oi => oi.status === "delivered" || oi.status === "completed")
                        .map((oi) => (
                          <option key={oi.id} value={oi.id}>
                            {t.order} #{oi.order_number}{oi.variant_title ? ` — ${oi.variant_title}` : ""}
                          </option>
                        ))}
                    </select>
                  )}
                </div>

                {/* Images */}
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">{t.photos}</label>
                  <input
                    type="file" multiple accept="image/*"
                    onChange={(e) => setImages(Array.from(e.target.files))}
                    className="w-full text-xs text-gray-500 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-medium file:bg-[#B7CFEB]/10 file:text-[#B7CFEB] hover:file:bg-[#B7CFEB]/20"
                  />
                  {images.length > 0 && (
                    <p className="text-[11px] text-gray-400 mt-1">{images.length} {t.filesSelected}</p>
                  )}
                </div>

                {submitErr && (
                  <p className="text-sm text-red-600 bg-red-50 rounded-xl px-4 py-2.5">{submitErr}</p>
                )}
                <button
                  type="submit"
                  disabled={submitting || orderItems.length === 0 || !orderItems.some(oi => oi.status === "delivered" || oi.status === "completed")}
                  className="w-full py-3 bg-[#B7CFEB] hover:bg-[#8aaecc] text-white rounded-xl text-sm font-semibold transition disabled:opacity-60"
                >
                  {submitting ? t.submitting : t.submitReview}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>

      {/* ── Reviews list section ─────────────────────────────────── */}
      <section className="py-12 bg-gray-50/40">
        <Container>
          <h2 className="font-serif text-2xl font-semibold text-gray-900 mb-8">
            {t.customerReviews}
            {reviews.length > 0 && (
              <span className="ml-2 text-base font-normal text-gray-400">({reviews.length})</span>
            )}
          </h2>

          {loadingR ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="animate-pulse bg-white rounded-2xl border border-gray-100 p-6 space-y-3">
                  <div className="flex gap-1">{Array.from({length:5}).map((_,j)=><div key={j} className="w-4 h-4 bg-gray-200 rounded"/>)}</div>
                  <div className="h-3 bg-gray-200 rounded w-2/3"/>
                  <div className="space-y-1.5">
                    <div className="h-2.5 bg-gray-100 rounded w-full"/>
                    <div className="h-2.5 bg-gray-100 rounded w-5/6"/>
                    <div className="h-2.5 bg-gray-100 rounded w-4/6"/>
                  </div>
                  <div className="flex items-center gap-3 pt-3 border-t border-gray-100">
                    <div className="w-9 h-9 rounded-full bg-gray-200"/>
                    <div className="h-3 bg-gray-200 rounded w-28"/>
                  </div>
                </div>
              ))}
            </div>
          ) : reviews.length === 0 ? (
            <div className="text-center py-14">
              <div className="w-14 h-14 rounded-full bg-[#B7CFEB]/10 flex items-center justify-center mx-auto mb-4">
                <Star size={24} className="text-[#B7CFEB]" />
              </div>
              <p className="text-gray-500 text-sm mb-5">{t.noReviews}</p>
              <button
                onClick={onOpenDrawer}
                className="px-6 py-2.5 bg-[#B7CFEB] text-white rounded-xl text-sm font-semibold hover:bg-[#8aaecc] transition shadow-sm"
              >
                {t.writeFirstReview}
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {reviews.map((r, i) => {
                const name = r._displayName
                  ?? r.customer_name
                  ?? (r.user?.first_name ? `${r.user.first_name} ${r.user.last_name ?? ""}`.trim() : "Anonymous");
                const initials = name.split(" ").map(w => w[0]).filter(Boolean).slice(0,2).join("").toUpperCase();
                const imgs = r.images ?? [];
                const date = r.created_at
                  ? new Date(r.created_at).toLocaleDateString("ar-EG", { year:"numeric", month:"short", day:"numeric" })
                  : null;
                return (
                  <article key={r.id ?? i} className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm hover:shadow-md transition-shadow flex flex-col gap-3">
                    {/* Stars + verified badge */}
                    <div className="flex items-center justify-between">
                      <div className="flex gap-0.5">
                        {Array.from({length:5}).map((_,j)=>(
                          <Star key={j} size={14}
                            className={j < Number(r.rating) ? "fill-[#B7CFEB] text-[#B7CFEB]" : "text-gray-200 fill-gray-200"} />
                        ))}
                      </div>
                      {r.verified_purchase && (
                        <span className="flex items-center gap-1 text-[10px] font-semibold text-green-600 bg-green-50 px-2 py-0.5 rounded-full border border-green-100">
                          <Check size={10} /> Verified
                        </span>
                      )}
                    </div>

                    {/* Title */}
                    {r.title && (
                      <p className="text-sm font-semibold text-gray-900">{r.title}</p>
                    )}

                    {/* Comment */}
                    <blockquote className="flex-1">
                      <p className="text-sm text-gray-600 leading-relaxed">"{r.comment}"</p>
                    </blockquote>

                    {/* Images */}
                    {imgs.length > 0 && (
                      <div className="flex gap-2 flex-wrap">
                        {imgs.slice(0,4).map((src,j)=>(
                          <img key={j}
                            src={typeof src==="string"?src:src.url??src.path}
                            alt="" className="w-14 h-14 object-cover rounded-lg border border-gray-100" />
                        ))}
                      </div>
                    )}

                    {/* Admin reply */}
                    {r.admin_reply && (
                      <div className="bg-[#B7CFEB]/5 border border-[#B7CFEB]/15 rounded-xl px-4 py-3 text-xs text-gray-700">
                        <p className="font-semibold text-[#B7CFEB] mb-1">رد المتجر</p>
                        <p className="leading-relaxed">{r.admin_reply}</p>
                      </div>
                    )}

                    {/* Footer */}
                    <footer className="pt-3 border-t border-gray-100 flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-[#B7CFEB]/15 flex items-center justify-center text-[#B7CFEB] font-bold text-xs shrink-0 select-none">
                        {initials || "؟"}
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-gray-900 truncate">{name}</p>
                        {date && <p className="text-xs text-gray-400">{date}</p>}
                      </div>
                    </footer>
                  </article>
                );
              })}
            </div>
          )}
        </Container>
      </section>
    </>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════
   Main Page
   ═══════════════════════════════════════════════════════════════════════════ */
export default function ProductDetails() {
  const { productId }    = useParams();
  const navigate         = useNavigate();
  const { addItem }      = useCart();
  const { formatPrice }  = useCurrency();
  const { lang }         = useLang();
  const lp               = useLangPath();
  const t                = T[lang] ?? T.en;

  /* ── Fetch product from API ───────────────────────────────────────────── */
  const { product: raw, loading, error } = useProduct(productId);

  /* ── Keep URL canonical: show product name in the parameter while entering by ID ── */
  useEffect(() => {
    if (!raw) return;
    const canonical = buildProductHandle(raw);
    // Only redirect if the current URL is a bare numeric ID (e.g. "/products/27").
    // If it already contains the ID as a prefix (e.g. "27-some-name"), keep it as-is
    // to avoid a redirect loop caused by minor slug differences.
    const currentIsNumericOnly = productId && /^\d+$/.test(String(productId));
    if (canonical && currentIsNumericOnly && canonical !== String(productId)) {
      navigate(lp(`/products/${canonical}`), { replace: true });
    }
  }, [raw, productId, navigate]);

  /* ── Derive variant data ──────────────────────────────────────────────── */
  // Use the default variant (is_default: true), fallback to first
  const variant = raw?.variants?.find((v) => v.is_default) ?? raw?.variants?.[0] ?? null;

  // Gather unique options across ALL variants (colours differ per variant)
  const allOptions = (raw?.variants ?? []).flatMap((v) => v.options ?? []);

  // Deduplicate by option id
  const uniqueOptions = allOptions.filter(
    (o, idx, arr) => arr.findIndex((x) => x.id === o.id) === idx
  );

  // Separate options by feature name (case-insensitive)
  const colorOptions = uniqueOptions.filter(
    (o) => o.feature?.name?.toLowerCase() === "color"
  );

  const sizeOptions = uniqueOptions.filter(
    (o) => o.feature?.name?.toLowerCase() === "size"
  );

  /* ── Local state ──────────────────────────────────────────────────────── */
  const [activeImg,    setActiveImg]    = useState(0);
  const [quantity,     setQuantity]     = useState(1);
  const [selectedSize, setSelectedSize] = useState(null);
  const [selectedColor,setSelectedColor]= useState(null);
  const [wishlist,     setWishlist]     = useState(false);
  const [wishlistLoading, setWishlistLoading] = useState(false);
  const [cartError,    setCartError]    = useState(null);
  const [reviewDrawer, setReviewDrawer] = useState(false);

  /* ── Toggle wishlist ──────────────────────────────────────────────────── */
  async function handleWishlist() {
    if (!raw || wishlistLoading) return;
    setWishlistLoading(true);
    // Optimistic update
    setWishlist((v) => !v);
    try {
      await toggleWishlist(raw.id);
    } catch {
      // Revert on failure
      setWishlist((v) => !v);
    } finally {
      setWishlistLoading(false);
    }
  }
  const [addedToCart,  setAddedToCart]  = useState(false);
  const [activeTab,    setActiveTab]    = useState("description");

  /* ── Init selections once data arrives ───────────────────────────────── */
  useEffect(() => {
    if (sizeOptions.length)  setSelectedSize(sizeOptions[0]);
    if (colorOptions.length) setSelectedColor(colorOptions[0]);
  }, [raw]);

  /* ── Build gallery from ALL variants images + thumbnail ──────────────── */
  const thumbnail = raw?.thumbnail ?? null;

  // Collect images from all variants (each image object has { id, image })
  const allVariantImages = (raw?.variants ?? [])
    .flatMap((v) => v.images ?? [])
    .map((img) => img.image ?? img.url ?? img)   // normalise to URL string
    .filter(Boolean);

  // Deduplicate while preserving order
  const seen       = new Set();
  const baseGallery = allVariantImages.filter((url) => {
    if (seen.has(url)) return false;
    seen.add(url);
    return true;
  });

  // Fall back to thumbnail if no variant images
  const gallery = baseGallery.length
    ? baseGallery
    : thumbnail
    ? [thumbnail]
    : [];

  // Reset activeImg when colour changes
  useEffect(() => { setActiveImg(0); }, [selectedColor]);

  /* ── Pricing ──────────────────────────────────────────────────────────── */
  const priceAfter  = parseFloat(variant?.price_after_discount ?? raw?.price ?? 0);
  const priceBefore = parseFloat(variant?.price_before_discount ?? raw?.price_before_discount ?? 0);
  const hasDiscount = priceBefore > 0 && priceBefore !== priceAfter;
  const discount    = hasDiscount
    ? Math.round(((priceBefore - priceAfter) / priceBefore) * 100)
    : null;

  /* ── Reviews ──────────────────────────────────────────────────────────── */
  const avgRating    = raw?.reviews_summary?.average_rating ?? 0;
  const totalReviews = raw?.reviews_summary?.total_reviews  ?? 0;

  /* ── Category breadcrumb ─────────────────────────────────────────────── */
  const mainCategory = raw?.category ?? null;

  /* ── Add to cart ──────────────────────────────────────────────────────── */
  async function handleAddToCart() {
    if (!raw) return;
    const targetVariant = variant ?? raw.variants?.[0];
    const vid = targetVariant?.id || undefined;
    const result = await addItem({ variant_id: vid, product_id: raw.id, quantity });
    if (result?.success === false) {
      setCartError(result.error);
      return;
    }
    setAddedToCart(true);
    setTimeout(() => setAddedToCart(false), 2000);
  }

  /* ── Tabs ─────────────────────────────────────────────────────────────── */
  const TABS = [
    { id: "description", label: t.description },
    { id: "features",    label: t.keyFeatures  },
    { id: "summary",     label: t.summary       },
  ];

  const descriptionText = raw?.description || t.noDescription;

  const keyFeaturesList = raw?.key_features?.length
    ? raw.key_features.map((f) => f.title).join("\n")
    : null;

  const summaryList = raw?.summary_features?.length
    ? raw.summary_features.map((f) => f.title).join("\n")
    : null;

  const TAB_CONTENT = {
    description: descriptionText,
    features   : keyFeaturesList   ?? descriptionText,
    summary    : summaryList       ?? descriptionText,
  };

  /* ── Loading state ────────────────────────────────────────────────────── */
  if (loading) {
    return (
      <main id="main-content" tabIndex={-1} className="bg-white py-10">
        <Container>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
            <Skeleton className="aspect-square w-full" />
            <div className="flex flex-col gap-4">
              <Skeleton className="h-6 w-1/3" />
              <Skeleton className="h-10 w-2/3" />
              <Skeleton className="h-5 w-1/4" />
              <Skeleton className="h-8 w-1/4" />
              <Skeleton className="h-12 w-full" />
            </div>
          </div>
        </Container>
      </main>
    );
  }

  /* ── Error / Not found ────────────────────────────────────────────────── */
  if (error || !raw) {
    return (
      <main id="main-content" tabIndex={-1}>
        <section className="py-24 text-center">
          <Container>
            <p className="font-serif text-3xl text-gray-300 mb-4">{t.productNotFound}</p>
            <button onClick={() => navigate(-1)} className="text-sm text-brand hover:underline">
              {t.goBack}
            </button>
          </Container>
        </section>
      </main>
    );
  }

  return (
    <main id="main-content" tabIndex={-1} className="bg-white">
      <Toast message={cartError} type="error" onClose={() => setCartError(null)} />
      <div className="border-b border-gray-100">
        <Container>
          <nav aria-label="Breadcrumb" className="flex items-center gap-1 py-3 text-xs text-gray-400 flex-wrap">
            <Link to={lp("/")} className="hover:text-brand transition-colors">{t.home}</Link>
            {raw.categories?.map((cat) => (
              <span key={cat.id} className="flex items-center gap-1">
                <ChevronRight size={12} />
                <Link to={lp(`/collections/${cat.slug}`)} className="hover:text-brand transition-colors capitalize">
                  {cat.name}
                </Link>
              </span>
            ))}
            <ChevronRight size={12} />
            <span className="text-gray-700 font-medium line-clamp-1 max-w-[200px]">{raw.name}</span>
          </nav>
        </Container>
      </div>

      {/* ── Main Section ───────────────────────────────────────────────── */}
      <section className="py-10 md:py-16">
        <Container>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 xl:gap-20">

            {/* ── Left — Image Gallery ─────────────────────────────────── */}
            <FadeIn className="flex gap-4">
              {/* Thumbnails */}
              {gallery.length > 1 && (
                <div className="hidden sm:flex flex-col gap-3 pt-1">
                  {gallery.map((src, i) => (
                    <Thumb
                      key={i}
                      src={src}
                      alt={`${raw.name} view ${i + 1}`}
                      active={activeImg === i}
                      onClick={() => setActiveImg(i)}
                    />
                  ))}
                </div>
              )}

              {/* Main image */}
              <div className="flex-1 relative rounded-3xl overflow-hidden bg-brand-50 aspect-square">
                {gallery.length > 0 ? (
                  <img
                    key={`${activeImg}-${selectedColor?.id}`}
                    src={gallery[activeImg]}
                    alt={raw.name}
                    className="w-full h-full object-cover"
                    style={{ animation: "pdp-img-in 0.35s ease-out both" }}
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-gray-300 text-sm">
                    {t.noImage}
                  </div>
                )}

                {/* Badges */}
                <div className="absolute top-4 left-4 flex flex-col gap-2">
                  {raw.new && (
                    <span className="bg-brand text-white text-[11px] font-bold uppercase tracking-wide px-3 py-1 rounded-full shadow">
                      {t.new}
                    </span>
                  )}
                  {raw.is_hot && (
                    <span className="bg-orange-500 text-white text-[11px] font-bold uppercase tracking-wide px-3 py-1 rounded-full shadow">
                      {t.hot}
                    </span>
                  )}
                  {discount && (
                    <span className="bg-red-500 text-white text-[11px] font-bold px-3 py-1 rounded-full shadow">
                      -{discount}%
                    </span>
                  )}
                </div>

                {/* Wishlist button */}
                <button
                  onClick={handleWishlist}
                  disabled={wishlistLoading}
                  aria-label={t.addToWishlist}
                  className="absolute top-4 right-4 w-9 h-9 rounded-full bg-white/80 backdrop-blur-sm shadow flex items-center justify-center hover:bg-white transition-all"
                >
                  <Heart
                    size={16}
                    className={wishlist ? "fill-red-500 text-red-500" : "text-gray-400"}
                    style={{ transition: "all 0.25s" }}
                  />
                </button>

                {/* Nav arrows (mobile) */}
                {gallery.length > 1 && (
                  <>
                    <button
                      onClick={() => setActiveImg((v) => (v - 1 + gallery.length) % gallery.length)}
                      className="sm:hidden absolute left-3 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white/80 shadow flex items-center justify-center"
                      aria-label={t.previousImage}
                    >
                      <ChevronLeft size={16} />
                    </button>
                    <button
                      onClick={() => setActiveImg((v) => (v + 1) % gallery.length)}
                      className="sm:hidden absolute right-3 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white/80 shadow flex items-center justify-center"
                      aria-label={t.nextImage}
                    >
                      <ChevronRight size={16} />
                    </button>
                    <div className="sm:hidden absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5">
                      {gallery.map((_, i) => (
                        <button
                          key={i}
                          onClick={() => setActiveImg(i)}
                          className={`w-1.5 h-1.5 rounded-full transition-all ${activeImg === i ? "bg-brand w-4" : "bg-gray-300"}`}
                          aria-label={`${t.view} ${i + 1}`}
                        />
                      ))}
                    </div>
                  </>
                )}
              </div>
            </FadeIn>

            {/* ── Right — Product Info ─────────────────────────────────── */}
            <FadeIn delay={100} className="flex flex-col gap-5">

              {/* Brand + Review button */}
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-brand uppercase tracking-widest">
                  {mainCategory?.name ?? ""}
                </span>
                <button
                  onClick={() => setReviewDrawer(true)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-[#B7CFEB]/40 text-[#B7CFEB] text-xs font-medium hover:bg-[#B7CFEB]/5 transition-colors"
                  aria-label={t.writeReview}
                >
                  <Star size={12} className="fill-[#B7CFEB]" />
                  {t.writeReview}
                </button>
              </div>

              {/* Name */}
              <h1 className="font-serif text-2xl md:text-3xl font-semibold text-gray-900 leading-snug">
                {raw.name}
              </h1>

              {/* Rating row */}
              <div className="flex items-center gap-3" dir="ltr">
                <Stars rating={avgRating} />
                <span className="text-sm font-semibold text-gray-700">{avgRating}</span>
                <span className="text-sm text-gray-400">({totalReviews} {t.reviews})</span>
              </div>

              {/* Price */}
              <div className="flex items-baseline gap-3 flex-row-reverse justify-end">
                {hasDiscount && (
                  <>
                    <span className="text-sm font-semibold text-red-500" dir="ltr">{t.save} {discount}%</span>
                    <span className="text-lg text-gray-400 line-through" dir="ltr">{formatPrice(priceBefore)}</span>
                  </>
                )}
                <span className="text-3xl font-bold text-brand-dark" dir="ltr">
                  {priceAfter > 0 ? formatPrice(priceAfter) : raw.currency_code}
                </span>
              </div>

              <div className="h-px bg-gray-100" />

              {/* ── Color Selector ─────────────────────────────────────── */}
              {colorOptions.length > 0 && (
                <div className="flex flex-col gap-2">
                  <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    {t.color} — <span className="text-brand-dark">{selectedColor?.name ?? ""}</span>
                  </p>
                  <div className="flex gap-2 flex-wrap">
                    {colorOptions.map((opt) => {
                      const isLight = isLightColor(opt.color_code);
                      const isSelected = selectedColor?.id === opt.id;
                      return (
                        <button
                          key={opt.id}
                          title={opt.name}
                          onClick={() => setSelectedColor(opt)}
                          style={{ backgroundColor: opt.color_code ?? "#ccc" }}
                          className={`w-8 h-8 rounded-full border-2 transition-all duration-200 shadow-sm ${
                            isSelected
                              ? "scale-110 ring-2 ring-brand ring-offset-1 border-brand"
                              : isLight
                              ? "border-gray-300 hover:scale-105"
                              : "border-white hover:scale-105"
                          }`}
                          aria-label={opt.name}
                        />
                      );
                    })}
                  </div>
                </div>
              )}

              {/* ── Size / Volume Selector ─────────────────────────────── */}
              {sizeOptions.length > 0 && (
                <div className="flex flex-col gap-2">
                  <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    {/* label changes to ML if any size name contains ml */}
                    {sizeOptions.some((o) => /ml/i.test(o.name)) ? t.ml : t.size}{" "}
                    — <span className="text-brand-dark">{selectedSize?.name ?? ""}</span>
                  </p>
                  <div className="flex gap-2 flex-wrap">
                    {sizeOptions.map((opt) => (
                      <button
                        key={opt.id}
                        onClick={() => {
                          setSelectedSize(opt);
                          // If this option has its own image, switch gallery to show it
                          if (opt.image) setActiveImg(0);
                        }}
                        className={`px-4 py-2 rounded-lg border-2 text-sm font-medium transition-all duration-200 ${
                          selectedSize?.id === opt.id
                            ? "border-gray-800 bg-gray-800 text-white shadow-sm"
                            : "border-gray-300 bg-white text-gray-700 hover:border-gray-800 hover:bg-gray-100"
                        }`}
                      >
                        {/* Show option image inside button if exists */}
                        {opt.image ? (
                          <span className="flex items-center gap-1.5">
                            <img
                              src={opt.image}
                              alt={opt.name}
                              className="w-5 h-5 rounded object-cover"
                            />
                            {opt.name}
                          </span>
                        ) : (
                          opt.name
                        )}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* ── Quantity + Add to Cart ─────────────────────────────── */}
              <div className="flex items-center gap-3">
                {/* Qty stepper */}
                <div className="flex items-center border border-gray-200 rounded-xl overflow-hidden" dir="ltr">
                  <button
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    className="w-10 h-11 flex items-center justify-center hover:bg-gray-50 transition-colors text-gray-600"
                    aria-label={t.decreaseQty}
                  >
                    <Minus size={14} />
                  </button>
                  <span className="w-10 text-center text-sm font-semibold">{quantity}</span>
                  <button
                    onClick={() => setQuantity((q) => q + 1)}
                    className="w-10 h-11 flex items-center justify-center hover:bg-gray-50 transition-colors text-gray-600"
                    aria-label={t.increaseQty}
                  >
                    <Plus size={14} />
                  </button>
                </div>

                {/* Add to Cart */}
                <button
                  onClick={handleAddToCart}
                  className={`flex-1 h-11 rounded-xl font-semibold text-sm uppercase tracking-wide flex items-center justify-center gap-2 transition-all duration-300 shadow-sm
                    ${addedToCart
                      ? "bg-green-500 text-white scale-[0.98]"
                      : "bg-brand-dark text-white hover:bg-brand active:scale-[0.97]"
                    }`}
                >
                  {addedToCart ? (
                    <><Check size={16} /> {t.added}</>
                  ) : (
                    <><ShoppingBag size={16} /> {t.addToCart}</>
                  )}
                </button>

                {/* Wishlist */}
                <button
                  onClick={handleWishlist}
                  disabled={wishlistLoading}
                  className={`w-11 h-11 rounded-xl border flex items-center justify-center transition-all duration-200 ${
                    wishlist
                      ? "border-red-300 bg-red-50 text-red-500"
                      : "border-gray-200 text-gray-400 hover:border-red-200 hover:text-red-400"
                  }`}
                  aria-label={t.wishlist}
                >
                  <Heart size={16} className={wishlist ? "fill-red-500" : ""} />
                </button>
              </div>

              {/* Stock badge */}
              {variant?.stock != null && (
                <p className={`text-xs font-semibold ${variant.stock > 0 ? "text-green-600" : "text-red-500"}`} dir="ltr">
                  {variant.stock > 0 ? `✓ ${t.inStock} (${variant.stock} ${t.left})` : t.outOfStock}
                </p>
              )}

              {/* Delivery perks */}
              <div className="grid grid-cols-3 gap-3 mt-1">
                {[
                  { icon: Truck,       label: t.freeDelivery, sub: t.freeDeliverySub },
                  { icon: RotateCcw,   label: t.easyReturns,  sub: t.easyReturnsSub  },
                  { icon: ShieldCheck, label: t.authentic,     sub: t.authenticSub    },
                ].map(({ icon: Icon, label, sub }) => (
                  <div key={label} className="flex flex-col items-center gap-1 p-3 rounded-xl bg-brand-50 text-center">
                    <Icon size={18} className="text-brand" />
                    <p className="text-[11px] font-semibold text-gray-700">{label}</p>
                    <p className="text-[10px] text-gray-400" dir="ltr">{sub}</p>
                  </div>
                ))}
              </div>

            </FadeIn>
          </div>
        </Container>
      </section>

      {/* ── Tabs Section ───────────────────────────────────────────────────── */}
      <section className="pb-16">
        <Container>
          <FadeIn>
            {/* Tab nav */}
            <div className="flex border-b border-gray-200 gap-1">
              {TABS.map((t) => (
                <button
                  key={t.id}
                  onClick={() => setActiveTab(t.id)}
                  className={`px-5 py-3 text-sm font-semibold transition-all duration-200 border-b-2 -mb-px
                    ${activeTab === t.id
                      ? "border-brand text-brand"
                      : "border-transparent text-gray-400 hover:text-gray-700"
                    }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            {/* Tab content */}
            <div
              key={activeTab}
              className="pt-6 max-w-2xl
                [&_h1]:font-serif [&_h1]:text-xl [&_h1]:font-semibold [&_h1]:text-gray-900 [&_h1]:mb-3
                [&_h2]:font-serif [&_h2]:text-lg [&_h2]:font-semibold [&_h2]:text-gray-900 [&_h2]:mb-2 [&_h2]:mt-4
                [&_h3]:text-sm [&_h3]:font-semibold [&_h3]:text-gray-800 [&_h3]:mb-2 [&_h3]:mt-4
                [&_p]:text-sm [&_p]:text-gray-600 [&_p]:leading-relaxed [&_p]:mb-2
                [&_ul]:list-disc [&_ul]:ps-5 [&_ul]:space-y-1 [&_ul]:mb-3
                [&_ol]:list-decimal [&_ol]:ps-5 [&_ol]:space-y-1 [&_ol]:mb-3
                [&_li]:text-sm [&_li]:text-gray-600 [&_li]:leading-relaxed
                [&_a]:text-brand [&_a]:underline [&_a]:hover:text-brand-dark
                [&_strong]:font-semibold [&_strong]:text-gray-800"
              style={{ animation: "pdp-tab-in 0.3s ease-out both" }}
              dangerouslySetInnerHTML={{
                __html: (() => {
                  const content = TAB_CONTENT[activeTab] ?? "";

                  // If the content already contains HTML tags, render it directly
                  if (/<[a-z][\s\S]*>/i.test(content)) {
                    return content;
                  }

                  // Plain text: split on <br> / newlines and convert dot-bullets to <ul>
                  const lines = content
                    .split(/<br\s*\/?>/i)
                    .flatMap((l) => l.split("\n"))
                    .map((l) => l.trim());

                  const parts = [];
                  let bullets = [];

                  const flushBullets = () => {
                    if (bullets.length) {
                      parts.push(
                        `<ul>${bullets.map((b) => `<li>${b}</li>`).join("")}</ul>`
                      );
                      bullets = [];
                    }
                  };

                  for (const line of lines) {
                    if (!line) { flushBullets(); continue; }
                    const bulletMatch = line.match(/^[.\-•]\s+(.+)/);
                    if (bulletMatch) {
                      bullets.push(bulletMatch[1]);
                    } else {
                      flushBullets();
                      parts.push(`<p>${line}</p>`);
                    }
                  }
                  flushBullets();
                  return parts.join("");
                })(),
              }}
            />
          </FadeIn>
        </Container>
      </section>

      <TrustBar />
      <ReviewsSection productId={raw.id} drawerOpen={reviewDrawer} onDrawerClose={() => setReviewDrawer(false)} onOpenDrawer={() => setReviewDrawer(true)} t={t} />
      <Newsletter />

    </main>
  );
}

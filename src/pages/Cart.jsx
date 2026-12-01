import { Link, useNavigate } from "react-router-dom";
import Container from "../components/ui/Container";
import { useCart } from "../context/CartContext";
import { useCurrency } from "../context/CurrencyContext";
import { useLang } from "../context/LanguageContext";
import { useLangPath } from "../hooks/useLangPath";
import Button from "../components/ui/Button";
import { Trash2 } from "lucide-react";

const T = {
  ar: {
    title: "سلة التسوق",
    loading: "جارٍ تحميل السلة…",
    empty: "سلتك فارغة.",
    continueShopping: "متابعة التسوق",
    quantity: "الكمية",
    remove: "حذف",
    orderSummary: "ملخص الطلب",
    subtotal: "المجموع الفرعي",
    discount: "خصم",
    shipping: "الشحن",
    free: "مجاني",
    total: "الإجمالي",
    checkout: "إتمام الطلب",
    clearCart: "إفراغ السلة",
  },
  en: {
    title: "Your Cart",
    loading: "Loading cart…",
    empty: "Your cart is empty.",
    continueShopping: "Continue Shopping",
    quantity: "Quantity",
    remove: "Remove",
    orderSummary: "Order Summary",
    subtotal: "Subtotal",
    discount: "Discount",
    shipping: "Shipping",
    free: "FREE",
    total: "Total",
    checkout: "Proceed to Checkout",
    clearCart: "Clear cart",
  },
};

export default function Cart() {
  const { items, subtotal, total, discount, removeItem, updateQty, clearCart, loading } = useCart();
  const { formatPrice } = useCurrency();
  const { lang } = useLang();
  const lp = useLangPath();
  const tr = T[lang] ?? T.ar;
  const navigate = useNavigate();

  if (loading && items.length === 0) {
    return (
      <main id="main-content" tabIndex={-1}>
        <section className="py-20">
          <Container>
            <div className="text-center text-gray-400 text-sm">{tr.loading}</div>
          </Container>
        </section>
      </main>
    );
  }

  if (items.length === 0) {
    return (
      <main id="main-content" tabIndex={-1}>
        <section className="py-20">
          <Container>
            <div className="text-center">
              <h1 className="font-serif text-3xl font-semibold text-gray-900 mb-4">{tr.title}</h1>
              <p className="text-gray-500 mb-8">{tr.empty}</p>
              <Button as={Link} to={lp("/")}>{tr.continueShopping}</Button>
            </div>
          </Container>
        </section>
      </main>
    );
  }

  const orderTotal = total || subtotal;

  return (
    <main id="main-content" tabIndex={-1}>
      <section className="py-12 md:py-20">
        <Container>
          <h1 className="font-serif text-3xl font-semibold text-gray-900 mb-8">{tr.title}</h1>
          <div className="flex flex-col lg:flex-row gap-8">
            {/* Items */}
            <div className="flex-1 space-y-4">
              {items.map((item) => (
                <div key={item.id} className="flex gap-4 bg-white border border-gray-100 rounded-lg p-4">
                  <div className="w-20 h-20 rounded bg-gray-50 shrink-0 overflow-hidden">
                    {item.image && <img src={item.image} alt={item.name} className="w-full h-full object-cover" />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 truncate">{item.name}</p>
                    {item.variantTitle && (
                      <p className="text-xs text-gray-400 mt-0.5">{item.variantTitle}</p>
                    )}
                    <p className="text-sm text-brand mt-1">{formatPrice(item.price)}</p>
                    <div className="flex items-center gap-3 mt-3">
                      <label htmlFor={`qty-${item.id}`} className="sr-only">{tr.quantity}</label>
                      <select
                        id={`qty-${item.id}`}
                        value={item.quantity}
                        onChange={(e) => updateQty(item.id, Number(e.target.value))}
                        className="border border-gray-200 rounded px-2 py-1 text-sm"
                      >
                        {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => (
                          <option key={n} value={n}>{n}</option>
                        ))}
                      </select>
                      <button
                        onClick={() => removeItem(item.id)}
                        aria-label={`${tr.remove} ${item.name}`}
                        className="text-gray-400 hover:text-red-500 transition-colors"
                      >
                        <Trash2 size={16} aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Summary */}
            <div className="lg:w-80 shrink-0">
              <div className="bg-gray-50 rounded-xl p-6 sticky top-24">
                <h2 className="font-semibold text-gray-900 mb-4">{tr.orderSummary}</h2>
                <div className="flex justify-between text-sm text-gray-600 mb-2">
                  <span>{tr.subtotal}</span><span>{formatPrice(subtotal)}</span>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between text-sm text-green-600 mb-2">
                    <span>{tr.discount}</span><span>−{formatPrice(discount)}</span>
                  </div>
                )}
                <div className="flex justify-between text-sm text-gray-600 mb-4">
                  <span>{tr.shipping}</span><span className="text-green-600">{tr.free}</span>
                </div>
                <div className="flex justify-between font-semibold text-gray-900 border-t border-gray-200 pt-4 mb-6">
                  <span>{tr.total}</span><span>{formatPrice(orderTotal)}</span>
                </div>
                <button
                  type="button"
                  onClick={() => navigate(lp("/checkout"))}
                  className="w-full py-2.5 px-6 bg-[#C08666] hover:bg-[#9a6340] text-white text-sm font-medium tracking-wide rounded-xl transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C08666] focus-visible:ring-offset-2"
                >
                  {tr.checkout}
                </button>
                <button onClick={clearCart} className="mt-3 w-full text-xs text-gray-400 hover:text-red-500 transition-colors">
                  {tr.clearCart}
                </button>
              </div>
            </div>
          </div>
        </Container>
      </section>
    </main>
  );
}

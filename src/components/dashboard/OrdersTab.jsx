import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { fetchOrders } from "../../services/orders";
import { useLang } from "../../context/LanguageContext";
import { useLangPath } from "../../hooks/useLangPath";

const T = {
  en: { heading: "Order History", empty: "You haven't placed any orders yet.", shop: "Start Shopping", noItems: "No item details available.", subtotal: "Subtotal", shipping: "Shipping", total: "Total", shipTo: "Ship to", failed: "Failed to load orders.", track: "Track",
    prev: "Previous", next: "Next", page: "Page", of: "of",
  },
  ar: { heading: "سجل الطلبات",    empty: "لم تقم بأي طلب بعد.",              shop: "تسوق الآن",    noItems: "لا تفاصيل للمنتجات.",          subtotal: "المجموع الفرعي", shipping: "الشحن",   total: "الإجمالي", shipTo: "يُشحن إلى", failed: "فشل تحميل الطلبات.", track: "تتبع الشحنة",
    prev: "السابق", next: "التالي", page: "صفحة", of: "من",
  },
};

const STATUS_STYLES = {
  pending:    "bg-yellow-50 text-yellow-700",
  processing: "bg-blue-50 text-blue-700",
  shipped:    "bg-indigo-50 text-indigo-700",
  delivered:  "bg-green-50 text-green-700",
  cancelled:  "bg-red-50 text-red-600",
  default:    "bg-gray-100 text-gray-600",
};

function statusClass(status) {
  return STATUS_STYLES[status?.toLowerCase()] ?? STATUS_STYLES.default;
}

function formatDate(dateStr) {
  if (!dateStr) return "—";
  return new Date(dateStr).toLocaleDateString("en-US", {
    year: "numeric", month: "short", day: "numeric",
  });
}

export default function OrdersTab() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [expanded, setExpanded] = useState(null);
  const [page, setPage] = useState(1);
  const PER_PAGE = 5;
  const { lang } = useLang();
  const lp = useLangPath();
  const tr = T[lang] ?? T.ar;

  useEffect(() => {
    fetchOrders()
      .then((data) => {
        const list = Array.isArray(data) ? data : data?.orders ?? data?.items ?? [];
        setOrders(list);
      })
      .catch((err) => setError(err.message || "Failed to load orders."))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center py-16">
        <div className="w-8 h-8 border-4 border-[#B7CFEB]/30 border-t-[#B7CFEB] rounded-full animate-spin" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-16 text-red-500 text-sm">{error}</div>
    );
  }

  if (orders.length === 0) {
    return (
      <div className="text-center py-16 text-gray-400">
        <svg className="w-12 h-12 mx-auto mb-3 opacity-30" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
            d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
        </svg>
        <p className="text-sm mb-4">{tr.empty}</p>
        <Link to={lp("/collections")}
          className="inline-block px-6 py-2.5 bg-[#B7CFEB] text-white rounded-xl text-sm font-medium hover:bg-[#8aaecc] transition">
          {tr.shop}
        </Link>
      </div>
    );
  }

  return (
    <div>
      <h2 className="font-serif text-2xl font-semibold text-gray-900 mb-6">{tr.heading}</h2>

      <div className="space-y-4">
        {orders.slice((page - 1) * PER_PAGE, page * PER_PAGE).map((order) => {
          const isOpen = expanded === order.id;
          const items = order.items ?? order.order_items ?? [];
          const total = order.total ?? order.total_amount ?? order.grand_total;
          const currency = order.currency ?? "USD";

          return (
            <div key={order.id}
              className="border border-gray-100 rounded-2xl overflow-hidden hover:border-gray-200 transition">
              {/* Order header */}
              <button
                onClick={() => setExpanded(isOpen ? null : order.id)}
                className="w-full flex flex-wrap items-center justify-between gap-3 px-5 py-4 text-start hover:bg-gray-50 transition"
              >
                <div className="flex items-center gap-4 min-w-0">
                  <div>
                    <p className="text-sm font-semibold text-gray-900" dir="ltr">
                      Order #{order.order_number ?? order.id}
                    </p>
                    <p className="text-xs text-gray-400 mt-0.5" dir="ltr">{formatDate(order.created_at)}</p>
                  </div>
                </div>

                <div className="flex items-center gap-4 flex-shrink-0">
                  <span className={`text-xs font-semibold px-2.5 py-1 rounded-full capitalize ${statusClass(order.status)}`}>
                    {order.status ?? "—"}
                  </span>
                  {total != null && (
                    <span className="text-sm font-semibold text-gray-900" dir="ltr">
                      {Number(total).toLocaleString("en-US", {
                        style: "currency", currency,
                      })}
                    </span>
                  )}
                  <svg
                    className={`w-4 h-4 text-gray-400 transition-transform ${isOpen ? "rotate-180" : ""}`}
                    fill="none" stroke="currentColor" viewBox="0 0 24 24"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </div>
              </button>

              {/* Expanded order details */}
              {isOpen && (
                <div className="border-t border-gray-100 px-5 py-4 bg-gray-50/50">
                  {items.length > 0 ? (
                    <ul className="space-y-3 mb-4">
                      {items.map((item, idx) => {
                        const img = item.product?.image ?? item.image ?? item.thumbnail;
                        const name = item.product?.name ?? item.name ?? item.product_name ?? "Product";
                        const qty = item.quantity ?? 1;
                        const price = item.price ?? item.unit_price;

                        return (
                          <li key={item.id ?? idx} className="flex items-center gap-3">
                            {img ? (
                              <img src={img} alt={name}
                                className="w-12 h-12 rounded-xl object-cover border border-gray-100" />
                            ) : (
                              <div className="w-12 h-12 rounded-xl bg-[#B7CFEB]/10 flex items-center justify-center">
                                <svg className="w-5 h-5 text-[#B7CFEB]/50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                                    d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                                </svg>
                              </div>
                            )}
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-medium text-gray-800 truncate">{name}</p>
                              {item.variant_name && (
                                <p className="text-xs text-gray-400">{item.variant_name}</p>
                              )}
                            </div>
                            <div className="text-end flex-shrink-0">
                              <p className="text-xs text-gray-500" dir="ltr">× {qty}</p>
                              {price != null && (
                                <p className="text-sm font-medium text-gray-800" dir="ltr">
                                  {Number(price).toLocaleString("en-US", {
                                    style: "currency", currency,
                                  })}
                                </p>
                              )}
                            </div>
                          </li>
                        );
                      })}
                    </ul>
                  ) : (
                    <p className="text-sm text-gray-400 mb-4">{tr.noItems}</p>
                  )}

                  {/* Totals */}
                  <div className="border-t border-gray-100 pt-3 space-y-1.5 text-sm">
                    {order.subtotal != null && (
                      <div className="flex justify-between text-gray-500">
                        <span>{tr.subtotal}</span>
                        <span dir="ltr">{Number(order.subtotal).toLocaleString("en-US", { style: "currency", currency })}</span>
                      </div>
                    )}
                    {order.shipping_cost != null && (
                      <div className="flex justify-between text-gray-500">
                        <span>{tr.shipping}</span>
                        <span dir="ltr">{Number(order.shipping_cost).toLocaleString("en-US", { style: "currency", currency })}</span>
                      </div>
                    )}
                    {total != null && (
                      <div className="flex justify-between font-semibold text-gray-900 pt-1 border-t border-gray-100">
                        <span>{tr.total}</span>
                        <span dir="ltr">{Number(total).toLocaleString("en-US", { style: "currency", currency })}</span>
                      </div>
                    )}
                  </div>

                  {/* Shipping address */}
                  {order.shipping_address && (
                    <div className="mt-4 pt-3 border-t border-gray-100">
                      <p className="text-xs font-medium text-gray-400 uppercase tracking-wide mb-1">{tr.shipTo}</p>
                      <p className="text-sm text-gray-600">
                        {order.shipping_address.full_name && <>{order.shipping_address.full_name}, </>}
                        {order.shipping_address.address_line1}
                        {order.shipping_address.city && <>, {order.shipping_address.city}</>}
                        {order.shipping_address.country && <>, {order.shipping_address.country}</>}
                      </p>
                    </div>
                  )}

                  {/* Track shipment link */}
                  {(order.reference_id ?? order.order_number) && (
                    <div className="mt-4 pt-3 border-t border-gray-100">
                      <Link
                        to={lp(`/orders/${encodeURIComponent(order.reference_id ?? order.order_number)}`)}
                        onClick={(e) => e.stopPropagation()}
                        className="inline-flex items-center gap-1.5 text-sm font-medium text-[#B7CFEB] hover:text-[#8aaecc] transition"
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>
                        {tr.track}
                      </Link>
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Pagination */}
      {orders.length > PER_PAGE && (
        <div className="flex items-center justify-center gap-3 mt-8" dir="ltr">
          <button
            onClick={() => { setPage(p => p - 1); setExpanded(null); }}
            disabled={page === 1}
            className="px-4 py-2 text-sm rounded-xl border border-gray-200 text-gray-600 hover:border-[#B7CFEB] hover:text-[#8aaecc] disabled:opacity-30 disabled:pointer-events-none transition"
          >
            {tr.prev}
          </button>

          <span className="text-sm text-gray-500">
            {tr.page} <strong>{page}</strong> {tr.of} <strong>{Math.ceil(orders.length / PER_PAGE)}</strong>
          </span>

          <button
            onClick={() => { setPage(p => p + 1); setExpanded(null); }}
            disabled={page >= Math.ceil(orders.length / PER_PAGE)}
            className="px-4 py-2 text-sm rounded-xl border border-gray-200 text-gray-600 hover:border-[#B7CFEB] hover:text-[#8aaecc] disabled:opacity-30 disabled:pointer-events-none transition"
          >
            {tr.next}
          </button>
        </div>
      )}
    </div>
  );
}

/**
 * OrderTracking.jsx
 *
 * Fetches a Rabat Logistics shipment by reference_id from the URL param
 * and renders a full tracking view: status badge, timeline, addresses,
 * items list, and a link to the external Rabat tracking page.
 *
 * Route: /orders/:referenceId
 */

import { useEffect, useState } from "react";
import { useParams, Link }     from "react-router-dom";
import {
  Package, MapPin, User, Phone, Truck,
  CheckCircle, Clock, ArrowRight, ExternalLink,
  ChevronLeft,
} from "lucide-react";
import { fetchRabatOrder }     from "../services/rabat";
import { useLang }             from "../context/LanguageContext";
import { useLangPath }         from "../hooks/useLangPath";
import Container               from "../components/ui/Container";

/* ─── translations ─────────────────────────────────────────── */
const T = {
  en: {
    title        : "Track Your Order",
    trackingCode : "Tracking Code",
    status       : "Status",
    jobType      : "Service",
    pickup       : "Pickup",
    dropoff      : "Delivery Address",
    driver       : "Driver",
    items        : "Package Contents",
    qty          : "Qty",
    unitPrice    : "Unit Price",
    timeline     : "Order Timeline",
    trackExternal: "Track on Rabat Logistics",
    back         : "Back",
    loading      : "Loading order…",
    notFound     : "Order not found.",
    errorPrefix  : "Could not load order",
    noDriver     : "Not assigned yet",
    cod          : "Cash on Delivery",
    jobTypes     : {
      same_day_delivery : "Same-Day Delivery",
      next_day_delivery : "Next-Day Delivery",
      scheduled         : "Scheduled",
    },
  },
  ar: {
    title        : "تتبع طلبك",
    trackingCode : "رمز التتبع",
    status       : "الحالة",
    jobType      : "نوع الخدمة",
    pickup       : "نقطة الاستلام",
    dropoff      : "عنوان التسليم",
    driver       : "السائق",
    items        : "محتويات الطرد",
    qty          : "الكمية",
    unitPrice    : "سعر الوحدة",
    timeline     : "سجل الحالات",
    trackExternal: "تتبع عبر ربط لوجستكس",
    back         : "رجوع",
    loading      : "جارٍ تحميل الطلب…",
    notFound     : "الطلب غير موجود.",
    errorPrefix  : "تعذّر تحميل الطلب",
    noDriver     : "لم يُسند بعد",
    cod          : "الدفع عند الاستلام",
    jobTypes     : {
      same_day_delivery : "توصيل في نفس اليوم",
      next_day_delivery : "توصيل في اليوم التالي",
      scheduled         : "توصيل مجدوَل",
    },
  },
};

/* ─── status config ─────────────────────────────────────────── */
const STATUS_CFG = {
  new                     : { color: "bg-gray-100 text-gray-700",    dot: "bg-gray-400"    },
  assigning               : { color: "bg-blue-50 text-blue-700",     dot: "bg-blue-400"    },
  waiting_manual_assignment: { color: "bg-amber-50 text-amber-700",  dot: "bg-amber-400"   },
  accepted                : { color: "bg-indigo-50 text-indigo-700", dot: "bg-indigo-400"  },
  picked_up               : { color: "bg-purple-50 text-purple-700", dot: "bg-purple-400"  },
  delivering              : { color: "bg-orange-50 text-orange-700", dot: "bg-orange-400"  },
  delivered               : { color: "bg-green-50 text-green-700",   dot: "bg-green-500"   },
  completed               : { color: "bg-green-100 text-green-800",  dot: "bg-green-600"   },
  cancelled               : { color: "bg-red-50 text-red-600",       dot: "bg-red-400"     },
  default                 : { color: "bg-gray-100 text-gray-600",    dot: "bg-gray-300"    },
};

function statusCfg(s) {
  return STATUS_CFG[s] ?? STATUS_CFG.default;
}

function formatDate(dateStr, lang) {
  if (!dateStr) return "—";
  return new Date(dateStr).toLocaleString(lang === "ar" ? "ar-SA" : "en-US", {
    year: "numeric", month: "short", day: "numeric",
    hour: "2-digit", minute: "2-digit",
  });
}

/* ─── sub-components ────────────────────────────────────────── */
function Card({ children, className = "" }) {
  return (
    <div className={`bg-white rounded-2xl border border-gray-100 p-5 shadow-sm ${className}`}>
      {children}
    </div>
  );
}

function CardLabel({ icon: Icon, label }) {
  return (
    <div className="flex items-center gap-2 mb-3">
      {Icon && <Icon size={15} className="text-[#B7CFEB]" />}
      <span className="text-xs font-semibold uppercase tracking-wide text-gray-400">{label}</span>
    </div>
  );
}

/* ─── main component ────────────────────────────────────────── */
export default function OrderTracking() {
  const { referenceId }         = useParams();
  const { lang }                = useLang();
  const lp                      = useLangPath();
  const tr                      = T[lang] ?? T.ar;
  const isRtl                   = lang === "ar";

  const [order,   setOrder]   = useState(null);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState("");

  useEffect(() => {
    if (!referenceId) return;
    setLoading(true);
    setError("");

    // Try the referenceId as-is first; if Rabat returns 404, retry with STORE-ORD- prefix
    fetchRabatOrder(referenceId)
      .then(setOrder)
      .catch((err) => {
        // If not found and doesn't already have the prefix, try adding it
        if (
          err.status === 404 &&
          !referenceId.startsWith("STORE-ORD-")
        ) {
          return fetchRabatOrder(`STORE-ORD-${referenceId}`).then(setOrder);
        }
        throw err;
      })
      .catch((err) => setError(err.message || tr.errorPrefix))
      .finally(() => setLoading(false));
  }, [referenceId]);

  /* ── loading ── */
  if (loading) {
    return (
      <main id="main-content" tabIndex={-1}>
        <section className="min-h-[60vh] flex items-center justify-center">
          <div className="text-center">
            <div className="w-10 h-10 border-4 border-[#B7CFEB]/30 border-t-[#B7CFEB] rounded-full animate-spin mx-auto mb-4" />
            <p className="text-sm text-gray-400">{tr.loading}</p>
          </div>
        </section>
      </main>
    );
  }

  /* ── error ── */
  if (error || !order) {
    return (
      <main id="main-content" tabIndex={-1}>
        <section className="min-h-[60vh] flex items-center justify-center">
          <div className="text-center px-4">
            <Package size={48} className="mx-auto mb-4 text-gray-300" />
            <p className="text-gray-500 mb-6">{error || tr.notFound}</p>
            <Link
              to={lp("/account?tab=orders")}
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#B7CFEB] text-white rounded-xl text-sm font-medium hover:bg-[#8aaecc] transition"
            >
              {isRtl ? <ArrowRight size={14} /> : <ChevronLeft size={14} />}
              {tr.back}
            </Link>
          </div>
        </section>
      </main>
    );
  }

  const cfg = statusCfg(order.status);

  return (
    <main id="main-content" tabIndex={-1}>
      <section className="py-10 md:py-16 bg-gray-50/40 min-h-screen">
        <Container>

          {/* ── back nav ── */}
          <Link
            to={lp("/account?tab=orders")}
            className="inline-flex items-center gap-1.5 text-sm text-gray-400 hover:text-gray-700 transition mb-6"
          >
            {isRtl
              ? <><span>{tr.back}</span><ArrowRight size={14} /></>
              : <><ChevronLeft size={14} /><span>{tr.back}</span></>
            }
          </Link>

          {/* ── page title + status ── */}
          <div className="flex flex-wrap items-start justify-between gap-3 mb-7">
            <div>
              <h1 className="font-serif text-2xl font-semibold text-gray-900 mb-1">{tr.title}</h1>
              <p className="text-sm text-gray-400 font-mono">{order.reference_id}</p>
            </div>
            <span className={`inline-flex items-center gap-1.5 text-sm font-semibold px-3 py-1.5 rounded-full ${cfg.color}`}>
              <span className={`w-2 h-2 rounded-full ${cfg.dot}`} />
              {order.status_label || order.status}
            </span>
          </div>

          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">

            {/* ── tracking code card ── */}
            <Card className="md:col-span-2 lg:col-span-3">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-[#B7CFEB]/10 rounded-xl flex items-center justify-center flex-shrink-0">
                    <Truck size={22} className="text-[#B7CFEB]" />
                  </div>
                  <div>
                    <p className="text-xs text-gray-400 mb-0.5">{tr.trackingCode}</p>
                    <p className="font-mono font-bold text-gray-900 text-lg">{order.tracking_code ?? "—"}</p>
                    <p className="text-xs text-gray-400 mt-0.5">
                      {tr.jobType}: {tr.jobTypes[order.job_type] ?? order.job_type ?? "—"}
                    </p>
                  </div>
                </div>

                {order.tracking_url && (
                  <a
                    href={order.tracking_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#B7CFEB] hover:bg-[#8aaecc] text-white rounded-xl text-sm font-medium transition"
                  >
                    <ExternalLink size={14} />
                    {tr.trackExternal}
                  </a>
                )}
              </div>
            </Card>

            {/* ── pickup ── */}
            {order.pickup && (
              <Card>
                <CardLabel icon={MapPin} label={tr.pickup} />
                <p className="text-sm font-semibold text-gray-800">{order.pickup.name}</p>
                {order.pickup.phone && <p className="text-xs text-gray-500 mt-0.5">{order.pickup.phone}</p>}
                {order.pickup.address && <p className="text-xs text-gray-500 mt-1 leading-relaxed">{order.pickup.address}</p>}
              </Card>
            )}

            {/* ── dropoff ── */}
            {order.dropoff && (
              <Card>
                <CardLabel icon={MapPin} label={tr.dropoff} />
                <p className="text-sm font-semibold text-gray-800">{order.dropoff.name}</p>
                {order.dropoff.phone && <p className="text-xs text-gray-500 mt-0.5">{order.dropoff.phone}</p>}
                {order.dropoff.address && <p className="text-xs text-gray-500 mt-1 leading-relaxed">{order.dropoff.address}</p>}
                {order.dropoff.district && <p className="text-xs text-gray-400 mt-0.5">{order.dropoff.district}</p>}
              </Card>
            )}

            {/* ── driver ── */}
            <Card>
              <CardLabel icon={User} label={tr.driver} />
              {order.driver ? (
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 bg-[#B7CFEB]/10 rounded-full flex items-center justify-center flex-shrink-0">
                    <User size={16} className="text-[#B7CFEB]" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-gray-800">{order.driver.name ?? order.driver}</p>
                    {order.driver.phone && (
                      <a href={`tel:${order.driver.phone}`}
                        className="text-xs text-[#B7CFEB] hover:underline flex items-center gap-1 mt-0.5">
                        <Phone size={11} /> {order.driver.phone}
                      </a>
                    )}
                  </div>
                </div>
              ) : (
                <p className="text-sm text-gray-400">{tr.noDriver}</p>
              )}
            </Card>

            {/* ── items ── */}
            {order.items?.length > 0 && (
              <Card className="md:col-span-2">
                <CardLabel icon={Package} label={tr.items} />
                <ul className="space-y-2.5">
                  {order.items.map((item, i) => (
                    <li key={i} className="flex items-center justify-between gap-3 text-sm">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="w-5 h-5 rounded-full bg-[#B7CFEB]/10 text-[#B7CFEB] text-[10px] font-bold flex items-center justify-center flex-shrink-0">
                          {item.quantity}
                        </span>
                        <span className="text-gray-800 truncate">{item.name}</span>
                      </div>
                      {item.unit_price != null && (
                        <span className="text-gray-500 flex-shrink-0">
                          {Number(item.unit_price).toLocaleString("en-US", {
                            style: "currency",
                            currency: order.cod?.currency ?? "SAR",
                            minimumFractionDigits: 0,
                          })}
                        </span>
                      )}
                    </li>
                  ))}
                </ul>

                {/* COD row */}
                {order.cod?.amount != null && (
                  <div className="mt-3 pt-3 border-t border-gray-100 flex justify-between text-sm">
                    <span className="text-gray-400">{tr.cod}</span>
                    <span className="font-semibold text-gray-800">
                      {Number(order.cod.amount).toLocaleString("en-US", {
                        style: "currency",
                        currency: order.cod.currency ?? "SAR",
                        minimumFractionDigits: 0,
                      })}
                    </span>
                  </div>
                )}
              </Card>
            )}

            {/* ── timeline ── */}
            {order.timeline?.length > 0 && (
              <Card className="md:col-span-2 lg:col-span-3">
                <CardLabel icon={Clock} label={tr.timeline} />
                <ol className="relative border-s border-gray-200 ms-2 space-y-5">
                  {[...order.timeline].reverse().map((step, i) => {
                    const isCurrent = i === 0;
                    const sCfg = statusCfg(step.to_status);
                    return (
                      <li key={i} className="ms-4">
                        <span className={`absolute -start-1.5 mt-1 w-3 h-3 rounded-full border-2 border-white ${sCfg.dot}`} />
                        <div className="flex flex-wrap items-center gap-2">
                          <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${sCfg.color}`}>
                            {step.to_status?.replace(/_/g, " ")}
                          </span>
                          {isCurrent && (
                            <span className="text-[10px] font-semibold text-green-600 bg-green-50 px-1.5 py-0.5 rounded-full">
                              ● {lang === "ar" ? "الحالة الحالية" : "Current"}
                            </span>
                          )}
                        </div>
                        <time className="text-xs text-gray-400 mt-0.5 block">
                          {formatDate(step.created_at, lang)}
                        </time>
                        {step.actor && (
                          <p className="text-xs text-gray-400 mt-0.5">{step.actor}</p>
                        )}
                        {step.notes && (
                          <p className="text-xs text-gray-500 mt-1">{step.notes}</p>
                        )}
                      </li>
                    );
                  })}
                </ol>
              </Card>
            )}

          </div>
        </Container>
      </section>
    </main>
  );
}

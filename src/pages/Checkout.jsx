import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { CheckCircle, MapPin, ChevronRight, ShoppingBag, LocateFixed, Loader2, AlertTriangle } from "lucide-react";
import Container       from "../components/ui/Container";
import { useCart }     from "../context/CartContext";
import { useCurrency } from "../context/CurrencyContext";
import { useAuth }     from "../context/AuthContext";
import { useLang }     from "../context/LanguageContext";
import { useLangPath } from "../hooks/useLangPath";
import { createOrder } from "../services/orders";
import { fetchCountries, fetchCities } from "../services/geo";
import Price           from "../components/ui/Price";
import MapPicker       from "../components/ui/MapPicker";

const T = {
  ar: {
    cart: "السلة",
    checkout: "إتمام الطلب",
    loginPrompt: "سجّل دخولك",
    loginSuffix: " لتتبع طلبك بسهولة.",
    deliveryAddress: "عنوان التوصيل",
    useMyLocation: "استخدم موقعي",
    locating: "جارٍ التحديد…",
    firstName: "الاسم الأول",
    lastName: "الاسم الأخير",
    phone: "رقم الجوال",
    email: "البريد الإلكتروني",
    country: "الدولة",
    countryPlaceholder: "-- اختر الدولة --",
    street: "عنوان الشارع",
    streetPlaceholder: "مثال: شارع الملك فهد، العليا",
    addressLine2: "تفاصيل إضافية (شقة، دور، مكتب…)",
    addressLine2Placeholder: "مثال: مبنى 4B، مكتب 12",
    city: "المدينة",
    cityPlaceholder: "-- اختر المدينة --",
    cityTextPlaceholder: "الرياض",
    region: "المنطقة / المحافظة",
    regionPlaceholder: "منطقة الرياض",
    paymentMethod: "طريقة الدفع",
    cod: "الدفع عند الاستلام",
    codDesc: "ادفع عند وصول طلبك",
    selected: "محدد",
    notes: "ملاحظات الطلب (اختياري)",
    notesPlaceholder: "أي تعليمات خاصة بطلبك…",
    orderSummary: "ملخص الطلب",
    subtotal: "المجموع الفرعي",
    discount: "خصم",
    shipping: "الشحن",
    free: "مجاني",
    total: "الإجمالي",
    placeOrder: "تأكيد الطلب",
    placing: "جارٍ تأكيد الطلب…",
    backToCart: "← العودة للسلة",
    successTitle: "تم تأكيد طلبك",
    successThanks: "شكراً على ثقتك بنا. سيصلك طلبك قريباً.",
    orderNumber: "رقم الطلب",
    trackOrder: "تتبع الطلب",
    continueShopping: "متابعة التسوق",
    trackShipment: "تتبع الشحنة",
    trackingCode: "رمز التتبع",
    trackBtn: "تتبع الشحنة",
    geoSuccess: "تم تحديد عنوانك تلقائياً ✓",
    geoWarn: "تم تحديد إحداثياتك لكن تعذّر جلب العنوان. راجع الحقول يدوياً.",
    geoDenied: "رفضت إذن الموقع. فعّله من الإعدادات ثم حاول مجدداً.",
    geoUnavail: "تعذّر تحديد موقعك. تحقق من الاتصال.",
    geoTimeout: "انتهت مهلة تحديد الموقع. حاول مجدداً.",
    geoFail: "تعذّر تحديد الموقع.",
    geoUnsupported: "متصفحك لا يدعم تحديد الموقع.",
    orderError: "تعذّر إتمام الطلب.",
    orderException: "حدث خطأ. حاول مجدداً.",
  },
  en: {
    cart: "Cart",
    checkout: "Checkout",
    loginPrompt: "Sign in",
    loginSuffix: " to track your order easily.",
    deliveryAddress: "Delivery Address",
    useMyLocation: "Use My Location",
    locating: "Locating…",
    firstName: "First Name",
    lastName: "Last Name",
    phone: "Phone Number",
    email: "Email Address",
    country: "Country",
    countryPlaceholder: "-- Select Country --",
    street: "Street Address",
    streetPlaceholder: "e.g. King Fahd Road, Al Olaya",
    addressLine2: "Additional Details (Apt, Floor, Office…)",
    addressLine2Placeholder: "e.g. Building 4B, Office 12",
    city: "City",
    cityPlaceholder: "-- Select City --",
    cityTextPlaceholder: "Riyadh",
    region: "Region / Province",
    regionPlaceholder: "Riyadh Region",
    paymentMethod: "Payment Method",
    cod: "Cash on Delivery",
    codDesc: "Pay when your order arrives",
    selected: "Selected",
    notes: "Order Notes (optional)",
    notesPlaceholder: "Any special instructions for your order…",
    orderSummary: "Order Summary",
    subtotal: "Subtotal",
    discount: "Discount",
    shipping: "Shipping",
    free: "Free",
    total: "Total",
    placeOrder: "Place Order",
    placing: "Placing Order…",
    backToCart: "← Back to Cart",
    successTitle: "Order Confirmed",
    successThanks: "Thank you for your order. It will be on its way soon.",
    orderNumber: "Order Number",
    trackOrder: "Track Order",
    continueShopping: "Continue Shopping",
    trackShipment: "Track Shipment",
    trackingCode: "Tracking Code",
    trackBtn: "Track Shipment",
    geoSuccess: "Your address was set automatically ✓",
    geoWarn: "Coordinates confirmed but address lookup failed. Please review fields manually.",
    geoDenied: "Location permission denied. Enable it in settings and try again.",
    geoUnavail: "Could not determine your location. Check your connection.",
    geoTimeout: "Location request timed out. Please try again.",
    geoFail: "Could not determine location.",
    geoUnsupported: "Your browser does not support geolocation.",
    orderError: "Could not place the order.",
    orderException: "An error occurred. Please try again.",
  },
};

const NOMINATIM = "https://nominatim.openstreetmap.org/reverse?format=json&addressdetails=1";

function normalizeCityName(value = "") {
  return String(value)
    .trim()
    .toLowerCase()
    .replace(/[\u064B-\u065F\u0670]/g, "")
    .replace(/^مدينة\s+/u, "")
    .replace(/^محافظة\s+/u, "")
    .replace(/\s+/g, " ");
}

function matchCityOption(cities, rawValue) {
  const raw = String(rawValue || "").trim();
  if (!raw || !Array.isArray(cities) || cities.length === 0) return "";
  const exact = cities.find((c) => String(c?.name || "").trim() === raw);
  if (exact) return exact.name;
  const normalized = normalizeCityName(raw);
  if (!normalized) return "";
  const normalizedExact = cities.find((c) => normalizeCityName(c?.name) === normalized);
  if (normalizedExact) return normalizedExact.name;
  const partial = cities.find((c) => {
    const n = normalizeCityName(c?.name);
    return n && (n.includes(normalized) || normalized.includes(n));
  });
  return partial?.name || "";
}

const EMPTY_FORM = {
  first_name: "", last_name: "", phone: "", email: "",
  country_id: "", street_address: "", address_line_2: "",
  city: "", state: "", notes: "",
};

function Field({ label, name, value, onChange, required, placeholder, type = "text" }) {
  return (
    <div>
      <label className="block text-xs font-medium text-gray-600 mb-1">
        {label}{required && <span className="text-red-400 ml-0.5">*</span>}
      </label>
      <input
        type={type} name={name} value={value} onChange={onChange}
        required={required} placeholder={placeholder}
        className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm
          focus:outline-none focus:ring-2 focus:ring-[#C08666]/40 focus:border-[#C08666] transition bg-white"
      />
    </div>
  );
}

export default function Checkout() {
  const { items, subtotal, total, discount, clearCart, loading: cartLoading } = useCart();
  const { formatPrice, currency } = useCurrency();
  const { user, isLoggedIn, setShowLogin } = useAuth();
  const { lang } = useLang();
  const lp = useLangPath();
  const tr = T[lang] ?? T.ar;
  const navigate = useNavigate();

  /* countries */
  const [countries,     setCountries]     = useState([]);
  const [countriesLoad, setCountriesLoad] = useState(true);
  useEffect(() => {
    fetchCountries().then(setCountries).catch(() => {}).finally(() => setCountriesLoad(false));
  }, []);

  /* form */
  const [form, setForm] = useState(() => ({
    ...EMPTY_FORM,
    first_name: user?.first_name ?? user?.name?.split(" ")[0] ?? "",
    last_name:  user?.last_name  ?? user?.name?.split(" ").slice(1).join(" ") ?? "",
    phone:      user?.phone  ?? "",
    email:      user?.email  ?? "",
  }));

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((p) => ({
      ...p,
      [name]: value,
      // Reset city when country changes so stale value isn't sent
      ...(name === "country_id" ? { city: "" } : {}),
    }));
  }

  /* cities — loaded when country_id changes (must be after form is declared) */
  const [cities,     setCities]     = useState([]);
  const [citiesLoad, setCitiesLoad] = useState(false);
  useEffect(() => {
    if (!form.country_id) { setCities([]); return; }
    setCitiesLoad(true);
    fetchCities(form.country_id)
      .then(setCities)
      .catch(() => setCities([]))
      .finally(() => setCitiesLoad(false));
  }, [form.country_id]);

  // When cities load, reconcile geo-filled city text with an available option.
  useEffect(() => {
    if (!form.city || cities.length === 0) return;
    const matchedName = matchCityOption(cities, form.city);
    if (matchedName && matchedName !== form.city) {
      setForm((p) => (p.city === form.city ? { ...p, city: matchedName } : p));
    }
  }, [cities, form.city]);

  /* geolocation */
  const [locating,      setLocating]      = useState(false);
  const [geoMsg,        setGeoMsg]        = useState(null);
  // geoLocation stores confirmed lat/lng + map_desc + district when user picks location
  const [geoLocation,   setGeoLocation]   = useState(null); // { lat, lng, map_desc, district }
  const [freeCountry,   setFreeCountry]   = useState(""); // country name when not in list
  const [showMap,       setShowMap]       = useState(false);

  async function handleLocate() {
    setGeoMsg(null);
    if (!("geolocation" in navigator)) {
      setGeoMsg({ type: "error", text: tr.geoUnsupported });
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude: lat, longitude: lon } = pos.coords;
        try {
          const siteLang = localStorage.getItem("site_lang") || "ar";
          const q = `&lat=${lat}&lon=${lon}`;

          // All 3 zoom levels forced Arabic so street + city + state always come back in Arabic
          const [dStreet, dCity, dRegion] = await Promise.all([
            fetch(`${NOMINATIM}${q}&zoom=14`, { headers: { "Accept-Language": "ar" } }).then(r => r.json()),
            fetch(`${NOMINATIM}${q}&zoom=10`, { headers: { "Accept-Language": "ar" } }).then(r => r.json()),
            fetch(`${NOMINATIM}${q}&zoom=5`,  { headers: { "Accept-Language": "ar" } }).then(r => r.json()),
          ]);

          const get = (obj, ...keys) => { for (const k of keys) if (obj?.[k]) return obj[k]; return ""; };
          const aS = dStreet.address || {};
          const aC = dCity.address   || {};
          const aR = dRegion.address  || {};

          // Street: road + house number only — never fall back to town/village (those go to city)
          const house = get(aS, "house_number");
          const road  = get(aS, "road", "pedestrian", "footway", "path", "street", "residential");
          const streetFill = [road, house].filter(Boolean).join("، ").trim()
            || get(aS, "neighbourhood", "quarter", "suburb")
            || "";

          // City: zoom=10 is best for Arab countries (gives city/town level)
          const cityFill =
            get(aC, "city", "town", "county", "municipality") ||
            get(aS, "city", "town", "municipality") ||
            get(aR, "city", "town") ||
            "";

          // State/Region
          const stateFill =
            get(aS, "state", "governorate", "region") ||
            get(aR, "state", "governorate", "region", "county") ||
            get(aC, "state", "governorate") ||
            "";

          // District: neighbourhood / suburb (for map_desc only)
          const districtFill = get(aS, "suburb", "neighbourhood", "quarter", "city_district") || "";

          // Build map_desc: "حي X - شارع Y" or display_name fallback
          const mapDescParts = [
            districtFill ? `حي ${districtFill}` : "",
            road         ? `شارع ${road}`        : "",
            house        ? `رقم ${house}`        : "",
          ].filter(Boolean);
          const mapDesc = mapDescParts.join(" - ") || (dStreet.display_name || "").split(",").slice(0, 2).join(",").trim();

          // match country by name
          const detectedCountryAr = aC.country || aR.country || aS.country || "";
          const detectedName = detectedCountryAr.toLowerCase().trim();
          const matched = countries.find((c) => {
            const n = (c.name || "").toLowerCase().trim();
            return n === detectedName || detectedName.includes(n) || n.includes(detectedName);
          });

          // Store confirmed geo data (lat/lng/map_desc/district) — sent to API on order
          setGeoLocation({ lat, lng: lon, map_desc: mapDesc, district: districtFill });
          setGeoMsg({ type: "success", text: tr.geoSuccess });

          if (matched) {
            setFreeCountry("");
            setForm((p) => ({
              ...p,
              street_address: streetFill || p.street_address,
              city:           cityFill   || p.city,
              state:          stateFill  || p.state,
              country_id:     String(matched.id),
            }));
          } else {
            // Store the Arabic country name as free text
            setFreeCountry(detectedCountryAr || detectedName);
            setForm((p) => ({
              ...p,
              street_address: streetFill || p.street_address,
              city:           cityFill   || p.city,
              state:          stateFill  || p.state,
              country_id:     "",
            }));
          }
        } catch {
          // coords confirmed even if reverse geocoding fails
          setGeoLocation({ lat, lng: lon, map_desc: "", district: "" });
          setGeoMsg({ type: "warn", text: tr.geoWarn });
        } finally {
          setLocating(false);
        }
      },
      (err) => {
        setLocating(false);
        if (err.code === 1)      setGeoMsg({ type: "error", text: tr.geoDenied });
        else if (err.code === 2) setGeoMsg({ type: "error", text: tr.geoUnavail });
        else if (err.code === 3) setGeoMsg({ type: "error", text: tr.geoTimeout });
        else                     setGeoMsg({ type: "error", text: tr.geoFail });
      },
      { enableHighAccuracy: true, timeout: 12000, maximumAge: 0 }
    );
  }

  function handleMapSelect({ streetFill, cityFill, stateFill, district, country, lat, lon }) {
    const matched = countries.find((c) => {
      const n = (c.name || "").toLowerCase().trim();
      const d = country.toLowerCase().trim();
      return n === d || d.includes(n) || n.includes(d);
    });
    setGeoLocation({ lat, lng: lon, map_desc: streetFill, district });
    setGeoMsg({ type: "success", text: tr.geoSuccess });
    setForm((p) => ({
      ...p,
      street_address: streetFill || p.street_address,
      city:           cityFill   || p.city,
      state:          stateFill  || p.state,
      country_id:     matched ? String(matched.id) : "",
    }));
    if (matched) setFreeCountry("");
    else if (country) setFreeCountry(country);
  }

  /* order */
  const [orderSuccess, setOrderSuccess] = useState(null);
  const [placing,    setPlacing]    = useState(false);
  const [orderError, setOrderError] = useState("");
  const [payMethod,  setPayMethod]  = useState("cod");

  useEffect(() => {
    if (!cartLoading && items.length === 0 && !orderSuccess) navigate(lp("/cart"), { replace: true });
  }, [cartLoading, items.length, orderSuccess, navigate]);

  async function handlePlaceOrder() {
    if (!isLoggedIn) { setShowLogin(true); return; }
    setPlacing(true);
    setOrderError("");
    try {
      const payload = {
        payment_method: payMethod,
        notes:          form.notes || undefined,
        first_name:     form.first_name    || user?.first_name || user?.name?.split(" ")[0] || "Guest",
        last_name:      form.last_name     || user?.last_name  || "",
        phone:          form.phone         || user?.phone      || "",
        email:          form.email         || user?.email      || "",
        street_address: form.street_address,
        address_line_2: form.address_line_2 || undefined,
        city:           form.city,
        state:          form.state         || undefined,
      };

      if (geoLocation?.lat && geoLocation?.lng) {
        // User confirmed their location → send lat/lng + map_desc + district
        payload.lat      = geoLocation.lat;
        payload.lng      = geoLocation.lng;
        payload.map_desc = geoLocation.map_desc || undefined;
        payload.district = geoLocation.district || undefined;
        // Also send country_id if available (extra context for the backend)
        if (form.country_id) payload.country_id = Number(form.country_id);
      } else {
        // No location chosen → send country_id (or free-text country name)
        if (form.country_id) {
          payload.country_id = Number(form.country_id);
        } else if (freeCountry) {
          payload.country = freeCountry;
        }
      }

      const json = await createOrder({
        ...payload,
        // Rabat Logistics extras (stripped before sending to store API)
        _items   : items.map((i) => ({ name: i.name, quantity: i.quantity, price: i.price })),
        _currency: currency,
      });
      if (json?.status) { clearCart(); setOrderSuccess(json.data ?? json); }
      else setOrderError(json?.message || tr.orderError);
    } catch (err) {
      setOrderError(err.apiBody?.message || err.message || tr.orderException);
    } finally {
      setPlacing(false);
    }
  }

  const orderTotal = total || subtotal;

  /* success */
  if (orderSuccess) {
    const orderNum    = orderSuccess.order_number ?? orderSuccess.id ?? "—";
    const trackingUrl = orderSuccess.tracking_url ?? null;
    const trackingCode= orderSuccess.tracking_code ?? null;
    const storeId     = orderSuccess.id ?? orderSuccess.order_number ?? null;
    const referenceId = orderSuccess.reference_id ?? (storeId ? `STORE-ORD-${storeId}` : null);
    return (
      <main id="main-content" tabIndex={-1}>
        <section className="min-h-screen bg-gray-50/40 flex items-center py-16">
          <Container>
            <div className="max-w-lg mx-auto">

              {/* top check */}
              <div className="flex justify-center mb-8">
                <div className="w-16 h-16 rounded-full flex items-center justify-center" style={{ backgroundColor: "rgba(183,207,235,0.2)" }}>
                  <CheckCircle size={32} style={{ color: "#B7CFEB" }} strokeWidth={1.5} />
                </div>
              </div>

              {/* heading */}
              <div className="text-center mb-8">
                <h1 className="font-serif text-2xl font-semibold text-gray-900 mb-2">{tr.successTitle}</h1>
                <p className="text-gray-400 text-sm">{tr.successThanks}</p>
              </div>

              {/* order number */}
              <div className="bg-white border border-gray-100 rounded-2xl divide-y divide-gray-100 mb-5">
                <div className="flex items-center justify-between px-5 py-4">
                  <span className="text-sm text-gray-400">{tr.orderNumber}</span>
                  <span className="text-sm font-semibold text-gray-800 font-mono tracking-wide">#{orderNum}</span>
                </div>

                {/* tracking code row — shown only when available */}
                {trackingCode && (
                  <div className="flex items-center justify-between px-5 py-4">
                    <span className="text-sm text-gray-400">{tr.trackingCode}</span>
                    <span className="text-sm font-semibold text-gray-800 font-mono tracking-widest">{trackingCode}</span>
                  </div>
                )}
              </div>

              {/* actions */}
              <div className="flex flex-col sm:flex-row gap-3">
                <Link
                  to={referenceId ? `/orders/${encodeURIComponent(referenceId)}` : "/account?tab=orders"}
                  className="flex-1 text-center py-3 text-gray-900 rounded-xl text-sm font-medium transition"
                  style={{ backgroundColor: "#B7CFEB" }}
                >
                  {trackingUrl ? tr.trackShipment : tr.trackOrder}
                </Link>
                <Link
                  to={lp("/")}
                  className="flex-1 text-center py-3 border border-gray-200 rounded-xl text-sm font-medium text-gray-600 hover:bg-gray-50 transition"
                >
                  {tr.continueShopping}
                </Link>
              </div>

            </div>
          </Container>
        </section>
      </main>
    );
  }

  const geoStyle = {
    success: "bg-green-50 border-green-200 text-green-800",
    warn:    "bg-amber-50 border-amber-200 text-amber-800",
    error:   "bg-red-50 border-red-200 text-red-700",
  };

  return (
    <main id="main-content" tabIndex={-1}>
      <section className="py-10 md:py-16 bg-gray-50/40 min-h-screen">
        <Container>
          <nav className="flex items-center gap-1.5 text-xs text-gray-400 mb-8">
            <Link to={lp("/cart")} className="hover:text-gray-600">{tr.cart}</Link>
            <ChevronRight size={12} />
            <span className="text-gray-700 font-medium">{tr.checkout}</span>
          </nav>

          <div className="flex flex-col lg:flex-row gap-8 items-start">

            {/* LEFT */}
            <div className="flex-1 space-y-6">

              {!isLoggedIn && (
                <div className="bg-amber-50 border border-amber-200 rounded-2xl px-5 py-4 text-sm text-amber-800">
                  <button onClick={() => setShowLogin(true)} className="font-semibold hover:underline">{tr.loginPrompt}</button>{tr.loginSuffix}
                </div>
              )}

              <div className="bg-white rounded-2xl border border-gray-100 p-6">
                {/* header */}
                <div className="flex items-center justify-between mb-5">
                  <h2 className="font-semibold text-gray-900 flex items-center gap-2">
                    <MapPin size={16} className="text-[#C08666]" /> {tr.deliveryAddress}
                  </h2>
                  <div className="flex items-center gap-2">
                    <button
                      type="button" onClick={handleLocate} disabled={locating}
                      className="flex items-center gap-1.5 text-xs font-medium text-[#C08666] hover:text-[#9a6340]
                        border border-[#C08666]/30 hover:border-[#C08666]/60 rounded-lg px-3 py-1.5 transition disabled:opacity-50"
                    >
                      {locating
                        ? <><Loader2 size={13} className="animate-spin" /> {tr.locating}</>
                        : <><LocateFixed size={13} /> {tr.useMyLocation}</>}
                    </button>
                    <button
                      type="button" onClick={() => setShowMap(true)}
                      className="flex items-center gap-1.5 text-xs font-medium text-[#C08666] hover:text-[#9a6340]
                        border border-[#C08666]/30 hover:border-[#C08666]/60 rounded-lg px-3 py-1.5 transition"
                    >
                      <MapPin size={13} /> {lang === "ar" ? "حدد على الخريطة" : "Pick on Map"}
                    </button>
                  </div>
                </div>

                {/* geo message */}
                {geoMsg && (
                  <div className={`flex items-start gap-2 rounded-xl border px-4 py-3 mb-4 text-sm ${geoStyle[geoMsg.type]}`}>
                    {geoMsg.type === "success"
                      ? <CheckCircle size={16} className="shrink-0 mt-0.5" />
                      : <AlertTriangle size={16} className="shrink-0 mt-0.5" />}
                    <span>{geoMsg.text}</span>
                  </div>
                )}

                <div className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <Field label={tr.firstName}  name="first_name" value={form.first_name} onChange={handleChange} required />
                    <Field label={tr.lastName} name="last_name"  value={form.last_name}  onChange={handleChange} required />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <Field label={tr.phone} name="phone" value={form.phone} onChange={handleChange} required placeholder="+966 5x xxx xxxx" type="tel" />
                    <Field label={tr.email} name="email" value={form.email} onChange={handleChange} placeholder="example@mail.com" type="email" />
                  </div>

                  {/* country */}
                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1">{tr.country} <span className="text-red-400">*</span></label>
                    {countriesLoad
                      ? <div className="h-10 bg-gray-100 rounded-xl animate-pulse" />
                      : freeCountry
                      ? (
                        <div className="relative">
                          <input
                            type="text"
                            value={freeCountry}
                            onChange={(e) => setFreeCountry(e.target.value)}
                            className="w-full border border-[#C08666]/40 rounded-xl px-3.5 py-2.5 text-sm
                              focus:outline-none focus:ring-2 focus:ring-[#C08666]/40 bg-white"
                          />
                          <button
                            type="button"
                            onClick={() => setFreeCountry("")}
                            className="absolute end-2.5 top-1/2 -translate-y-1/2 text-xs text-gray-400 hover:text-gray-600"
                          >
                            ✕
                          </button>
                        </div>
                      )
                      : (
                        <select name="country_id" value={form.country_id} onChange={handleChange} required
                          className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm
                            focus:outline-none focus:ring-2 focus:ring-[#C08666]/40 focus:border-[#C08666] transition bg-white appearance-none">
                          <option value="">{tr.countryPlaceholder}</option>
                          {countries.map((c) => (
                            <option key={c.id} value={c.id}>{c.name}{c.code ? ` (${c.code})` : ""}</option>
                          ))}
                        </select>
                      )
                    }
                  </div>

                  <Field label={tr.street} name="street_address" value={form.street_address} onChange={handleChange} required placeholder={tr.streetPlaceholder} />
                  <Field label={tr.addressLine2} name="address_line_2" value={form.address_line_2} onChange={handleChange} placeholder={tr.addressLine2Placeholder} />

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {/* City — dropdown if API returns cities, text input otherwise */}
                    <div>
                      <label className="block text-xs font-medium text-gray-600 mb-1">
                        {tr.city} <span className="text-red-400">*</span>
                      </label>
                      {citiesLoad ? (
                        <div className="h-10 bg-gray-100 rounded-xl animate-pulse" />
                      ) : cities.length > 0 ? (
                        <select
                          name="city"
                          value={form.city}
                          onChange={handleChange}
                          required
                          className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm
                            focus:outline-none focus:ring-2 focus:ring-[#C08666]/40 focus:border-[#C08666] transition bg-white appearance-none"
                        >
                          <option value="">{tr.cityPlaceholder}</option>
                          {form.city && !cities.some((c) => c.name === form.city) && (
                            <option value={form.city}>{form.city}</option>
                          )}
                          {cities.map((c) => (
                            <option key={c.id ?? c.name} value={c.name}>{c.name}</option>
                          ))}
                        </select>
                      ) : (
                        <input
                          type="text"
                          name="city"
                          value={form.city}
                          onChange={handleChange}
                          required
                          placeholder={tr.cityTextPlaceholder}
                          className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm
                            focus:outline-none focus:ring-2 focus:ring-[#C08666]/40 focus:border-[#C08666] transition bg-white"
                        />
                      )}
                    </div>
                    <Field label={tr.region} name="state" value={form.state} onChange={handleChange} placeholder={tr.regionPlaceholder} />
                  </div>

                  {geoLocation?.lat && (
                    <p className="text-[11px] text-gray-400">
                      📍 {geoLocation.lat.toFixed(5)}, {geoLocation.lng.toFixed(5)}
                      {geoLocation.district ? ` — ${geoLocation.district}` : ""}
                    </p>
                  )}
                </div>
              </div>

              {/* payment */}
              <div className="bg-white rounded-2xl border border-gray-100 p-6">
                <h2 className="font-semibold text-gray-900 mb-4">{tr.paymentMethod}</h2>
                <label className={`flex items-center gap-4 p-4 rounded-xl border cursor-pointer transition ${payMethod === "cod" ? "border-[#B7CFEB] bg-[#B7CFEB]/10" : "border-gray-100"}`}>
                  <input type="radio" name="payment" value="cod" checked={payMethod === "cod"} onChange={() => setPayMethod("cod")} className="accent-[#B7CFEB]" />
                  <div className="flex items-center gap-3 flex-1">
                    <span className="text-2xl">💵</span>
                    <div>
                      <p className="text-sm font-semibold text-gray-900">{tr.cod}</p>
                      <p className="text-xs text-gray-400">{tr.codDesc}</p>
                    </div>
                  </div>
                  {payMethod === "cod" && <span className="text-xs font-semibold text-gray-700 bg-[#B7CFEB]/30 px-2.5 py-0.5 rounded-full">{tr.selected}</span>}
                </label>
              </div>

              {/* notes */}
              <div className="bg-white rounded-2xl border border-gray-100 p-6">
                <h2 className="font-semibold text-gray-900 mb-3">{tr.notes}</h2>
                <textarea name="notes" value={form.notes} onChange={handleChange} rows={3}
                  placeholder={tr.notesPlaceholder}
                  className="w-full border border-gray-200 rounded-xl px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#C08666]/40 resize-none" />
              </div>
            </div>

            {/* RIGHT */}
            <div className="w-full lg:w-80 shrink-0">
              <div className="bg-white rounded-2xl border border-gray-100 p-6 sticky top-24">
                <h2 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
                  <ShoppingBag size={16} className="text-[#C08666]" /> {tr.orderSummary}
                </h2>

                <ul className="space-y-3 mb-4">
                  {items.map((item) => (
                    <li key={item.id} className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-xl bg-gray-50 overflow-hidden border border-gray-100 shrink-0">
                        {item.image && <img src={item.image} alt={item.name} className="w-full h-full object-cover" />}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm text-gray-800 truncate">{item.name}</p>
                        <p className="text-xs text-gray-400">× {item.quantity}</p>
                      </div>
                      <Price amount={item.price * item.quantity} className="text-sm font-medium text-gray-900 shrink-0" />
                    </li>
                  ))}
                </ul>

                <div className="border-t border-gray-100 pt-4 space-y-2 text-sm">
                  <div className="flex justify-between text-gray-500"><span>{tr.subtotal}</span><Price amount={subtotal} /></div>
                  {discount > 0 && <div className="flex justify-between text-green-600"><span>{tr.discount}</span><span>−<Price amount={discount} /></span></div>}
                  <div className="flex justify-between text-gray-500"><span>{tr.shipping}</span><span className="text-green-600">{tr.free}</span></div>
                  <div className="flex justify-between font-semibold text-gray-900 border-t border-gray-100 pt-3"><span>{tr.total}</span><Price amount={orderTotal} className="font-semibold" /></div>
                </div>

                <div className="mt-4 p-3 bg-gray-50 rounded-xl text-xs text-gray-500 flex items-center gap-2">
                  <span className="font-medium text-gray-700">{tr.cod}</span>
                </div>

                {orderError && <p className="mt-3 text-sm text-red-600 bg-red-50 rounded-xl px-4 py-2.5">{orderError}</p>}

                <button
                  onClick={handlePlaceOrder}
                  disabled={placing || !form.street_address || !form.city || (!form.country_id && !freeCountry)}
                  className="mt-5 w-full py-3 text-gray-900 rounded-xl text-sm font-semibold tracking-wide transition disabled:opacity-50"
                  style={{ backgroundColor: "#B7CFEB" }}
                >
                  {placing ? tr.placing : tr.placeOrder}
                </button>

                <Link to={lp("/cart")} className="mt-3 block text-center text-xs text-gray-400 hover:text-gray-600 transition">
                  {tr.backToCart}
                </Link>
              </div>
            </div>

          </div>
        </Container>
      </section>

      {/* Map picker overlay */}
      {showMap && (
        <MapPicker
          initialLat={geoLocation?.lat}
          initialLon={geoLocation?.lng}
          onLocationSelect={handleMapSelect}
          onClose={() => setShowMap(false)}
        />
      )}
    </main>
  );
}

import { useEffect, useRef, useState } from "react";

/**
 * AddressAutocomplete — controlled text input with free address suggestions
 * (OpenStreetMap Nominatim) + a "use my location" button (browser geolocation).
 *
 * No API key, no billing, no external library required.
 *
 * Props:
 *  - value, onChange(e): controlled value (typically street_address)
 *  - onSelect(place): called when a suggestion is picked OR the device
 *      location is captured. place = {
 *        formatted_address, street_address, area, city, country,
 *        country_code, latitude, longitude, place_id
 *      }
 */

/* ── OpenStreetMap Nominatim (free, no key) ──────────────────────────────── */
const NOMINATIM_BASE = "https://nominatim.openstreetmap.org";

function siteLang() {
  try { return localStorage.getItem("site_lang") || "ar"; } catch { return "ar"; }
}

/** Map a Nominatim `address` object to our form fields. */
function parseOsmAddress(address = {}) {
  const get = (...keys) => {
    for (const k of keys) if (address[k]) return address[k];
    return "";
  };

  const house = get("house_number");
  const road  = get("road", "pedestrian", "footway", "path", "square", "street");
  const street_address = [house, road].filter(Boolean).join(" ").trim();

  const area =
    get("neighbourhood", "suburb", "city_district", "quarter", "residential", "hamlet");
  const city =
    get("city", "town", "village", "county", "state_district", "state");
  const country = get("country");
  const country_code = get("country_code");

  return { street_address, area, city, country, country_code };
}

/** Build our onSelect payload from a Nominatim result. */
function buildPayload(item = {}) {
  const parsed = parseOsmAddress(item.address || {});
  const latitude  = item.lat != null ? Number(item.lat) : null;
  const longitude = item.lon != null ? Number(item.lon) : null;
  const display = item.display_name || "";
  return {
    formatted_address: display,
    street_address:
      parsed.street_address || item.name || display.split(",")[0]?.trim() || "",
    area          : parsed.area,
    city          : parsed.city,
    country       : parsed.country,
    country_code  : parsed.country_code,
    latitude,
    longitude,
    place_id      : String(item.place_id ?? item.osm_id ?? ""),
  };
}

/* ── Component ───────────────────────────────────────────────────────────── */
export default function AddressAutocomplete({
  value = "",
  onChange,
  onSelect,
  name = "street_address",
  placeholder = "",
  required = false,
  className = "",
  disabled = false,
  id,
  autoComplete = "off",
}) {
  const [predictions,  setPredictions]  = useState([]);
  const [open,         setOpen]         = useState(false);
  const [activeIndex,  setActiveIndex]  = useState(-1);
  const [locating,     setLocating]     = useState(false);
  const [geoError,    setGeoError]     = useState("");

  const containerRef = useRef(null);
  const debounceRef  = useRef(null);
  const abortRef     = useRef(null);

  /* close dropdown on outside click */
  useEffect(() => {
    function onDocClick(e) {
      if (containerRef.current && !containerRef.current.contains(e.target)) setOpen(false);
    }
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, []);

  /* cleanup debounce on unmount */
  useEffect(() => () => { if (debounceRef.current) clearTimeout(debounceRef.current); }, []);

  /* ── Search suggestions (debounced, abortable) ─────────────────────── */
  async function fetchPredictions(input) {
    const q = input.trim();
    if (q.length < 3) { setPredictions([]); setOpen(false); return; }

    abortRef.current?.abort();
    const ac = new AbortController();
    abortRef.current = ac;

    try {
      const url =
        `${NOMINATIM_BASE}/search?format=json&addressdetails=1&limit=6` +
        `&q=${encodeURIComponent(q)}`;
      const res = await fetch(url, {
        signal: ac.signal,
        headers: { "Accept-Language": siteLang() },
      });
      if (!res.ok) return;
      const data = await res.json();
      if (Array.isArray(data) && data.length) {
        setPredictions(data);
        setOpen(true);
        setActiveIndex(-1);
      } else {
        setPredictions([]);
        setOpen(false);
      }
    } catch (err) {
      if (err.name !== "AbortError") { setPredictions([]); setOpen(false); }
    }
  }

  function handleChange(e) {
    onChange?.(e);
    setGeoError("");
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => fetchPredictions(e.target.value), 400);
  }

  function handleSelectPrediction(item) {
    setOpen(false);
    setPredictions([]);
    const payload = buildPayload(item);
    onChange?.({ target: { name, value: payload.street_address } });
    onSelect?.(payload);
  }

  function handleKeyDown(e) {
    if (!open || predictions.length === 0) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((i) => (i + 1) % predictions.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((i) => (i - 1 + predictions.length) % predictions.length);
    } else if (e.key === "Enter") {
      if (activeIndex >= 0 && activeIndex < predictions.length) {
        e.preventDefault();
        handleSelectPrediction(predictions[activeIndex]);
      }
    } else if (e.key === "Escape") {
      setOpen(false);
    }
  }

  /* ── "Use my location" via browser geolocation ─────────────────────── */
  function handleLocate() {
    setGeoError("");
    if (!("geolocation" in navigator)) {
      setGeoError("المتصفح لا يدعم تحديد الموقع.");
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude, longitude } = pos.coords;
        try {
          const url =
            `${NOMINATIM_BASE}/reverse?format=json&addressdetails=1` +
            `&lat=${latitude}&lon=${longitude}`;
          const res = await fetch(url, { headers: { "Accept-Language": siteLang() } });
          const data = await res.json();
          const payload = buildPayload(data || {});
          // Prefer the device's precise coordinates over the reverse result.
          payload.latitude  = latitude;
          payload.longitude = longitude;
          onChange?.({ target: { name, value: payload.street_address } });
          onSelect?.(payload);
        } catch {
          // Even if reverse geocoding fails, still send the device coords.
          onSelect?.({ latitude, longitude, street_address: value, formatted_address: "" });
        } finally {
          setLocating(false);
        }
      },
      (err) => {
        setLocating(false);
        if (err.code === 1)      setGeoError("تم رفض إذن الموقع. فعّل الموقع من إعدادات المتصفح.");
        else if (err.code === 2) setGeoError("تعذّر تحديد الموقع الحالي.");
        else if (err.code === 3) setGeoError("انتهى وقت تحديد الموقع. حاول تاني.");
        else                     setGeoError("تعذّر تحديد الموقع.");
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );
  }

  return (
    <div ref={containerRef} className="relative">
      <div className="relative">
        <input
          id={id}
          name={name}
          value={value}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          onFocus={() => { if (predictions.length > 0) setOpen(true); }}
          placeholder={placeholder}
          required={required}
          disabled={disabled}
          autoComplete={autoComplete}
          className={className}
          style={{ paddingInlineEnd: "2.5rem" }}
        />

        {/* Use my location */}
        <button
          type="button"
          onClick={handleLocate}
          disabled={disabled || locating}
          title="استخدم موقعي الحالي"
          aria-label="استخدم موقعي الحالي"
          className="absolute end-2 top-1/2 -translate-y-1/2 flex items-center justify-center w-7 h-7 rounded-full text-gray-400 hover:text-[#C08666] hover:bg-[#C08666]/10 transition disabled:opacity-50"
        >
          {locating ? (
            <span className="w-4 h-4 border-2 border-gray-300 border-t-[#C08666] rounded-full animate-spin" />
          ) : (
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="w-4 h-4" aria-hidden="true">
              <circle cx="12" cy="12" r="3.2" />
              <path d="M12 2v3M12 19v3M2 12h3M19 12h3" strokeLinecap="round" />
            </svg>
          )}
        </button>
      </div>

      {geoError && (
        <p className="mt-1 text-[11px] text-red-500">{geoError}</p>
      )}

      {open && predictions.length > 0 && (
        <ul className="absolute z-50 mt-1 w-full bg-white border border-gray-200 rounded-xl shadow-lg max-h-64 overflow-auto py-1">
          {predictions.map((p, idx) => {
            const parts = (p.display_name || "").split(",");
            const main = parts[0];
            const secondary = parts.slice(1).join(",").trim();
            return (
              <li key={p.place_id ?? idx}>
                <button
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => handleSelectPrediction(p)}
                  className={`w-full text-start px-3.5 py-2.5 text-sm transition ${
                    idx === activeIndex ? "bg-[#C08666]/10 text-gray-900" : "hover:bg-gray-50 text-gray-700"
                  }`}
                >
                  <span className="block font-medium text-gray-900 leading-snug">{main}</span>
                  {secondary && (
                    <span className="block text-xs text-gray-400 mt-0.5 leading-snug">{secondary}</span>
                  )}
                </button>
              </li>
            );
          })}
          <li className="px-3.5 py-1.5 flex justify-end">
            <a
              href="https://www.openstreetmap.org/copyright"
              target="_blank"
              rel="noreferrer"
              className="text-[10px] text-gray-300 hover:text-gray-400 select-none"
            >
              © OpenStreetMap
            </a>
          </li>
        </ul>
      )}
    </div>
  );
}

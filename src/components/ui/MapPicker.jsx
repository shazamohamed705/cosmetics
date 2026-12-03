/**
 * MapPicker — interactive Leaflet map for precise delivery location selection.
 * User can drag the pin to any position; on drag-end we reverse-geocode
 * via Nominatim and fire onLocationSelect with the address fields.
 */
import { useEffect, useRef, useState } from "react";
import { MapPin, Loader2 } from "lucide-react";

const NOMINATIM = "https://nominatim.openstreetmap.org/reverse?format=json&addressdetails=1";

async function reverseGeocode(lat, lon) {
  const get = (obj, ...keys) => { for (const k of keys) if (obj?.[k]) return obj[k]; return ""; };

  const [dStreet, dCity] = await Promise.all([
    fetch(`${NOMINATIM}&lat=${lat}&lon=${lon}&zoom=18`, { headers: { "Accept-Language": "ar" } }).then(r => r.json()),
    fetch(`${NOMINATIM}&lat=${lat}&lon=${lon}&zoom=10`, { headers: { "Accept-Language": "ar" } }).then(r => r.json()),
  ]);

  const aS = dStreet.address || {};
  const aC = dCity.address   || {};

  const house       = get(aS, "house_number");
  const road        = get(aS, "road", "pedestrian", "footway", "path", "street", "residential");
  const streetFill  = [road, house].filter(Boolean).join("، ") || get(aS, "neighbourhood", "quarter", "suburb") || "";
  const cityFill    = get(aC, "city", "town", "county", "municipality") || get(aS, "city", "town") || "";
  const stateFill   = get(aS, "state", "governorate", "region") || get(aC, "state", "governorate") || "";
  const district    = get(aS, "suburb", "neighbourhood", "quarter") || "";
  const country     = aC.country || aS.country || "";
  const displayName = dStreet.display_name || "";

  return { streetFill, cityFill, stateFill, district, country, displayName, lat, lon };
}

export default function MapPicker({ initialLat, initialLon, onLocationSelect, onClose }) {
  const mapRef      = useRef(null);
  const markerRef   = useRef(null);
  const leafletMap  = useRef(null);
  const [loading, setLoading] = useState(false);
  const [address, setAddress] = useState("");
  const [startLat, setStartLat] = useState(initialLat || null);
  const [startLon, setStartLon] = useState(initialLon || null);
  const [gpsReady, setGpsReady] = useState(!!(initialLat && initialLon));

  // If no initial position, get GPS first
  useEffect(() => {
    if (initialLat && initialLon) return;
    if (!("geolocation" in navigator)) {
      // fallback: center of Egypt
      setStartLat(26.8206);
      setStartLon(30.8025);
      setGpsReady(true);
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setStartLat(pos.coords.latitude);
        setStartLon(pos.coords.longitude);
        setGpsReady(true);
      },
      () => {
        // fallback: center of Egypt
        setStartLat(26.8206);
        setStartLon(30.8025);
        setGpsReady(true);
      },
      { enableHighAccuracy: true, timeout: 8000, maximumAge: 0 }
    );
  }, []);

  useEffect(() => {
    if (!gpsReady || !startLat || !startLon) return;

    // Lazy-load Leaflet CSS
    if (!document.getElementById("leaflet-css")) {
      const link = document.createElement("link");
      link.id   = "leaflet-css";
      link.rel  = "stylesheet";
      link.href = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css";
      document.head.appendChild(link);
    }

    import("leaflet").then((L) => {
      if (leafletMap.current) return;

      delete L.Icon.Default.prototype._getIconUrl;
      L.Icon.Default.mergeOptions({
        iconUrl:       "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
        iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
        shadowUrl:     "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
      });

      const map = L.map(mapRef.current, { zoomControl: true }).setView([startLat, startLon], 17);
      leafletMap.current = map;

      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: "© OpenStreetMap contributors",
        maxZoom: 19,
      }).addTo(map);

      const marker = L.marker([startLat, startLon], { draggable: true }).addTo(map);
      markerRef.current = marker;

      handleMove(startLat, startLon);

      marker.on("dragend", () => {
        const { lat: newLat, lng: newLon } = marker.getLatLng();
        handleMove(newLat, newLon);
      });

      map.on("click", (e) => {
        marker.setLatLng(e.latlng);
        handleMove(e.latlng.lat, e.latlng.lng);
      });
    });

    return () => {
      if (leafletMap.current) {
        leafletMap.current.remove();
        leafletMap.current = null;
      }
    };
  }, [gpsReady]);

  async function handleMove(lat, lon) {
    setLoading(true);
    try {
      const result = await reverseGeocode(lat, lon);
      setAddress(result.displayName.split(",").slice(0, 3).join("،"));
      // Store result temporarily so confirm button can use it
      mapRef.current._pendingResult = result;
    } catch {
      setAddress("");
    } finally {
      setLoading(false);
    }
  }

  function handleConfirm() {
    const result = mapRef.current?._pendingResult;
    if (result) onLocationSelect(result);
    onClose();
  }

  return (
    <div className="fixed inset-0 z-[300] flex flex-col bg-white">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100 bg-white">
        <div className="flex items-center gap-2 text-brand-dark font-semibold text-sm">
          <MapPin size={16} className="text-brand" />
          حدد موقعك بدقة
        </div>
        <button onClick={onClose} className="text-gray-400 hover:text-gray-600 text-xs underline">
          إلغاء
        </button>
      </div>

      {/* Address preview */}
      <div className="px-4 py-2 bg-brand-50 text-xs text-gray-600 min-h-[36px] flex items-center gap-2">
        {loading
          ? <><Loader2 size={12} className="animate-spin text-brand" /> جارٍ تحديد العنوان…</>
          : address || "اضغط على الخريطة أو اسحب الدبوس لتحديد موقعك"
        }
      </div>

      {/* Map or GPS loading */}
      {!gpsReady ? (
        <div className="flex-1 flex flex-col items-center justify-center gap-3 text-gray-500 text-sm">
          <Loader2 size={32} className="animate-spin text-brand" />
          جارٍ تحديد موقعك…
        </div>
      ) : (
        <div ref={mapRef} className="flex-1 w-full" style={{ minHeight: 0 }} />
      )}

      {/* Confirm */}
      <div className="px-4 py-3 border-t border-gray-100 bg-white">
        <button
          onClick={handleConfirm}
          disabled={loading || !gpsReady}
          className="w-full py-3 bg-brand text-white rounded-xl text-sm font-semibold disabled:opacity-50 transition-colors hover:bg-brand-dark"
        >
          تأكيد الموقع
        </button>
      </div>
    </div>
  );
}

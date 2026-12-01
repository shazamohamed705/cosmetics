/**
 * orders.js — Orders API calls.
 *
 * GET  /orders          → fetch user orders
 * GET  /orders/{id}     → fetch single order
 * POST /orders          → place a new order (then dispatches to Rabat Logistics)
 */

import { apiFetch } from "./api";
import { getStoredToken } from "./auth";
import { getDeviceId } from "./wishlist";
import { getGuestCartToken } from "./cart";
import { createRabatShipment } from "./rabat";

function authHeaders() {
  const token = getStoredToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
}

/**
 * Fetch all orders for the logged-in user.
 */
export async function fetchOrders({ page = 1 } = {}) {
  const json = await apiFetch(`/orders?page=${page}`, {
    headers: authHeaders(),
  });
  return json?.data ?? json;
}

/**
 * Fetch a single order by ID.
 */
export async function fetchOrder(orderId) {
  const json = await apiFetch(`/orders/${orderId}`, {
    headers: authHeaders(),
  });
  return json?.data ?? json;
}

/**
 * Place a new order on the store backend, then dispatch a shipment to Rabat Logistics.
 *
 * Address strategy (mutually exclusive):
 *   - If the user confirmed their location via geolocation:
 *       lat, lng, map_desc, district  → sent to both APIs
 *       country_id included if available
 *   - Otherwise:
 *       country_id (number) OR country (free-text name) → sent to store API
 *
 * @param {{
 *   payment_method?   : string,
 *   notes?            : string,
 *   first_name        : string,
 *   last_name         : string,
 *   phone             : string,
 *   email?            : string,
 *   // location-based (when user used "استخدم موقعي")
 *   lat?              : number,
 *   lng?              : number,
 *   map_desc?         : string,
 *   district?         : string,
 *   // fallback when no geolocation
 *   country_id?       : number,
 *   country?          : string,
 *   street_address    : string,
 *   address_line_2?   : string,
 *   city              : string,
 *   state?            : string,
 *   // cart items (passed from Checkout for Rabat payload)
 *   _items?           : { name: string, quantity: number, price: number }[],
 *   _currency?        : string,
 * }} payload
 */
export async function createOrder(payload) {
  // Destructure Rabat-only fields before sending to store API
  const { _items, _currency, ...storePayload } = payload;

  const body = {
    mac_address      : getDeviceId(),
    guest_cart_token : getGuestCartToken() ?? undefined,
    payment_method   : "cod",
    ...storePayload,
  };

  const json = await apiFetch("/orders", {
    method : "POST",
    headers: authHeaders(),
    body   : JSON.stringify(body),
  });

  // ── Dispatch to Rabat Logistics ─────────────────────────────────────────
  if (json?.status && _items?.length) {
    const orderId = json?.data?.id ?? json?.data?.order_number ?? json?.data?.reference_id ?? "0";
    try {
      const rabatJson = await createRabatShipment({
        storeOrderId: orderId,
        notes       : storePayload.notes,
        currency    : _currency || "SAR",
        customer    : {
          name    : [storePayload.first_name, storePayload.last_name].filter(Boolean).join(" "),
          phone   : storePayload.phone,
          email   : storePayload.email,
          city    : storePayload.city,
          district: storePayload.district,
          address : [storePayload.street_address, storePayload.address_line_2, storePayload.map_desc]
                      .filter(Boolean).join("، "),
          lat     : storePayload.lat,
          lng     : storePayload.lng,
        },
        items: _items.map((i) => ({
          name      : i.name,
          quantity  : i.quantity,
          unit_price: i.price,
        })),
      });

      // Attach Rabat IDs to the response so Checkout can build the correct tracking URL
      if (rabatJson) {
        const rabatData = rabatJson?.data ?? rabatJson;
        const rabatRef  = rabatData?.reference_id ?? rabatData?.id ?? null;
        const rabatTrackingCode = rabatData?.tracking_code ?? null;
        const rabatTrackingUrl  = rabatData?.tracking_url  ?? null;
        if (json.data) {
          json.data.reference_id    = rabatRef ?? json.data.reference_id;
          json.data.tracking_code   = rabatTrackingCode ?? json.data.tracking_code;
          json.data.tracking_url    = rabatTrackingUrl  ?? json.data.tracking_url;
        }
      }
    } catch (err) {
      console.error("[Rabat] dispatch error:", err);
    }
  }

  return json;
}

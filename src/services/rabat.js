/**
 * rabat.js — Rabat Logistics shipment dispatch and tracking.
 *
 * Direct call to https://delivery.rabatlogistics.com/api/v1
 */

const RABAT_BASE = "https://delivery.rabatlogistics.com/api/v1";
const RABAT_URL  = `${RABAT_BASE}/orders`;

/**
 * @param {{
 *   storeOrderId : string | number,
 *   notes?       : string,
 *   currency     : string,
 *   customer: {
 *     name     : string,
 *     phone    : string,
 *     email?   : string,
 *     city     : string,
 *     district?: string,
 *     address  : string,
 *   },
 *   items: { name: string, quantity: number, unit_price: number }[],
 * }} params
 */
export async function createRabatShipment(params) {
  const apiKey = import.meta.env.VITE_RABAT_API_KEY;
  if (!apiKey) {
    console.warn("[Rabat] VITE_RABAT_API_KEY not set — skipping.");
    return null;
  }

  const body = {
    reference_id: `STORE-ORD-${params.storeOrderId}`,
    platform    : "custom_store",
    store_url   : "https://delivery.rabatlogistics.com/",
    notes       : params.notes   || undefined,
    currency    : params.currency,
    customer    : {
      name         : params.customer.name,
      phone        : params.customer.phone,
      email        : params.customer.email    || undefined,
      city         : params.customer.city,
      district_name: params.customer.district || undefined,
      address      : params.customer.address,
    },
    items: params.items,
  };

  const res  = await fetch(RABAT_URL, {
    method : "POST",
    headers: {
      "Content-Type" : "application/json",
      "Accept"       : "application/json",
      "Authorization": `Bearer ${apiKey}`,
    },
    body: JSON.stringify(body),
  });

  const json = await res.json().catch(() => ({}));
  if (!res.ok) console.error("[Rabat] failed:", res.status, json);
  return json;
}

/**
 * Fetch a single Rabat Logistics shipment by its reference_id.
 *
 * @param {string} referenceId — e.g. "FS-2026-000001" or "STORE-ORD-42"
 * @returns {Promise<Object>} — full Rabat order object (tracking_code, status, timeline, …)
 */
export async function fetchRabatOrder(referenceId) {
  const apiKey = import.meta.env.VITE_RABAT_API_KEY;
  if (!apiKey) throw new Error("VITE_RABAT_API_KEY is not set");

  const res = await fetch(`${RABAT_BASE}/orders/${encodeURIComponent(referenceId)}`, {
    headers: {
      Accept        : "application/json",
      Authorization : `Bearer ${apiKey}`,
    },
  });

  const json = await res.json().catch(() => ({}));
  if (!res.ok) {
    const msg = json?.message || json?.data?.message || `Rabat error ${res.status}`;
    const err = new Error(msg);
    err.status  = res.status;
    err.apiBody = json;
    throw err;
  }
  // Unwrap one or two levels of data wrapper
  const payload = json?.data ?? json;
  return payload?.data ?? payload;
}

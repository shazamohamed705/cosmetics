/**
 * geo.js — Geo / Countries / Cities API calls.
 */

import { apiFetch } from "./api";

let _countriesCache = null;

export async function fetchCountries() {
  if (_countriesCache) return _countriesCache;
  const json = await apiFetch("/geo/countries");
  const items = Array.isArray(json?.data) ? json.data : [];
  _countriesCache = items.filter((c) => c.is_active);
  return _countriesCache;
}

/** Cache cities per country_id */
const _citiesCache = {};

/**
 * Fetch cities for a given country.
 * Returns [] if the endpoint is not yet implemented (status false / empty data).
 *
 * @param {number|string} countryId
 * @returns {Promise<{ id: number, name: string }[]>}
 */
export async function fetchCities(countryId) {
  if (!countryId) return [];
  const key = String(countryId);
  if (_citiesCache[key]) return _citiesCache[key];
  try {
    const json = await apiFetch(`/geo/cities?country_id=${key}`);
    const items = Array.isArray(json?.data) ? json.data : [];
    _citiesCache[key] = items;
    return items;
  } catch {
    return [];
  }
}

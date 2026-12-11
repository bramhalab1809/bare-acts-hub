import { CONFIG } from "../config.js";
import { getCached, setCached } from "../utils/cache.js";

async function fetchJson(relativePath) {
  const cached = getCached(relativePath, CONFIG.CACHE_TTL_MS);
  if (cached) return cached;

  const url = `${CONFIG.HF_DATASET_BASE}/${relativePath}`;
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`Failed to load ${relativePath} (${res.status})`);
  }
  const data = await res.json();
  setCached(relativePath, data);
  return data;
}

export function fetchCountriesIndex() {
  return fetchJson(CONFIG.COUNTRIES_INDEX_PATH);
}

export function fetchCountryActsIndex(indexFilePath) {
  return fetchJson(indexFilePath);
}

export function fetchActData(actFilePath) {
  return fetchJson(actFilePath);
}

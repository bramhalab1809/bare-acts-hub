const memoryCache = new Map();

export function getCached(key, ttlMs) {
  if (memoryCache.has(key)) {
    return memoryCache.get(key);
  }
  try {
    const raw = localStorage.getItem("bare_acts_cache:" + key);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (Date.now() - parsed.ts > ttlMs) {
      localStorage.removeItem("bare_acts_cache:" + key);
      return null;
    }
    memoryCache.set(key, parsed.data);
    return parsed.data;
  } catch {
    return null;
  }
}

export function setCached(key, data) {
  memoryCache.set(key, data);
  try {
    localStorage.setItem(
      "bare_acts_cache:" + key,
      JSON.stringify({ ts: Date.now(), data })
    );
  } catch {
    // Ignore quota errors
  }
}

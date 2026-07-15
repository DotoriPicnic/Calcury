// Lightweight global counters (likes / completions) backed by a free,
// no-signup hit-counter service (https://abacus.jasoncameron.dev).
//
// NOTE: this is a public, unauthenticated key/value counter. Anyone who
// knows the namespace + key can increment it, so numbers are best-effort
// social proof, not an auditable metric. Change NAMESPACE to something
// unique to your deployment before publishing, so your counters don't
// collide with someone else's project using the same free service.
const NAMESPACE = "calcury-kr-mentalage-app";
const BASE = "https://abacus.jasoncameron.dev";
const FETCH_TIMEOUT_MS = 6000;
const CACHE_TTL_MS = 24 * 60 * 60 * 1000; // "daily refresh" per product decision

function cacheKey(key) {
  return `calcury_stat_${key}`;
}

function readCache(key) {
  try {
    const raw = localStorage.getItem(cacheKey(key));
    if (!raw) return null;
    const { value, ts } = JSON.parse(raw);
    if (typeof value !== "number" || Date.now() - ts > CACHE_TTL_MS) return null;
    return value;
  } catch {
    return null;
  }
}

function writeCache(key, value) {
  try {
    localStorage.setItem(cacheKey(key), JSON.stringify({ value, ts: Date.now() }));
  } catch {
    // Private browsing / quota exceeded — stats are cosmetic, safe to skip caching.
  }
}

async function fetchJSON(url) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);

  try {
    const res = await fetch(url, { cache: "no-store", signal: controller.signal });
    if (res.status === 404) {
      // Key has never been hit yet — treat as a fresh zero, not an error.
      return 0;
    }
    if (!res.ok) {
      throw new Error(`stats request failed: ${res.status}`);
    }
    const data = await res.json();
    return data.value;
  } finally {
    clearTimeout(timer);
  }
}

/** Read the current value for a counter, using a same-day cache by default. */
export async function getCount(key, { forceFresh = false } = {}) {
  if (!forceFresh) {
    const cached = readCache(key);
    if (cached !== null) return cached;
  }
  const value = await fetchJSON(`${BASE}/get/${NAMESPACE}/${encodeURIComponent(key)}`);
  writeCache(key, value);
  return value;
}

/** Increment a counter by 1 and return the new total. */
export async function incrementCount(key) {
  const value = await fetchJSON(`${BASE}/hit/${NAMESPACE}/${encodeURIComponent(key)}`);
  writeCache(key, value);
  return value;
}

export function formatCount(value) {
  if (typeof value !== "number" || Number.isNaN(value)) return "–";
  return value.toLocaleString("ko-KR");
}

// Generic one-time reaction tracking (e.g. "like", "fun", "accurate") so a
// single browser can't spam-inflate a counter by clicking repeatedly.
export function hasReacted(reaction, quizId) {
  return localStorage.getItem(`calcury_reacted_${reaction}_${quizId}`) === "1";
}

export function markReacted(reaction, quizId) {
  try {
    localStorage.setItem(`calcury_reacted_${reaction}_${quizId}`, "1");
  } catch {
    // Ignore — worst case the user can react again next visit.
  }
}

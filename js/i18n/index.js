// Tiny i18n engine — no framework, no build step. Locale files are plain ES
// modules under ./locales/*.js (see locales/index.js for the registry), loaded
// on demand via dynamic import so the browser never fetches a locale nobody
// asked for.
//
// Usage:
//   import { initI18n, t, setLocale, getLocale, onLocaleChange } from "./i18n/index.js";
//   await initI18n();                // once, at startup
//   t("home.newTestsHeading")        // -> "✨ New Tests"
//   t("result.rankLine", { rank: 42 })  // -> interpolates {rank}
//
// Missing-key behavior is intentional: if a key is missing in the active
// locale we fall back to FALLBACK_LOCALE, and if it's missing there too we
// return the raw key path (e.g. "home.newTestsHeading") instead of throwing
// or silently rendering blank — a dangling key is loud and easy to spot
// during review instead of quietly shipping empty UI.

import { locales, defaultLocale, fallbackLocale } from "./locales/index.js";

const STORAGE_KEY = "calcury_locale";

let currentCode = null;
let currentDict = null;
let fallbackDict = null;
const listeners = new Set();

function readPath(dict, path) {
  return path.split(".").reduce((node, key) => (node == null ? undefined : node[key]), dict);
}

function interpolate(str, params) {
  if (!params) return str;
  return str.replace(/\{(\w+)\}/g, (match, name) => (name in params ? String(params[name]) : match));
}

function detectPreferredLocale() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored && locales[stored]) return stored;
  } catch {
    // Private browsing / storage disabled — fall through to browser detection.
  }

  const candidates = (navigator.languages && navigator.languages.length
    ? navigator.languages
    : [navigator.language || ""]
  ).map((tag) => tag.toLowerCase());

  for (const tag of candidates) {
    if (locales[tag]) return tag;
    const short = tag.split("-")[0];
    if (locales[short]) return short;
  }

  return defaultLocale;
}

async function loadDict(code) {
  const loader = locales[code] || locales[fallbackLocale];
  const mod = await loader();
  return mod.default;
}

/** Call once at startup, before the first render. */
export async function initI18n() {
  fallbackDict = await loadDict(fallbackLocale);
  await setLocale(detectPreferredLocale(), { silent: true, persist: false });
}

/** Switch the active locale. Notifies subscribers unless `silent` is set. */
export async function setLocale(code, { silent = false, persist = true } = {}) {
  const resolvedCode = locales[code] ? code : fallbackLocale;

  currentDict = resolvedCode === fallbackLocale && fallbackDict ? fallbackDict : await loadDict(resolvedCode);
  currentCode = resolvedCode;
  document.documentElement.lang = resolvedCode;

  if (persist) {
    try {
      localStorage.setItem(STORAGE_KEY, resolvedCode);
    } catch {
      // Ignore — worst case the language choice doesn't persist across visits.
    }
  }

  if (!silent) {
    listeners.forEach((fn) => fn(resolvedCode));
  }
}

export function getLocale() {
  return currentCode;
}

/** Register a callback for locale changes. Returns an unsubscribe function. */
export function onLocaleChange(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

/**
 * Look up a dot-path key (e.g. "result.rankLine") in the active locale,
 * falling back to FALLBACK_LOCALE, then to the raw key path. Strings support
 * `{name}` interpolation via the second argument; arrays/objects (e.g. tag
 * lists) are returned as-is.
 */
export function t(path, params) {
  let value = readPath(currentDict, path);
  if (value === undefined) value = readPath(fallbackDict, path);
  if (value === undefined) return path;
  return typeof value === "string" ? interpolate(value, params) : value;
}

/**
 * Formats a count as an ordinal in the active locale (e.g. 6 -> "6th" in
 * English). Locales whose "Nth" phrasing is already baked into the sentence
 * (e.g. Korean's 번째) just get a plain grouped number back — only English
 * needs a suffix appended here today, but this is the one place to extend
 * if a future locale needs its own ordinal rule.
 */
export function formatOrdinal(n) {
  if (currentCode === "en") {
    const rem100 = n % 100;
    if (rem100 >= 11 && rem100 <= 13) return `${n}th`;
    switch (n % 10) {
      case 1:
        return `${n}st`;
      case 2:
        return `${n}nd`;
      case 3:
        return `${n}rd`;
      default:
        return `${n}th`;
    }
  }
  return n.toLocaleString();
}

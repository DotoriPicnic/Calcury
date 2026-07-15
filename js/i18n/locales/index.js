// Locale registry. To add a new language:
//   1. Copy en.js to, say, fr.js and translate every value (keep the exact
//      same key structure — run `node scripts/check-locales.mjs` to verify).
//   2. Add an entry to both maps below.
// That's it — the language switcher in the menu drawer and the browser-
// language auto-detect in ../index.js both read from this file.

export const locales = {
  en: () => import("./en.js"),
  ko: () => import("./ko.js")
};

// Shown to users in the language switcher.
export const localeMeta = {
  en: { label: "English", nativeLabel: "English" },
  ko: { label: "Korean", nativeLabel: "한국어" }
};

// Used when the visitor's browser language isn't one we support yet.
export const defaultLocale = "en";

// Used when a key is missing from the active locale (e.g. a new key was
// added to en.js but a translation hasn't been written for another locale
// yet). Keeping this English-complete is what lets partial locales ship
// safely — see CLAUDE.md.
export const fallbackLocale = "en";

// Locale QA helper — no dependencies, just Node's built-in ESM loader.
//
//   node scripts/check-locales.mjs
//
// Loads every locale registered in js/i18n/locales/index.js, walks each one's
// key tree, and reports (against the fallback locale):
//   - keys missing from a locale (would silently fall back at runtime)
//   - keys present in a locale but not in the fallback (likely a typo, or the
//     fallback locale is now behind)
//   - values that are an empty string (usually a placeholder left untranslated)
// Exits non-zero if any locale has missing/extra keys, so this can be wired
// into CI later if desired. Intended for a human or AI reviewer to run
// directly and read the output — it does not modify any files.

import { locales, fallbackLocale } from "../js/i18n/locales/index.js";

function flatten(obj, prefix = "", out = {}) {
  for (const [key, value] of Object.entries(obj)) {
    const path = prefix ? `${prefix}.${key}` : key;
    if (value !== null && typeof value === "object" && !Array.isArray(value)) {
      flatten(value, path, out);
    } else {
      out[path] = value;
    }
  }
  return out;
}

async function loadFlat(code) {
  const mod = await locales[code]();
  return flatten(mod.default);
}

async function main() {
  const codes = Object.keys(locales);
  const flatByCode = {};
  for (const code of codes) {
    flatByCode[code] = await loadFlat(code);
  }

  const fallbackKeys = new Set(Object.keys(flatByCode[fallbackLocale]));
  let hasProblems = false;

  for (const code of codes) {
    const keys = new Set(Object.keys(flatByCode[code]));
    const missing = [...fallbackKeys].filter((k) => !keys.has(k));
    const extra = code === fallbackLocale ? [] : [...keys].filter((k) => !fallbackKeys.has(k));
    const empty = Object.entries(flatByCode[code])
      .filter(([, v]) => typeof v === "string" && v.trim() === "")
      .map(([k]) => k);

    console.log(`\n=== ${code} (${keys.size} keys) ===`);

    if (missing.length) {
      hasProblems = true;
      console.log(`  Missing ${missing.length} key(s) present in "${fallbackLocale}":`);
      missing.forEach((k) => console.log(`    - ${k}`));
    }
    if (extra.length) {
      hasProblems = true;
      console.log(`  ${extra.length} key(s) not present in "${fallbackLocale}" (typo, or fallback is behind):`);
      extra.forEach((k) => console.log(`    - ${k}`));
    }
    if (empty.length) {
      hasProblems = true;
      console.log(`  ${empty.length} empty string value(s):`);
      empty.forEach((k) => console.log(`    - ${k}`));
    }
    if (!missing.length && !extra.length && !empty.length) {
      console.log("  OK — matches fallback locale, no empty values.");
    }
  }

  console.log("");
  if (hasProblems) {
    console.log("Result: FAIL — see issues above.");
    process.exit(1);
  } else {
    console.log("Result: PASS — all locales match.");
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

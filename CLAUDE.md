# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

Calcury is a quiz/mini-game portal (its first real quiz is the "Mental Age Test" /
정신연령 테스트), built as a static, client-side-only SPA so it can be hosted for free on GitHub
Pages — no build step, no backend, no bundler. Every file under `js/` is loaded directly as an ES
module by the browser. It's bilingual (English/Korean today, see the i18n section below) with
English as the fallback/primary locale for a US-first audience.

## Running it locally

ES modules are blocked by CORS when opened via `file://`, so the app must be served over `http://`.

- Double-click `start-server.bat` (Windows) — finds `python`/`py`, serves the folder on port 8080,
  and opens the browser automatically.
- Or manually: `python -m http.server 8080` from the project root, then visit `http://localhost:8080`.

There is no build, lint, or test command — there's no package.json/toolchain in this project.
Verify changes by serving the folder and driving the app in a real (or Playwright-driven headless)
browser; check the browser console for errors since nothing else will catch a bug.

One exception: `node scripts/check-locales.mjs` is a real, runnable Node script (no deps) that
validates `js/i18n/locales/*.js` all have matching keys — run it after touching any locale file.

## Architecture

### Routing

`js/router.js` is a minimal hash router. Routes are `{ render(params), mount(params)? }` objects
registered via `registerRoute(path, view)` in `js/app.js`. On every hashchange (or `navigate()`
call), it re-renders `#view-root`'s `innerHTML` from `view.render(params)`, sets
`document.body.dataset.route` (used by CSS, e.g. to show the bottom ad banner only on `/result`),
then calls `view.mount(params)` if present for any post-render DOM work (async data fetches, timers).

`navigate(hash)` is the only way views should change routes: it calls `render()` directly if the
hash is unchanged (so e.g. answering a quiz question can re-render in place without adding history
entries), otherwise sets `window.location.hash`.

Views live in `js/views/`: `home.js`, `intro.js`, `quiz.js`, `loading.js`, `result.js`,
`appleMatch.js` (see "Apple Match 10" below), and `pages.js` (bundles the small static pages:
about/tests/games/calculators/contact).

Routes may also export `unmount()`. `router.js` calls the *previous* view's `unmount()` (if
present) right before replacing `#view-root`'s innerHTML for a new route — this exists specifically
so a view holding a `setInterval`/`requestAnimationFrame` loop (currently only `appleMatch.js`) can
tear it down when the user navigates away; without it the loop keeps running in the background
against DOM nodes that no longer exist. Views without persistent timers (the rest of them) don't
need to export it.

### Event handling

There is exactly one click listener, attached to `document` in `js/app.js`. Every interactive
element is a `<button>` with `data-action="..."` (plus whatever `data-*` params the handler needs);
`onDocumentClick` reads `data-action` and dispatches via a `switch`. **Never attach ad-hoc
listeners inside a view's `render()`/`mount()`** — add a new `data-action` case in `app.js` instead,
otherwise it silently breaks after the next re-render (innerHTML is replaced wholesale).

Key actions: `open-quiz` (card → `#/intro`), `play-quiz` (intro/retry → `#/quiz`), `answer`,
`toggle-reaction`, `toggle-save`, `share-intro`, `copy-result`, `go` (generic nav via
`data-route`), `locked` (shows a "coming soon" toast), `menu-open`/`menu-close`.

### Quiz flow & state

`js/state.js` holds one in-memory session (`quizId`, `index`, `score`, `answers`) — intentionally
not persisted, reset via `startQuiz()`. `js/views/quiz.js` restarts the session whenever
`session.quizId` doesn't match the current quiz **or** the previous session for that quiz already
reached the end (`session.index >= questions.length`) — this second check matters, e.g. "retry"
navigates straight to `#/quiz` for an already-completed quiz and would otherwise index past the
end of the questions array.

Card → intro → quiz → loading → result:
1. `#/intro?id=X` — quiz landing page (hero, tags, reaction/save/share buttons); "테스트 시작하기"
   goes to `#/quiz?id=X`.
2. `#/quiz?id=X` — one question at a time, answering accumulates `score` and re-renders in place
   (no hash change) until the last question, then navigates to `#/loading?id=X`.
3. `#/loading?id=X` — fixed 1.5s spinner; in parallel it fires `incrementCount('X_complete')`
   (capped at 2.5s via `Promise.race`, see below) and forwards the resulting rank as `&rank=N` to
   the result page if it resolved in time.
4. `#/result?id=X&score=N&rank=N` — resolves `score` to a result bucket (see below), shows the
   completion rank, a like button, share links, and a "copy result" button.

`js/data.js` holds only quiz *structure* — ids, scoring `values`, result bucket ranges, colors,
emoji, counts — no display text at all (see the i18n section below for where the text lives). Each
question is `{ id, values: [yesValue, noValue] }`; scoring is a simple cumulative sum of the chosen
value across all questions. Each quiz also has a `results` array of `{ key, min, max }` buckets
covering the full possible score range with no gaps or overlaps — `clampScore(quiz, score)` clamps a
raw score into that range, and `getResultKey(quiz, score)` maps it to the bucket whose `[min, max]`
it falls into. The result copy is looked up at `quizzes.<id>.results.<key>` in the locale files,
where `<key>` is the bucket's `key`, not necessarily the raw score — `brain_test` happens to use one
single-point bucket per exact score (`sequentialResultBuckets(25)` in data.js generates the 26
`{key: "0", min:0, max:0}` … `{key:"25", min:25, max:25}` entries), but a quiz doesn't have to: see
"Adding a new quiz" below for a bucket with a wider range. Only `brain_test` is `active: true`; the
rest are locked placeholders (`data-action="locked"` → toast, no route).

### Adding a new quiz

Every view (`home.js`, `intro.js`, `quiz.js`, `result.js`, `pages.js`) is driven generically off
`quiz.id` — none of them special-case `brain_test`. Adding a new quiz is purely additive: one object
in `js/data.js`'s `quizzes` array (structure, no text) plus one matching `quizzes.<id>` section in
*both* `js/i18n/locales/en.js` and `ko.js` (all display text). No view code changes.

**1. `js/data.js`** — append to the `quizzes` array:

```js
{
  id: "placeholder_2",       // must match the locale files' quizzes.<id> key
  active: true,               // flip from false once content is ready — this alone makes it
                               // playable everywhere (home grid, intro, quiz, result, reco cards)
  emoji: "🎭",
  gradient: "linear-gradient(135deg, #F6AD55 0%, #F687B3 100%)",
  participants: 50000,        // cosmetic seed count, see js/stats.js for how it blends with real counts
  estMinutes: 3,
  author: "Calcury",
  questions: [
    { id: 1, values: [1, 0] },  // [scoreIfYes, scoreIfNo] — Yes/No labels are fixed app-wide
    { id: 2, values: [0, 1] },  // (common.yes / common.no), only the per-question values differ
    // ... any number of questions
  ],
  // Bucket ranges must cover [lowest min, highest max] with zero gaps/overlaps — run
  // scripts/check-quiz-content.mjs to verify. Doesn't have to be one bucket per score:
  results: [
    { key: "dreamer", min: 0, max: 4 },   // score 0-4   -> quizzes.placeholder_2.results.dreamer
    { key: "realist", min: 5, max: 9 },   // score 5-9   -> quizzes.placeholder_2.results.realist
    { key: "planner", min: 10, max: 14 }  // score 10-14 -> quizzes.placeholder_2.results.planner
  ]
}
```

**2. `js/i18n/locales/en.js` and `ko.js`** — add the matching section under `quizzes` in *both*
files (same key structure in each, see the i18n section below):

```js
quizzes: {
  placeholder_2: {
    title: "…", subtitle: "…", category: "…", shareText: "…",     // shareText: see the
                                                                      // "grammar-sensitive templates" note below
    teaser: ["…", "…"],        // non-empty array, shown on the intro page
    tags: ["…", "…"],           // non-empty array, shown as pills on the intro page
    questions: { 1: "…", 2: "…" /* one entry per question id above */ },
    results: {
      dreamer: { title: "…", desc: "…" },   // keyed by bucket `key`, not by score
      realist: { title: "…", desc: "…" },
      planner: { title: "…", desc: "…" }
    }
  }
}
```

**3. Validate, then flip `active: true`.** Run both content-check scripts — they cover different
things and both matter:

```bash
node scripts/check-locales.mjs        # en.js / ko.js have the exact same keys
node scripts/check-quiz-content.mjs   # every active quiz's questions/results are present in each
                                       # locale, and its data.js result buckets have no gaps/overlaps
```

That's the whole checklist — original writing per "Content provenance" above, no scraping/adapting
another site's questions or results.

### Content provenance

The `brain_test` question/result copy in `en.js`/`ko.js` is original writing for Calcury, not
sourced or adapted from another quiz site. This matters concretely: an earlier version of this
content was based on material extracted from a live competitor site (via devtools Network-tab
inspection of its quiz JSON) and was replaced for that reason — quiz *question wording and result
copy* are creative expression and copyrightable, unlike the generic cumulative yes/no scoring
mechanic itself (which isn't anyone's IP). When writing new quiz content for this project (new
quizzes, or edits to `brain_test`), write it from scratch — don't transcribe, closely paraphrase, or
"reference" another site's specific questions/results/copy, and don't build scraping tooling aimed at
extracting a specific competitor's content for reuse here. This applies with extra weight given the
project's plan to distribute in the US, where copyright enforcement exposure is higher.

### Cross-visitor counters (likes/completions/reactions)

Since there's no backend, "global" counters (home card `❤️`/`✅` badges, intro page
재밌어요/정확해요, result page's like + completion rank) are backed by a free, unauthenticated
public counter API (`abacus.jasoncameron.dev`) — see `js/stats.js`. This is a real external
dependency, not a mock:
- `getCount(key)` reads (with a 24h localStorage cache — deliberately not real-time), `incrementCount(key)`
  writes-and-reads in one call. A 404 from the API means "never hit yet" and is treated as `0`, not
  an error.
- `NAMESPACE` in `js/stats.js` scopes all keys; anyone who knows namespace+key can increment it, so
  **change `NAMESPACE` before deploying** to avoid colliding with another project on the same free
  service.
- `hasReacted(reaction, quizId)` / `markReacted(...)` (localStorage) make reactions one-way per
  browser — clicking again just shows a toast, it doesn't re-increment or decrement (the API has no
  decrement endpoint).
- Every counter read/write has a network-failure fallback (shows `–`, or the loading page just
  proceeds without a rank) — never let a stats call block or break the surrounding UI.

`js/bookmarks.js` ("저장하기" / "Save") is unrelated to `stats.js` — it's a purely local, freely
toggleable saved-quiz list, no network involved.

### Internationalization (js/i18n/)

Every user-facing string in the app is looked up via `t(path, params)` from `js/i18n/index.js` —
there should be **no hardcoded display text in any view or in `js/app.js`**. If you add a string,
add its key to *both* `js/i18n/locales/en.js` and `ko.js` (same path in both), not inline.

- **Engine** (`js/i18n/index.js`): `initI18n()` loads the fallback locale (`en`) plus the detected
  locale (localStorage override → browser language → `en`) via dynamic `import()`, so a browser
  never fetches a locale nobody asked for. `t()` does a dot-path lookup (`t("result.scoreLabel")`),
  falls back to the fallback locale if the active locale is missing a key, and — if the key doesn't
  exist in either — **returns the raw key path itself** rather than throwing or rendering blank.
  That's intentional: a stray `"result.scoreLabel"` string visible in the UI is an obvious, greppable
  bug signal instead of a silent empty space. `t()` also returns arrays/objects as-is (no
  interpolation) for things like tag lists and teaser lines.
- **Locale files** (`js/i18n/locales/{en,ko}.js`): plain ES module objects, not JSON — this project
  has no build step, so these are `import()`-ed directly by the browser, and using `.js` (vs `.json`)
  lets them carry `//` comments for translator/reviewer context, which JSON can't. `en.js` is the
  **fallback locale** and must always be complete; `ko.js` mirrors its key structure exactly, section
  by section (`home{}`, `intro{}`, `quiz.*` via `common.yes`/`common.no`, `quizzes.<id>.*`, etc.) so a
  reviewer can diff the two files almost line-for-line. Quiz content (`data.js` question/result ids)
  is looked up as `quizzes.<quizId>.questions.<id>` / `quizzes.<quizId>.results.<score>.{title,desc}`.
- **Grammar-sensitive templates**: `result.copyTextTemplate` (clipboard copy) is generic across all
  quizzes because its Korean phrasing doesn't attach a grammar particle to `{quizTitle}`. The social
  **share** text is different — it's a natural, quiz-specific sentence at
  `quizzes.<id>.shareText` (not a generic `result.*` key) specifically to avoid broken Korean
  particle grammar (은/는/이/가) when a title is substituted into a templated sentence. Ordinal
  numbers (`result.rankLine`'s `{rank}`) go through `formatOrdinal(n)` in `js/i18n/index.js`, which
  only appends an English suffix ("7th") when the active locale needs one — Korean's `번째` already
  means "-th" so it's a no-op there. Keep this pattern (locale-aware formatting helper, not
  string-concatenation-in-the-view) for any future grammar-sensitive text.
- **Switching locale**: the menu drawer's language switcher (built in `js/app.js`
  `buildLanguageSwitcher()`) calls `setLocale(code)`, which persists the choice to localStorage, sets
  `<html lang>`, and notifies subscribers. `app.js` subscribes via `onLocaleChange()` to re-apply
  static chrome text (`applyStaticText()`) and re-run the router (`rerender()`) so the current view's
  text updates in place without changing the route.
- **Adding a locale**: copy `en.js`, translate every value keeping the exact same key paths, add it
  to the `locales` and `localeMeta` maps in `js/i18n/locales/index.js`. Then run
  `node scripts/check-locales.mjs` — it flattens every registered locale's keys and reports anything
  missing/extra/empty relative to the fallback locale. Run this after *any* locale-file edit, not
  just when adding a language; it's the fast way for a human or another AI to confirm a translation
  pass didn't drop or mistype a key.

### Reaction buttons are data-driven, not per-feature

`toggle-reaction` in `js/app.js` (`handleToggleReaction`) is one generic handler shared by the
result page's like button and the intro page's 재밌어요/정확해요 buttons. Behavior is configured
entirely through data attributes on the button, not by branching on which page it's on:
`data-reaction` (counter key suffix, e.g. `like`/`fun`/`accurate`), `data-quiz-id`,
`data-active-class` (CSS class to toggle), and optionally `data-active-icon`/`data-inactive-icon`
(only the like button swaps its emoji; fun/accurate just get a highlighted pill). The button must
contain a `[data-role="reaction-count"]` element (scoped per-button, not page-unique — intro.js has
two on one page). When adding a new reaction button anywhere, wire it through these attributes
rather than adding a new handler.

### Apple Match 10 (js/views/appleMatch.js)

The one playable arcade game (`#/apple-match`, `data.js`'s `arcadeGames[0]`): drag a selection box
over a 17×10 Canvas grid of apples (1-9), and any selection summing to exactly 10 is removed and
scores 1 point per apple. Original code and Canvas-drawn art — not copied from any existing
implementation (the sum-to-10 grid-selection mechanic itself, like tic-tac-toe or match-3, isn't
anyone's IP; see "Content provenance" above for why that distinction matters here).

This view is the **one deliberate exception** to the "no ad-hoc listeners" rule above: canvas
drag/draw is continuous-input, not a discrete click, so `mount()` attaches its own
`pointerdown`/`pointermove`/`pointerup` + `resize` listeners directly rather than going through
`data-action`. The Start/Play Again buttons and "Back to Arcade" link still use the normal
dispatcher (`data-action="start-apple-match"` / `"go"`).

**Start-screen gate**: `mount()` sizes the canvas and wires up listeners but leaves `cells: []` and
`started: false` — `draw()` bails out immediately when `!state.started`, so nothing is ever painted
until the player presses Start, and the `#am-start-overlay` div sits on top of the (empty) canvas as
a second visual guarantee. `startRound()` is the single function both the Start button and the
"Play Again" button call (`data-action="start-apple-match"` on both) — it generates a fresh grid,
resets score/timer, hides whichever overlay is showing, and starts the countdown. Don't reintroduce
a separate "restart" code path; reuse `startRound()`.

Time remaining is shown as a shrinking bar (`#am-time-fill`, width set from `timeLeft/GAME_SECONDS`
in `updateHud()`, with a 1s CSS `transition` so it animates smoothly), not digits — this was a
deliberate product decision, don't reintroduce a numeric countdown.

All game state (grid, score, timer, drag position) lives in one module-level object, replaced
wholesale on `mount()`/`startRound()` so nothing leaks between sessions. `unmount()` clears the
`setInterval` countdown and cancels any in-flight `requestAnimationFrame` removal animation — this
is *the* reason `router.js` grew unmount support (see "Routing" above); forgetting this on a future
timer-driven view means the interval keeps ticking against a torn-down DOM after the user navigates
away. Canvas is sized in `sizeCanvas()` from the board's actual CSS width (device-pixel-ratio aware)
and re-sized on window `resize`, so the 17-column grid stays crisp and proportional inside the
450px-max app card at any viewport width.

**CSS gotcha already hit once**: don't set `line-height` on `.apple-match-board` (or any ancestor of
the overlays) to work around inline-canvas baseline gap — `line-height` is inherited, and a value
like `0` collapses every text line inside the overlay `<p>`/`<button>` elements to zero height,
making them all render stacked on top of each other. The canvas gap is already handled by
`display: block` on the canvas itself; use `font-size: 0` on `.apple-match-board` if a gap
workaround is ever needed again, not `line-height`.

### Ad placeholders & layout

`index.html` has four ad slots for AdSense/Amazon Affiliate: left/right sidebars (desktop-only via
`min-width: 1180px` media query, see `css/style.css`), a top banner (always visible), and a bottom
banner shown only when `body[data-route="result"]` (pure CSS, no JS toggle). **They're currently
HTML-commented out** (not deleted) since there's nothing to show yet — uncomment the relevant block
in `index.html` and drop in a real ad script/tag when ready.

The whole app is a "floating card" (`#app-card`, max-width 450px) centered on desktop with
box-shadow, and goes full-bleed on mobile — this is CSS-only (`@media (min-width: 768px)` in
`css/style.css`), not conditional rendering.

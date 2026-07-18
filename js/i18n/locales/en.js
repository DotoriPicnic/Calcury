// ============================================================================
// Calcury — English (en) locale — FALLBACK / SOURCE OF TRUTH
// ============================================================================
// This file is the fallback locale (see locales/index.js: fallbackLocale).
// Every key used anywhere in the app MUST exist here, even if another locale
// hasn't been translated yet — a missing key here shows up as a raw
// "section.key" string in the UI, which is easy to spot but shouldn't happen.
//
// Structure mirrors the app's view files 1:1 (home.js -> home{}, quiz.js ->
// quiz{}, etc.) so "which file uses this string" is obvious from the key path
// alone. ko.js mirrors this exact same key structure line-for-line — run
// `node scripts/check-locales.mjs` after editing either file to confirm they
// still match.
//
// {placeholders} get substituted via t("some.key", { placeholder: value }).
// Values can also be arrays (e.g. tag lists, teaser lines) — they pass
// through t() unchanged, no interpolation applied.
// ============================================================================

export default {
  // Shown in the language switcher, <html lang>, etc. — see locales/index.js.
  meta: {
    code: "en",
    label: "English"
  },

  // --------------------------------------------------------------------------
  // Shared across multiple views: toasts, the Yes/No answer buttons, footer.
  // --------------------------------------------------------------------------
  common: {
    yes: "Yes",
    no: "No",
    comingSoonBadge: "Coming soon",
    comingSoonToast: "Coming soon — check back soon! 🙏",
    alreadyReactedToast: "You've already reacted to this 💛",
    reactionFailedToast: "Couldn't save that. Please try again.",
    savedToast: "Saved! 📑",
    unsavedToast: "Removed from saved",
    linkCopiedToast: "Link copied! 🔗",
    shareFailedToast: "Couldn't share. Please try again.",
    copyResultToast: "Result copied! 📋",
    copyFailedToast: "Copy failed — please select and copy manually.",
    footerCopyright: "© 2026 Calcury. All results are for entertainment purposes only."
  },

  // --------------------------------------------------------------------------
  // index.html static chrome (top header bar) — set via JS on load/locale change.
  // --------------------------------------------------------------------------
  header: {
    logoAria: "Go to Calcury home",
    menuOpenAria: "Open menu",
    menuCloseAria: "Close menu"
  },

  // --------------------------------------------------------------------------
  // Hamburger menu drawer.
  // --------------------------------------------------------------------------
  menu: {
    title: "Menu",
    about: "About Calcury",
    allTests: "All Tests",
    games: "Games",
    calculators: "Calculators",
    contact: "Contact Us",
    languageLabel: "Language"
  },

  // --------------------------------------------------------------------------
  // home.js — main portal.
  // --------------------------------------------------------------------------
  home: {
    newTestsHeading: "✨ New Tests",
    seeAll: "See all",
    comingSoonSubtitle: "Coming soon",
    popularBadge: "Trending now",
    promoDesc: "Age is just a number — what's your real mental age?",
    top10Heading: "🔥 Weekly Top 10",
    arcadeHeading: "🎮 Arcade",
    utilityHeading: "🧮 Cute Calculators"
  },

  // --------------------------------------------------------------------------
  // Arcade mini-games — shared between home.js (shows first 2) and
  // pages.js renderGames() (shows all 4). Keyed by id (see data.js
  // arcadeGames), same pattern as quizzes.<id>.title.
  // --------------------------------------------------------------------------
  arcade: {
    games: {
      apple_match: { title: "Apple Match 10" },
      fruit_merge: { title: "Fruit Merge" },
      mini_puzzle: { title: "Mini Puzzle" },
      reaction_test: { title: "Reaction Speed Test" },
      card_match: { title: "Card Match" }
    }
  },

  // --------------------------------------------------------------------------
  // appleMatch.js — the one playable arcade game. Drag-select apples that
  // sum to 10 before the timer runs out.
  // --------------------------------------------------------------------------
  appleMatch: {
    scoreLabel: "SCORE",
    timeLabel: "TIME",
    hint: "Drag to select apples that add up to 10!",
    startTitle: "Ready to play?",
    startButton: "Start Game",
    gameOverTitle: "Time's Up!",
    finalScoreLabel: "Final score",
    restartButton: "Play Again",
    backButton: "← Back to Arcade"
  },

  // --------------------------------------------------------------------------
  // fruitMerge.js — physics-based merge puzzle. Drop fruit, merge matching
  // pairs up into the next tier, don't let the stack cross the line.
  // --------------------------------------------------------------------------
  fruitMerge: {
    scoreLabel: "SCORE",
    nextLabel: "NEXT",
    hint: "Tap to drop a fruit — merge two of the same kind to grow it!",
    startTitle: "Ready to play?",
    startButton: "Start Game",
    loadingButton: "Loading…",
    loadFailedToast: "Couldn't load the game engine — check your connection and try again.",
    gameOverTitle: "Game Over!",
    finalScoreLabel: "Final score",
    restartButton: "Play Again",
    backButton: "← Back to Arcade"
  },

  // --------------------------------------------------------------------------
  // Calculators — same sharing pattern as arcade.items.
  // --------------------------------------------------------------------------
  calculators: {
    items: ["Sales Tax Calculator", "Take-Home Pay", "Split the Bill", "D-Day Counter"]
  },

  // --------------------------------------------------------------------------
  // intro.js — quiz landing/detail page.
  // --------------------------------------------------------------------------
  intro: {
    minutesSuffix: "~{n} min",
    startButton: "Start the Test",
    save: "Save",
    fun: "Fun",
    accurate: "Accurate",
    share: "Share"
  },

  // --------------------------------------------------------------------------
  // loading.js — the ~1.5s spinner between quiz and result.
  // --------------------------------------------------------------------------
  loading: {
    text: "Calculating your results...",
    subtext: "Just a moment..."
  },

  // --------------------------------------------------------------------------
  // result.js — result card, sharing, recommendations.
  // --------------------------------------------------------------------------
  result: {
    eyebrowTemplate: "{quizTitle} Result",
    scoreLabel: "My score",
    rankLine: "🎉 You're the {rank} person to complete this test!",
    likeButtonLabel: "I liked this test",
    copyButton: "📋 Copy My Result",
    copyTextTemplate: "[Calcury] {quizTitle} Result\n\nMy result: {title}\n\"{desc}\"\n\nTry it yourself 👉 {url}",
    shareAriaX: "Share on X (Twitter)",
    shareAriaFacebook: "Share on Facebook",
    retryAria: "Retry the test",
    recoHeading: "Want to try another test?"
  },

  // --------------------------------------------------------------------------
  // pages.js — the small static pages reachable from the menu.
  // --------------------------------------------------------------------------
  pages: {
    about: {
      title: "About Calcury",
      heading: "More fun than just numbers — Calcury",
      p1: "Calcury is a light, fun web service where you can enjoy psychology tests, balance games, mini games, and handy everyday calculators, all in one place.",
      p2: "The name blends \"Calculate\" with \"Curious\" — we want even the wait for your results to feel like part of the fun.",
      p3: "New tests and content are on the way every week, so be sure to check back often!"
    },
    tests: {
      title: "All Tests"
    },
    games: {
      title: "Arcade"
    },
    calculators: {
      title: "Cute Calculators"
    },
    contact: {
      title: "Contact Us",
      heading: "Got a question?",
      p1: "Bug reports, test ideas, and partnership inquiries are always welcome.",
      email: "contact@calcury.app",
      note: "We usually reply within 2–3 business days."
    }
  },

  // --------------------------------------------------------------------------
  // data.js quiz content. Keys mirror each quiz's `id` in data.js, and each
  // question/result is keyed by its `id` / `score` from data.js — cross-
  // referencing between the two files is just matching numbers.
  // --------------------------------------------------------------------------
  quizzes: {
    brain_test: {
      title: "Mental Age Test",
      subtitle: "Find your true age in 25 questions",
      category: "Psychology Test",
      teaser: [
        "Q: They say wisdom comes with age. But does it really?",
        "A: Sometimes it's just less energy to argue.",
        "Are you an old soul in a young body, or the other way around?",
        "25 quick questions stand between you and your real mental age —",
        "let's find out!"
      ],
      tags: ["Psychology", "Personality", "Balance", "Level Test"],
      // Shown on the social share (X/Facebook) button — written as a natural
      // sentence rather than genericized, since "my {quizTitle} is..." reads
      // awkwardly translated back into some languages. See result.copyTextTemplate
      // for the generic (clipboard-copy) version used across all quizzes.
      shareText: "[Calcury] My mental age turned out to be {resultTitle}?! \"{resultDesc}\"\nFind out your mental age too 👉",
      // Original content written for Calcury — not sourced or adapted from any
      // other quiz site. See CLAUDE.md "Content provenance" for why that matters.
      questions: {
        1: "I check the weather forecast before picking an outfit.",
        2: "I'd rather stay in on a Friday night than go out.",
        3: "I get weirdly excited about a good deal on office supplies or kitchenware.",
        4: "I stay up too late scrolling my phone even when I have somewhere to be early.",
        5: "I complain about my knees, back, or some random body part more than I used to.",
        6: "Right now, I'd choose a nap over almost any other reward.",
        7: "Loud restaurants or crowded places genuinely annoy me.",
        8: "I still get butterflies before a first date or a new social situation.",
        9: "I read the nutrition label before buying a snack.",
        10: "I've caught myself saying phrases my parents used to say, and it's a little scary.",
        11: "I'd rather get a gift card than an actual surprise gift.",
        12: "I can still pull an all-nighter and feel mostly fine the next day.",
        13: "I have a designated junk drawer and I know exactly what's in it.",
        14: "I get more excited about a good parking spot than I probably should.",
        15: "I still get excited opening a package even if I forgot what I ordered.",
        16: "I've caught myself giving unsolicited advice to someone younger than me.",
        17: "I'd pick a quiet coffee shop over a loud club, every single time.",
        18: "I still believe something amazing could happen today.",
        19: "I've said \"back when I was your age\" out loud, unironically.",
        20: "I track my spending in an app or spreadsheet.",
        21: "A freshly organized closet or drawer gives me a little thrill.",
        22: "I still hope my phone rings with good, unexpected news.",
        23: "I've picked comfort over style at least once this week.",
        24: "I plan my meals more than a day in advance.",
        25: "I still daydream about being \"discovered\" for something amazing."
      },
      results: {
        0: { title: "Age 6", desc: "You still ask \"are we there yet?\" completely unapologetically." },
        1: { title: "Age 8", desc: "You believe in magic, and honestly, good for you." },
        2: { title: "Age 10", desc: "Recess is still the best part of any day." },
        3: { title: "Age 12", desc: "You know every meme before your older siblings do." },
        4: { title: "Age 14", desc: "You have Opinions™ about everything, especially rules." },
        5: { title: "Age 16", desc: "You're one text away from a full emotional rollercoaster." },
        6: { title: "Age 18", desc: "Everything feels like the start of something huge." },
        7: { title: "Age 20", desc: "You're figuring it out — loudly, in public." },
        8: { title: "Age 22", desc: "Your fridge has three things in it and you're thriving anyway." },
        9: { title: "Age 24", desc: "You're adulting, but it's mostly improvised." },
        10: { title: "Age 26", desc: "Somewhere between \"I've got this\" and \"I have no idea.\"" },
        11: { title: "Age 28", desc: "You opened a savings account. Growth!" },
        12: { title: "Age 30", desc: "You now have genuine opinions about mattresses." },
        13: { title: "Age 33", desc: "You get a full night's sleep and proudly call it self-care." },
        14: { title: "Age 35", desc: "You've upgraded from \"fun\" to \"functional.\"" },
        15: { title: "Age 37", desc: "You know the difference between a good knife and a great one." },
        16: { title: "Age 40", desc: "You've made peace with being the \"responsible one.\"" },
        17: { title: "Age 42", desc: "Your idea of a wild night involves a really good book." },
        18: { title: "Age 45", desc: "You've started saying \"back in my day\" — and meaning it." },
        19: { title: "Age 47", desc: "You're tired in a way naps can't quite fix." },
        20: { title: "Age 50", desc: "You've earned the right to leave a party early, no explanation needed." },
        21: { title: "Age 53", desc: "Peace and quiet is basically your love language now." },
        22: { title: "Age 56", desc: "You've stopped trying to impress anyone. Strangely freeing." },
        23: { title: "Age 59", desc: "You appreciate a genuinely good chair more than you'd like to admit." },
        24: { title: "Age 62", desc: "You've made your peace with most things." },
        25: { title: "Age 65", desc: "You've reached zen. Nothing rattles you anymore." }
      }
    },
    placeholder_2: {
      title: "MBTI Balance Test",
      subtitle: "Coming soon!",
      category: "Personality Test"
    },
    placeholder_3: {
      title: "Dating Style Test",
      subtitle: "Coming soon!",
      category: "Dating Test"
    },
    placeholder_4: {
      title: "Past Life Test",
      subtitle: "Coming soon!",
      category: "Just for Fun"
    },
    placeholder_5: {
      title: "Stress Level Test",
      subtitle: "Coming soon!",
      category: "Psychology Test"
    },
    // These next five only ever appear as read-only rows in the Weekly Top 10
    // list (see data.js weeklyTop10) — they have no quiz object, so only a
    // title is needed.
    placeholder_6: { title: "Psychology From Your Expression" },
    placeholder_7: { title: "Animal Face Test" },
    placeholder_8: { title: "Workplace Burnout Test" },
    placeholder_9: { title: "Travel Style Test" },
    placeholder_10: { title: "Ideal Type Test" }
  }
};

// Calcury quiz + content STRUCTURE. Pure client-side static data — no backend.
//
// Deliberately holds no display text — titles, descriptions, question copy,
// etc. all live in js/i18n/locales/*.js, keyed by this file's `id` values
// (see quizzes.<id>.* in the locale files). This file only owns things that
// don't change with language: ids, scoring values, colors, emoji, counts.

export const quizzes = [
  {
    id: "brain_test",
    active: true,
    emoji: "🧠",
    gradient: "linear-gradient(135deg, #7F9CF5 0%, #A78BFA 100%)",
    participants: 128453,
    estMinutes: 3,
    author: "Calcury",
    // Each question offers a fixed Yes/No choice (see common.yes / common.no
    // in the locale files); `values` holds the score contributed by
    // [Yes, No] respectively. Cumulative sum across all 25 answers maps
    // directly to a result bucket of the same score in the locale file
    // (quizzes.brain_test.results.<score>) — scores run 0..questions.length,
    // so there's no separate "results" structure to keep in sync here.
    questions: [
      { id: 1, values: [1, 0] },
      { id: 2, values: [1, 0] },
      { id: 3, values: [1, 0] },
      { id: 4, values: [0, 1] },
      { id: 5, values: [1, 0] },
      { id: 6, values: [1, 0] },
      { id: 7, values: [1, 0] },
      { id: 8, values: [0, 1] },
      { id: 9, values: [1, 0] },
      { id: 10, values: [1, 0] },
      { id: 11, values: [1, 0] },
      { id: 12, values: [0, 1] },
      { id: 13, values: [1, 0] },
      { id: 14, values: [1, 0] },
      { id: 15, values: [0, 1] },
      { id: 16, values: [1, 0] },
      { id: 17, values: [1, 0] },
      { id: 18, values: [0, 1] },
      { id: 19, values: [1, 0] },
      { id: 20, values: [1, 0] },
      { id: 21, values: [1, 0] },
      { id: 22, values: [0, 1] },
      { id: 23, values: [1, 0] },
      { id: 24, values: [1, 0] },
      { id: 25, values: [0, 1] }
    ]
  },
  { id: "placeholder_2", active: false, emoji: "🎭", gradient: "linear-gradient(135deg, #F6AD55 0%, #F687B3 100%)", participants: 0, estMinutes: 3 },
  { id: "placeholder_3", active: false, emoji: "💌", gradient: "linear-gradient(135deg, #FC8181 0%, #F6AD55 100%)", participants: 0, estMinutes: 3 },
  { id: "placeholder_4", active: false, emoji: "🔮", gradient: "linear-gradient(135deg, #68D391 0%, #4FD1C5 100%)", participants: 0, estMinutes: 3 },
  { id: "placeholder_5", active: false, emoji: "🌪️", gradient: "linear-gradient(135deg, #63B3ED 0%, #7F9CF5 100%)", participants: 0, estMinutes: 3 }
];

export function getQuiz(id) {
  return quizzes.find((q) => q.id === id) || null;
}

/** Clamps a raw cumulative score into a valid result-bucket score for the quiz. */
export function clampScore(quiz, score) {
  const max = quiz.questions.length;
  return Math.max(0, Math.min(score, max));
}

// Weekly Top 10 — mock trending list for display purposes. Titles live in
// the locale files under quizzes.<quizId>.title; placeholder_6..10 only ever
// appear here (no matching entry in `quizzes` above), so their locale entry
// is title-only.
export const weeklyTop10 = [
  { rank: 1, quizId: "brain_test", emoji: "🧠" },
  { rank: 2, quizId: "placeholder_2", emoji: "🎭" },
  { rank: 3, quizId: "placeholder_3", emoji: "💌" },
  { rank: 4, quizId: "placeholder_4", emoji: "🔮" },
  { rank: 5, quizId: "placeholder_5", emoji: "🌪️" },
  { rank: 6, quizId: "placeholder_6", emoji: "😶" },
  { rank: 7, quizId: "placeholder_7", emoji: "🐰" },
  { rank: 8, quizId: "placeholder_8", emoji: "🔥" },
  { rank: 9, quizId: "placeholder_9", emoji: "🧳" },
  { rank: 10, quizId: "placeholder_10", emoji: "💘" }
];

export const menuLinks = [
  { key: "about", route: "#/about" },
  { key: "allTests", route: "#/tests" },
  { key: "games", route: "#/games" },
  { key: "calculators", route: "#/calculators" },
  { key: "contact", route: "#/contact" }
];

// Arcade mini-games. Titles live in the locale files under
// arcade.games.<id>.title, same pattern as `quizzes`. Only `apple_match` is
// `active: true` — the rest are locked placeholders (`data-action="locked"`).
export const arcadeGames = [
  { id: "apple_match", active: true, emoji: "🍎", route: "#/apple-match" },
  { id: "mini_puzzle", active: false, emoji: "🧩" },
  { id: "reaction_test", active: false, emoji: "🎯" },
  { id: "card_match", active: false, emoji: "🃏" }
];

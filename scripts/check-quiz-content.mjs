// Quiz content QA helper — no dependencies, just Node's built-in ESM loader.
//
//   node scripts/check-quiz-content.mjs
//
// Complements check-locales.mjs: that script checks the two locale files
// match *each other*; this one checks each *active* quiz in js/data.js has
// complete, self-consistent content — the thing you actually change when
// adding a new quiz (see "Adding a new quiz" in CLAUDE.md). For every active
// quiz, in every registered locale, it verifies:
//   - title / subtitle / category / shareText are present
//   - teaser / tags are non-empty arrays
//   - every question id has a quizzes.<id>.questions.<qid> entry
//   - every result bucket key has a quizzes.<id>.results.<key>.{title,desc}
// It also checks the quiz's `results` buckets (in data.js, not the locale
// files) form a contiguous, non-overlapping range with no gaps — the most
// likely mistake when hand-writing custom score ranges for a new quiz.
// Exits non-zero on any problem. Doesn't modify any files.

import { quizzes } from "../js/data.js";
import { locales } from "../js/i18n/locales/index.js";

function readPath(obj, path) {
  return path.split(".").reduce((node, key) => (node == null ? undefined : node[key]), obj);
}

function checkBucketCoverage(quiz) {
  const problems = [];
  const sorted = [...quiz.results].sort((a, b) => a.min - b.min);
  const expectedStart = sorted[0]?.min;

  let cursor = expectedStart;
  for (const bucket of sorted) {
    if (bucket.min > bucket.max) {
      problems.push(`bucket "${bucket.key}" has min (${bucket.min}) > max (${bucket.max})`);
      continue;
    }
    if (bucket.min !== cursor) {
      problems.push(`gap or overlap before bucket "${bucket.key}": expected to start at ${cursor}, starts at ${bucket.min}`);
    }
    cursor = bucket.max + 1;
  }

  return problems;
}

function checkQuizInLocale(quiz, localeCode, localeDict) {
  const problems = [];
  const base = readPath(localeDict, `quizzes.${quiz.id}`);

  if (!base) {
    problems.push(`missing quizzes.${quiz.id} entirely`);
    return problems;
  }

  for (const field of ["title", "subtitle", "category", "shareText"]) {
    if (typeof base[field] !== "string" || base[field].trim() === "") {
      problems.push(`quizzes.${quiz.id}.${field} is missing or empty`);
    }
  }
  for (const field of ["teaser", "tags"]) {
    if (!Array.isArray(base[field]) || base[field].length === 0) {
      problems.push(`quizzes.${quiz.id}.${field} should be a non-empty array`);
    }
  }

  for (const question of quiz.questions) {
    const text = readPath(base, `questions.${question.id}`);
    if (typeof text !== "string" || text.trim() === "") {
      problems.push(`quizzes.${quiz.id}.questions.${question.id} is missing or empty`);
    }
  }

  for (const bucket of quiz.results) {
    const title = readPath(base, `results.${bucket.key}.title`);
    const desc = readPath(base, `results.${bucket.key}.desc`);
    if (typeof title !== "string" || title.trim() === "") {
      problems.push(`quizzes.${quiz.id}.results.${bucket.key}.title is missing or empty`);
    }
    if (typeof desc !== "string" || desc.trim() === "") {
      problems.push(`quizzes.${quiz.id}.results.${bucket.key}.desc is missing or empty`);
    }
  }

  return problems;
}

async function main() {
  const activeQuizzes = quizzes.filter((q) => q.active);
  const localeCodes = Object.keys(locales);
  const localeDicts = {};
  for (const code of localeCodes) {
    localeDicts[code] = (await locales[code]()).default;
  }

  let hasProblems = false;

  for (const quiz of activeQuizzes) {
    console.log(`\n=== ${quiz.id} (${quiz.questions.length} questions, ${quiz.results.length} result buckets) ===`);

    const coverageProblems = checkBucketCoverage(quiz);
    if (coverageProblems.length) {
      hasProblems = true;
      console.log(`  data.js result-bucket coverage problems:`);
      coverageProblems.forEach((p) => console.log(`    - ${p}`));
    }

    for (const code of localeCodes) {
      const problems = checkQuizInLocale(quiz, code, localeDicts[code]);
      if (problems.length) {
        hasProblems = true;
        console.log(`  [${code}] ${problems.length} problem(s):`);
        problems.forEach((p) => console.log(`    - ${p}`));
      } else {
        console.log(`  [${code}] OK`);
      }
    }
  }

  console.log("");
  if (hasProblems) {
    console.log("Result: FAIL — see issues above.");
    process.exit(1);
  } else {
    console.log(`Result: PASS — ${activeQuizzes.length} active quiz(es), all locales complete and consistent.`);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

import { getQuiz } from "../data.js";
import { getSession } from "../state.js";
import { incrementCount } from "../stats.js";
import { t } from "../i18n/index.js";

const LOADING_MS = 1500;
const RANK_WAIT_CAP_MS = 2500;

function withDeadline(promise, ms) {
  return Promise.race([
    promise,
    new Promise((resolve) => setTimeout(() => resolve(null), ms))
  ]);
}

export function render(params) {
  const quiz = getQuiz(params.id);
  const session = getSession();

  if (!quiz || session.quizId !== quiz.id) {
    window.location.hash = "#/";
    return "";
  }

  return `
    <div class="loading-view">
      <div class="spinner" aria-hidden="true">
        <div class="spinner-ring"></div>
        <span class="spinner-emoji">${quiz.emoji}</span>
      </div>
      <p class="loading-text">${t("loading.text")}</p>
      <p class="loading-subtext">${t("loading.subtext")}</p>
    </div>
  `;
}

export function mount(params) {
  const quiz = getQuiz(params.id);
  if (!quiz) return;

  const minDelay = new Promise((resolve) => setTimeout(resolve, LOADING_MS));
  const rankPromise = withDeadline(
    incrementCount(`${quiz.id}_complete`).catch(() => null),
    RANK_WAIT_CAP_MS
  );

  Promise.all([minDelay, rankPromise]).then(([, rank]) => {
    const session = getSession();
    if (session.quizId !== quiz.id) return;
    const rankParam = typeof rank === "number" ? `&rank=${rank}` : "";
    window.location.hash = `#/result?id=${encodeURIComponent(quiz.id)}&score=${session.score}${rankParam}`;
  });
}

import { getQuiz } from "../data.js";
import { getSession, startQuiz } from "../state.js";
import { t } from "../i18n/index.js";

export function render(params) {
  const quiz = getQuiz(params.id);

  if (!quiz || !quiz.active) {
    window.location.hash = "#/";
    return "";
  }

  const session = getSession();
  if (session.quizId !== quiz.id || session.index >= quiz.questions.length) {
    startQuiz(quiz.id);
  }

  const s = getSession();
  const total = quiz.questions.length;
  const question = quiz.questions[s.index];
  const current = s.index + 1;
  const pct = Math.round((s.index / total) * 100);
  const questionText = t(`quizzes.${quiz.id}.questions.${question.id}`);

  return `
    <div class="quiz-view">
      <div class="quiz-progress" role="progressbar" aria-valuenow="${current}" aria-valuemin="1" aria-valuemax="${total}">
        <div class="quiz-progress-track">
          <div class="quiz-progress-fill" style="width:${pct}%"></div>
        </div>
        <span class="quiz-progress-label">${current} / ${total}</span>
      </div>

      <div class="quiz-question-wrap">
        <div class="quiz-bubble">
          <span class="quiz-bubble-badge">Q${current}</span>
          <h2 class="quiz-bubble-text">${questionText}</h2>
          <span class="quiz-bubble-tail" aria-hidden="true"></span>
        </div>
      </div>

      <div class="quiz-choices">
        <button class="quiz-choice-btn" type="button" data-action="answer" data-value="${question.values[0]}">
          ${t("common.yes")}
        </button>
        <button class="quiz-choice-btn" type="button" data-action="answer" data-value="${question.values[1]}">
          ${t("common.no")}
        </button>
      </div>
    </div>
  `;
}

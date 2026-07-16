import { getQuiz, clampScore, getResultKey, quizzes } from "../data.js";
import { getCount, formatCount, hasReacted } from "../stats.js";
import { t, formatOrdinal } from "../i18n/index.js";

function shareUrlFor(quiz) {
  return `${window.location.origin}${window.location.pathname}#/quiz?id=${encodeURIComponent(quiz.id)}`;
}

function recommendationCard(quiz) {
  const locked = !quiz.active;
  return `
    <button
      class="reco-card ${locked ? "reco-card-locked" : ""}"
      type="button"
      data-action="${locked ? "locked" : "open-quiz"}"
      data-id="${quiz.id}"
    >
      <span class="reco-card-thumb" style="background:${quiz.gradient}" aria-hidden="true">
        <span>${quiz.emoji}</span>
      </span>
      <span class="reco-card-title">${t(`quizzes.${quiz.id}.title`)}</span>
    </button>
  `;
}

export function render(params) {
  const quiz = getQuiz(params.id);
  const rawScore = Number.parseInt(params.score, 10);

  if (!quiz || Number.isNaN(rawScore)) {
    window.location.hash = "#/";
    return "";
  }

  const score = clampScore(quiz, rawScore);
  const resultKey = getResultKey(quiz, score);
  const total = quiz.questions.length;
  const quizTitle = t(`quizzes.${quiz.id}.title`);
  const resultTitle = t(`quizzes.${quiz.id}.results.${resultKey}.title`);
  const resultDesc = t(`quizzes.${quiz.id}.results.${resultKey}.desc`);
  const shareUrl = shareUrlFor(quiz);

  const shareText = t(`quizzes.${quiz.id}.shareText`, { resultTitle, resultDesc });
  const twitterHref = `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(shareUrl)}`;
  const facebookHref = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`;

  const others = quizzes.filter((q) => q.id !== quiz.id).slice(0, 4);

  const rank = Number.parseInt(params.rank, 10);
  const rankLine = Number.isFinite(rank)
    ? `<p class="result-rank">${t("result.rankLine", { rank: formatOrdinal(rank) })}</p>`
    : "";

  const liked = hasReacted("like", quiz.id);

  const copyText = t("result.copyTextTemplate", {
    quizTitle,
    title: resultTitle,
    desc: resultDesc,
    url: shareUrl
  });

  return `
    <div class="result-view">
      <div class="result-card" style="background:${quiz.gradient}">
        <p class="result-card-eyebrow">${t("result.eyebrowTemplate", { quizTitle })}</p>
        <p class="result-card-emoji" aria-hidden="true">${quiz.emoji}</p>
        <h2 class="result-card-title">${resultTitle}</h2>
        <p class="result-card-desc">${resultDesc}</p>
        <div class="result-card-score">
          <span>${t("result.scoreLabel")}</span>
          <strong>${score} / ${total}</strong>
        </div>
      </div>

      ${rankLine}

      <button
        class="like-btn ${liked ? "like-btn-active" : ""}"
        type="button"
        data-action="toggle-reaction"
        data-reaction="like"
        data-quiz-id="${quiz.id}"
        data-active-class="like-btn-active"
        data-active-icon="❤️"
        data-inactive-icon="🤍"
        aria-pressed="${liked}"
      >
        <span class="like-btn-icon" aria-hidden="true">${liked ? "❤️" : "🤍"}</span>
        <span>${t("result.likeButtonLabel")}</span>
        <span class="like-btn-count" data-role="reaction-count">–</span>
      </button>

      <button
        class="copy-btn"
        type="button"
        data-action="copy-result"
        data-copy-text="${copyText.replace(/"/g, "&quot;")}"
      >
        ${t("result.copyButton")}
      </button>

      <div class="share-row">
        <a class="share-btn share-btn-x" href="${twitterHref}" target="_blank" rel="noopener noreferrer" aria-label="${t("result.shareAriaX")}">
          <span aria-hidden="true">𝕏</span>
        </a>
        <a class="share-btn share-btn-fb" href="${facebookHref}" target="_blank" rel="noopener noreferrer" aria-label="${t("result.shareAriaFacebook")}">
          <span aria-hidden="true">f</span>
        </a>
        <button class="share-btn share-btn-retry" type="button" data-action="play-quiz" data-id="${quiz.id}" aria-label="${t("result.retryAria")}">
          <span aria-hidden="true">↻</span>
        </button>
      </div>

      <section class="section reco-section" aria-labelledby="reco-heading">
        <h3 id="reco-heading" class="section-title">${t("result.recoHeading")}</h3>
        <div class="reco-grid">
          ${others.map(recommendationCard).join("")}
        </div>
      </section>
    </div>
  `;
}

export function mount(params) {
  const quiz = getQuiz(params.id);
  if (!quiz) return;

  const countEl = document.querySelector('[data-role="reaction-count"]');
  if (!countEl) return;

  getCount(`${quiz.id}_like`)
    .then((value) => {
      countEl.textContent = formatCount(value);
    })
    .catch(() => {
      countEl.textContent = "–";
    });
}

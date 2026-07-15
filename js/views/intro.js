import { getQuiz } from "../data.js";
import { getCount, formatCount, hasReacted } from "../stats.js";
import { isSaved } from "../bookmarks.js";
import { t } from "../i18n/index.js";

function shareUrlFor(quiz) {
  return `${window.location.origin}${window.location.pathname}#/intro?id=${encodeURIComponent(quiz.id)}`;
}

function reactionButton(quiz, reaction, icon, label) {
  const active = hasReacted(reaction, quiz.id);
  return `
    <button
      class="intro-action ${active ? "intro-action-active" : ""}"
      type="button"
      data-action="toggle-reaction"
      data-reaction="${reaction}"
      data-quiz-id="${quiz.id}"
      data-active-class="intro-action-active"
      aria-pressed="${active}"
    >
      <span class="intro-action-icon" aria-hidden="true">${icon}</span>
      <span class="intro-action-label">${label}</span>
      <span class="intro-action-count" data-role="reaction-count">–</span>
    </button>
  `;
}

export function render(params) {
  const quiz = getQuiz(params.id);

  if (!quiz || !quiz.active) {
    window.location.hash = "#/";
    return "";
  }

  const saved = isSaved(quiz.id);
  const title = t(`quizzes.${quiz.id}.title`);
  const subtitle = t(`quizzes.${quiz.id}.subtitle`);
  const tags = t(`quizzes.${quiz.id}.tags`) || [];
  const teaser = t(`quizzes.${quiz.id}.teaser`) || [];

  return `
    <div class="intro-view">
      <div class="intro-hero" style="background:${quiz.gradient}">
        <span class="intro-hero-emoji" aria-hidden="true">${quiz.emoji}</span>
      </div>

      <h1 class="intro-title">${title}</h1>

      <div class="intro-meta">
        <span class="intro-meta-item"><span aria-hidden="true">👤</span> ${quiz.author || "Calcury"}</span>
        <span class="intro-meta-item"><span aria-hidden="true">▶</span> <span data-role="plays-count">${formatCount(quiz.participants)}</span></span>
        <span class="intro-meta-item"><span aria-hidden="true">🕐</span> ${t("intro.minutesSuffix", { n: quiz.estMinutes })}</span>
      </div>

      <div class="intro-teaser">
        ${teaser.map((line) => `<p>${line}</p>`).join("")}
      </div>

      <div class="intro-tags">
        ${tags.map((tag) => `<span class="intro-tag">#${tag}</span>`).join("")}
      </div>

      <button class="intro-start-btn" type="button" data-action="play-quiz" data-id="${quiz.id}">
        ${t("intro.startButton")}
      </button>

      <div class="intro-actions">
        <button
          class="intro-action ${saved ? "intro-action-active" : ""}"
          type="button"
          data-action="toggle-save"
          data-quiz-id="${quiz.id}"
          aria-pressed="${saved}"
        >
          <span class="intro-action-icon" aria-hidden="true">${saved ? "🔖" : "📑"}</span>
          <span class="intro-action-label">${t("intro.save")}</span>
        </button>
        ${reactionButton(quiz, "fun", "😆", t("intro.fun"))}
        ${reactionButton(quiz, "accurate", "🎯", t("intro.accurate"))}
        <button
          class="intro-action"
          type="button"
          data-action="share-intro"
          data-quiz-id="${quiz.id}"
          data-title="${title}"
          data-subtitle="${subtitle.replace(/"/g, "&quot;")}"
          data-url="${shareUrlFor(quiz)}"
        >
          <span class="intro-action-icon" aria-hidden="true">🔗</span>
          <span class="intro-action-label">${t("intro.share")}</span>
        </button>
      </div>
    </div>
  `;
}

function reactionCountEl(reaction) {
  const btn = document.querySelector(`[data-action="toggle-reaction"][data-reaction="${reaction}"]`);
  return btn ? btn.querySelector('[data-role="reaction-count"]') : null;
}

export function mount(params) {
  const quiz = getQuiz(params.id);
  if (!quiz) return;

  const playsEl = document.querySelector('[data-role="plays-count"]');
  const funEl = reactionCountEl("fun");
  const accurateEl = reactionCountEl("accurate");

  getCount(`${quiz.id}_complete`)
    .then((value) => {
      if (playsEl) playsEl.textContent = formatCount((quiz.participants || 0) + value);
    })
    .catch(() => {});

  getCount(`${quiz.id}_fun`)
    .then((value) => {
      if (funEl) funEl.textContent = formatCount(value);
    })
    .catch(() => {
      if (funEl) funEl.textContent = "–";
    });

  getCount(`${quiz.id}_accurate`)
    .then((value) => {
      if (accurateEl) accurateEl.textContent = formatCount(value);
    })
    .catch(() => {
      if (accurateEl) accurateEl.textContent = "–";
    });
}

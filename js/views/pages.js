import { quizzes, arcadeGames } from "../data.js";
import { t } from "../i18n/index.js";

function backHeader(title) {
  return `
    <div class="subpage-head">
      <button class="subpage-back" type="button" data-action="go" data-route="#/" aria-label="${t("header.logoAria")}">←</button>
      <h2 class="subpage-title">${title}</h2>
    </div>
  `;
}

function quizCardMini(quiz) {
  const locked = !quiz.active;
  return `
    <button
      class="quiz-card ${locked ? "quiz-card-locked" : ""}"
      data-action="${locked ? "locked" : "open-quiz"}"
      data-id="${quiz.id}"
      type="button"
    >
      <span class="quiz-card-thumb" style="background:${quiz.gradient}" aria-hidden="true">
        <span class="quiz-card-emoji">${quiz.emoji}</span>
        ${locked ? '<span class="quiz-card-lock" aria-hidden="true">🔒</span>' : ""}
      </span>
      <span class="quiz-card-body">
        <span class="quiz-card-category">${t(`quizzes.${quiz.id}.category`)}</span>
        <span class="quiz-card-title">${t(`quizzes.${quiz.id}.title`)}</span>
        <span class="quiz-card-subtitle">${locked ? t("home.comingSoonSubtitle") : t(`quizzes.${quiz.id}.subtitle`)}</span>
      </span>
    </button>
  `;
}

function gridItem(cardClass, icon, title, { locked, route } = { locked: true }) {
  return `
    <button
      class="${cardClass} ${locked ? "" : `${cardClass}-active`}"
      type="button"
      data-action="${locked ? "locked" : "go"}"
      ${locked ? "" : `data-route="${route}"`}
    >
      <span class="${cardClass}-icon" aria-hidden="true">${icon}</span>
      <span class="${cardClass}-title">${title}</span>
      ${locked ? `<span class="${cardClass}-badge">${t("common.comingSoonBadge")}</span>` : ""}
    </button>
  `;
}

function lockedGridItem(cardClass, icon, title) {
  return gridItem(cardClass, icon, title, { locked: true });
}

export function renderAbout() {
  return `
    ${backHeader(t("pages.about.title"))}
    <div class="prose-page">
      <p class="prose-emoji" aria-hidden="true">🧮</p>
      <h3>${t("pages.about.heading")}</h3>
      <p>${t("pages.about.p1")}</p>
      <p>${t("pages.about.p2")}</p>
      <p>${t("pages.about.p3")}</p>
    </div>
  `;
}

export function renderTests() {
  return `
    ${backHeader(t("pages.tests.title"))}
    <div class="quiz-grid">
      ${quizzes.map(quizCardMini).join("")}
    </div>
  `;
}

export function renderGames() {
  return `
    ${backHeader(t("pages.games.title"))}
    <div class="arcade-grid">
      ${arcadeGames
        .map((game) =>
          gridItem("arcade-card", game.emoji, t(`arcade.games.${game.id}.title`), {
            locked: !game.active,
            route: game.route
          })
        )
        .join("")}
    </div>
  `;
}

export function renderCalculators() {
  const icons = ["🧾", "💰", "🍰", "📅"];
  return `
    ${backHeader(t("pages.calculators.title"))}
    <div class="utility-grid">
      ${t("calculators.items")
        .map((title, i) => lockedGridItem("utility-card", icons[i], title))
        .join("")}
    </div>
  `;
}

export function renderContact() {
  return `
    ${backHeader(t("pages.contact.title"))}
    <div class="prose-page">
      <p class="prose-emoji" aria-hidden="true">✉️</p>
      <h3>${t("pages.contact.heading")}</h3>
      <p>${t("pages.contact.p1")}</p>
      <a class="contact-email" href="mailto:${t("pages.contact.email")}">${t("pages.contact.email")}</a>
      <p class="prose-note">${t("pages.contact.note")}</p>
    </div>
  `;
}

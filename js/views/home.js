import { quizzes, weeklyTop10, arcadeGames, getQuiz } from "../data.js";
import { getCount, formatCount } from "../stats.js";
import { t } from "../i18n/index.js";

function quizCard(quiz) {
  const locked = !quiz.active;
  const title = t(`quizzes.${quiz.id}.title`);
  const subtitle = locked ? t("home.comingSoonSubtitle") : t(`quizzes.${quiz.id}.subtitle`);

  return `
    <button
      class="quiz-card ${locked ? "quiz-card-locked" : ""}"
      data-action="${locked ? "locked" : "open-quiz"}"
      data-id="${quiz.id}"
      type="button"
      aria-label="${title}${locked ? ` (${t("common.comingSoonBadge")})` : ""}"
    >
      <span class="quiz-card-thumb" style="background:${quiz.gradient}" aria-hidden="true">
        <span class="quiz-card-emoji">${quiz.emoji}</span>
        ${locked ? '<span class="quiz-card-lock" aria-hidden="true">🔒</span>' : ""}
      </span>
      <span class="quiz-card-body">
        <span class="quiz-card-category">${t(`quizzes.${quiz.id}.category`)}</span>
        <span class="quiz-card-title">${title}</span>
        <span class="quiz-card-subtitle">${subtitle}</span>
        ${
          locked
            ? ""
            : `<span class="quiz-card-stats" data-stats-for="${quiz.id}">
                <span aria-hidden="true">❤️</span><span data-role="like">–</span>
                <span class="quiz-card-stats-dot" aria-hidden="true">·</span>
                <span aria-hidden="true">✅</span><span data-role="complete">–</span>
              </span>`
        }
      </span>
    </button>
  `;
}

function top10Row(item) {
  // `weeklyTop10` items don't all correspond to a real `quizzes` entry
  // (placeholder_6..10 are display-only rows, see data.js) — locked unless
  // we can resolve an actual, active quiz for this id.
  const referencedQuiz = getQuiz(item.quizId);
  const locked = !referencedQuiz || !referencedQuiz.active;
  return `
    <li>
      <button
        class="top10-row ${locked ? "top10-row-locked" : ""}"
        data-action="${locked ? "locked" : "open-quiz"}"
        data-id="${item.quizId}"
        type="button"
      >
        <span class="top10-rank ${item.rank <= 3 ? "top10-rank-hot" : ""}">${item.rank}</span>
        <span class="top10-emoji" aria-hidden="true">${item.emoji}</span>
        <span class="top10-title">${t(`quizzes.${item.quizId}.title`)}</span>
        <span class="top10-arrow" aria-hidden="true">›</span>
      </button>
    </li>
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

export function render() {
  const activeQuiz = quizzes.find((q) => q.active);
  const calculatorItems = t("calculators.items");
  const calculatorIcons = ["🧾", "💰"];

  return `
    <section class="section" aria-labelledby="new-quiz-heading">
      <div class="section-head">
        <h2 id="new-quiz-heading" class="section-title">${t("home.newTestsHeading")}</h2>
        <button class="section-more" type="button" data-action="go" data-route="#/tests">${t("home.seeAll")}</button>
      </div>
      <div class="quiz-grid">
        ${quizzes.map(quizCard).join("")}
      </div>
    </section>

    <section class="promo-banner" aria-label="${t(`quizzes.${activeQuiz.id}.title`)}">
      <button class="promo-banner-btn" type="button" data-action="open-quiz" data-id="${activeQuiz.id}">
        <span class="promo-banner-text">
          <span class="promo-banner-badge">${t("home.popularBadge")}</span>
          <span class="promo-banner-title">${t(`quizzes.${activeQuiz.id}.title`)}</span>
          <span class="promo-banner-desc">${t("home.promoDesc")}</span>
        </span>
        <span class="promo-banner-emoji" aria-hidden="true">${activeQuiz.emoji}</span>
      </button>
    </section>

    <section class="section" aria-labelledby="top10-heading">
      <div class="section-head">
        <h2 id="top10-heading" class="section-title">${t("home.top10Heading")}</h2>
      </div>
      <ol class="top10-list">
        ${weeklyTop10.map(top10Row).join("")}
      </ol>
    </section>

    <section class="section" aria-labelledby="arcade-heading">
      <div class="section-head">
        <h2 id="arcade-heading" class="section-title">${t("home.arcadeHeading")}</h2>
        <button class="section-more" type="button" data-action="go" data-route="#/games">${t("home.seeAll")}</button>
      </div>
      <div class="arcade-grid">
        ${arcadeGames
          .slice(0, 2)
          .map((game) =>
            gridItem("arcade-card", game.emoji, t(`arcade.games.${game.id}.title`), {
              locked: !game.active,
              route: game.route
            })
          )
          .join("")}
      </div>
    </section>

    <section class="section" aria-labelledby="utility-heading">
      <div class="section-head">
        <h2 id="utility-heading" class="section-title">${t("home.utilityHeading")}</h2>
        <button class="section-more" type="button" data-action="go" data-route="#/calculators">${t("home.seeAll")}</button>
      </div>
      <div class="utility-grid">
        ${calculatorItems
          .slice(0, 2)
          .map((title, i) => lockedGridItem("utility-card", calculatorIcons[i], title))
          .join("")}
      </div>
    </section>
  `;
}

export function mount() {
  document.querySelectorAll("[data-stats-for]").forEach((node) => {
    const quizId = node.dataset.statsFor;
    const likeEl = node.querySelector('[data-role="like"]');
    const completeEl = node.querySelector('[data-role="complete"]');

    getCount(`${quizId}_like`)
      .then((value) => {
        if (likeEl) likeEl.textContent = formatCount(value);
      })
      .catch(() => {
        if (likeEl) likeEl.textContent = "–";
      });

    getCount(`${quizId}_complete`)
      .then((value) => {
        if (completeEl) completeEl.textContent = formatCount(value);
      })
      .catch(() => {
        if (completeEl) completeEl.textContent = "–";
      });
  });
}

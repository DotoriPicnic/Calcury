import { registerRoute, initRouter, render as rerender, navigate } from "./router.js";
import { getQuiz, menuLinks } from "./data.js";
import { getSession, answerCurrent } from "./state.js";
import { showToast } from "./toast.js";
import { incrementCount, formatCount, hasReacted, markReacted } from "./stats.js";
import { toggleSaved } from "./bookmarks.js";
import { initI18n, setLocale, getLocale, onLocaleChange, t } from "./i18n/index.js";
import { locales, localeMeta } from "./i18n/locales/index.js";

import * as HomeView from "./views/home.js";
import * as IntroView from "./views/intro.js";
import * as QuizView from "./views/quiz.js";
import * as LoadingView from "./views/loading.js";
import * as ResultView from "./views/result.js";
import * as AppleMatchView from "./views/appleMatch.js";
import * as FruitMergeView from "./views/fruitMerge.js";
import {
  renderAbout,
  renderTests,
  renderGames,
  renderCalculators,
  renderContact
} from "./views/pages.js";

registerRoute("/", HomeView);
registerRoute("/intro", IntroView);
registerRoute("/quiz", QuizView);
registerRoute("/loading", LoadingView);
registerRoute("/result", ResultView);
registerRoute("/apple-match", AppleMatchView);
registerRoute("/fruit-merge", FruitMergeView);
registerRoute("/about", { render: renderAbout });
registerRoute("/tests", { render: renderTests });
registerRoute("/games", { render: renderGames });
registerRoute("/calculators", { render: renderCalculators });
registerRoute("/contact", { render: renderContact });

// Text belonging to persistent chrome (header, menu drawer, footer) that
// isn't owned by any single view's render() — refreshed on load and again
// whenever the locale changes.
function applyStaticText() {
  document.getElementById("app-logo-btn").setAttribute("aria-label", t("header.logoAria"));
  document.getElementById("hamburger-btn").setAttribute("aria-label", t("header.menuOpenAria"));
  document.getElementById("menu-drawer").setAttribute("aria-label", t("menu.title"));
  document.getElementById("menu-title").textContent = t("menu.title");
  document.getElementById("menu-close-btn").setAttribute("aria-label", t("header.menuCloseAria"));
  document.getElementById("footer-copyright").textContent = t("common.footerCopyright");
  buildMenuDrawer();
  buildLanguageSwitcher();
}

function buildMenuDrawer() {
  const list = document.getElementById("menu-links");
  list.innerHTML = menuLinks
    .map(
      (link) => `
      <li>
        <button class="menu-link" type="button" data-action="go" data-route="${link.route}">
          ${t(`menu.${link.key}`)}
        </button>
      </li>
    `
    )
    .join("");
}

function buildLanguageSwitcher() {
  const container = document.getElementById("menu-lang");
  const current = getLocale();
  container.innerHTML = `
    <span class="menu-lang-label">${t("menu.languageLabel")}</span>
    <div class="menu-lang-options">
      ${Object.keys(locales)
        .map((code) => {
          const meta = localeMeta[code];
          const active = code === current;
          return `
            <button
              class="menu-lang-btn ${active ? "menu-lang-btn-active" : ""}"
              type="button"
              data-action="set-locale"
              data-locale="${code}"
              aria-pressed="${active}"
            >
              ${meta.nativeLabel}
            </button>
          `;
        })
        .join("")}
    </div>
  `;
}

function openMenu() {
  document.getElementById("menu-drawer").classList.add("menu-drawer-open");
  document.getElementById("menu-overlay").classList.add("menu-overlay-visible");
  document.body.classList.add("menu-locked");
}

function closeMenu() {
  document.getElementById("menu-drawer").classList.remove("menu-drawer-open");
  document.getElementById("menu-overlay").classList.remove("menu-overlay-visible");
  document.body.classList.remove("menu-locked");
}

async function handleSetLocale(btn) {
  const code = btn.dataset.locale;
  if (code === getLocale()) return;
  await setLocale(code);
}

async function copyResult(btn) {
  const text = btn.dataset.copyText;

  try {
    await navigator.clipboard.writeText(text);
    showToast(t("common.copyResultToast"));
  } catch (err) {
    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.style.position = "fixed";
    textarea.style.opacity = "0";
    document.body.appendChild(textarea);
    textarea.focus();
    textarea.select();
    try {
      document.execCommand("copy");
      showToast(t("common.copyResultToast"));
    } catch (fallbackErr) {
      showToast(t("common.copyFailedToast"));
    }
    document.body.removeChild(textarea);
  }
}

async function handleToggleReaction(btn) {
  const { reaction, quizId, activeClass, activeIcon, inactiveIcon } = btn.dataset;

  if (hasReacted(reaction, quizId)) {
    showToast(t("common.alreadyReactedToast"));
    return;
  }

  const iconEl = btn.querySelector(".like-btn-icon, .intro-action-icon");
  const countEl = btn.querySelector('[data-role="reaction-count"]');
  const prevCount = countEl ? countEl.textContent : "–";

  btn.disabled = true;
  if (activeClass) btn.classList.add(activeClass);
  btn.setAttribute("aria-pressed", "true");
  if (iconEl && activeIcon) iconEl.textContent = activeIcon;

  try {
    const value = await incrementCount(`${quizId}_${reaction}`);
    markReacted(reaction, quizId);
    if (countEl) countEl.textContent = formatCount(value);
  } catch (err) {
    btn.disabled = false;
    if (activeClass) btn.classList.remove(activeClass);
    btn.setAttribute("aria-pressed", "false");
    if (iconEl && inactiveIcon) iconEl.textContent = inactiveIcon;
    if (countEl) countEl.textContent = prevCount;
    showToast(t("common.reactionFailedToast"));
  }
}

function handleToggleSave(btn) {
  const quizId = btn.dataset.quizId;
  const nowSaved = toggleSaved(quizId);
  const iconEl = btn.querySelector(".intro-action-icon");

  btn.classList.toggle("intro-action-active", nowSaved);
  btn.setAttribute("aria-pressed", String(nowSaved));
  if (iconEl) iconEl.textContent = nowSaved ? "🔖" : "📑";
  showToast(nowSaved ? t("common.savedToast") : t("common.unsavedToast"));
}

async function handleShareIntro(btn) {
  const { title, subtitle, url } = btn.dataset;
  const shareTitle = `[Calcury] ${title}`;

  if (navigator.share) {
    try {
      await navigator.share({ title: shareTitle, text: subtitle, url });
    } catch (err) {
      // User cancelled the native share sheet — not a real error.
    }
    return;
  }

  try {
    await navigator.clipboard.writeText(`${shareTitle}\n${subtitle}\n\n${url}`);
    showToast(t("common.linkCopiedToast"));
  } catch (err) {
    showToast(t("common.shareFailedToast"));
  }
}

function handleAnswer(btn) {
  const quizId = getSession().quizId;
  const quiz = getQuiz(quizId);
  if (!quiz) return;

  const value = Number.parseInt(btn.dataset.value, 10);
  const finished = answerCurrent(quiz, value);

  if (finished) {
    navigate(`#/loading?id=${encodeURIComponent(quiz.id)}`);
  } else {
    rerender();
  }
}

function onDocumentClick(event) {
  const target = event.target.closest("[data-action]");
  if (!target) return;

  const action = target.dataset.action;

  switch (action) {
    case "open-quiz":
      navigate(`#/intro?id=${encodeURIComponent(target.dataset.id)}`);
      break;
    case "play-quiz":
      navigate(`#/quiz?id=${encodeURIComponent(target.dataset.id)}`);
      break;
    case "locked":
      showToast(t("common.comingSoonToast"));
      break;
    case "go":
      navigate(target.dataset.route);
      break;
    case "answer":
      handleAnswer(target);
      break;
    case "copy-result":
      copyResult(target);
      break;
    case "toggle-reaction":
      handleToggleReaction(target);
      break;
    case "toggle-save":
      handleToggleSave(target);
      break;
    case "share-intro":
      handleShareIntro(target);
      break;
    case "set-locale":
      handleSetLocale(target);
      break;
    case "start-apple-match":
      AppleMatchView.startRound();
      break;
    case "start-fruit-merge":
      FruitMergeView.startRound();
      break;
    case "menu-open":
      openMenu();
      break;
    case "menu-close":
      closeMenu();
      break;
    default:
      break;
  }
}

function onKeydown(event) {
  if (event.key === "Escape") {
    const drawer = document.getElementById("menu-drawer");
    if (drawer.classList.contains("menu-drawer-open")) {
      closeMenu();
    }
  }
}

async function init() {
  await initI18n();
  applyStaticText();

  onLocaleChange(() => {
    applyStaticText();
    rerender();
  });

  document.addEventListener("click", onDocumentClick);
  document.addEventListener("keydown", onKeydown);

  const root = document.getElementById("view-root");
  initRouter(root, { notFound: "/" });
}

document.addEventListener("DOMContentLoaded", init);

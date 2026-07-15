// Minimal hash-based SPA router. No history push beyond native hash entries.

const routes = new Map();
let viewRoot = null;
let notFoundPath = "/";
let currentView = null;

function parseHash() {
  const raw = window.location.hash || "#/";
  const withoutHash = raw.slice(1) || "/";
  const [pathPart, queryPart] = withoutHash.split("?");
  const path = pathPart || "/";
  const params = Object.fromEntries(new URLSearchParams(queryPart || ""));
  return { path, params };
}

export function registerRoute(path, view) {
  routes.set(path, view);
}

export function render() {
  const { path, params } = parseHash();
  const view = routes.get(path) || routes.get(notFoundPath);
  const routeKey = (routes.has(path) ? path : notFoundPath).replace(/^\//, "") || "home";

  if (currentView && typeof currentView.unmount === "function") {
    currentView.unmount();
  }

  viewRoot.innerHTML = view.render(params);
  document.body.dataset.route = routeKey;
  document.getElementById("app-card").scrollTo({ top: 0, behavior: "auto" });
  window.scrollTo({ top: 0, behavior: "auto" });
  currentView = view;

  if (typeof view.mount === "function") {
    view.mount(params);
  }

  closeMenuIfOpen();
}

function closeMenuIfOpen() {
  const drawer = document.getElementById("menu-drawer");
  if (drawer && drawer.classList.contains("menu-drawer-open")) {
    drawer.classList.remove("menu-drawer-open");
    document.getElementById("menu-overlay").classList.remove("menu-overlay-visible");
    document.body.classList.remove("menu-locked");
  }
}

export function navigate(hash) {
  if (window.location.hash === hash) {
    render();
  } else {
    window.location.hash = hash;
  }
}

export function initRouter(root, { notFound = "/" } = {}) {
  viewRoot = root;
  notFoundPath = notFound;
  window.addEventListener("hashchange", render);
  if (!window.location.hash) {
    window.location.hash = "#/";
  } else {
    render();
  }
}

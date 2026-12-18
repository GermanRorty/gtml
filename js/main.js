// PENDING-REVIEW
import { initializeCatalog } from "./catalog.js";
import { handleTopScroller } from "./utils.js";

const ROUTES = {
  editor: { file: "editor.html", title: "Editor GTML" },
  estilos: { file: "estilos.html", title: "Estilos" },
  preview: { file: "preview.html", title: "Día de pierna" },
};

const HOME_VIEW = document.querySelector("#home-view");
const SPA_VIEW = document.querySelector("#spa-view");
const HOME_TITLE = document.title;
let activeRoute = "home";
let requestId = 0;

function handleDocumentClick(event) {
  if (
    event.defaultPrevented ||
    event.button !== 0 ||
    event.metaKey ||
    event.ctrlKey ||
    event.shiftKey ||
    event.altKey
  ) {
    return;
  }

  const link = event.target.closest("a[href]");
  if (!link || link.target || link.hasAttribute("download")) return;

  const href = link.getAttribute("href");
  if (href.startsWith("#")) return;

  const url = new URL(link.href, window.location.href);
  if (url.origin !== window.location.origin) return;

  const filename = url.pathname.split("/").pop();
  const route = filename === "index.html"
    ? "home"
    : Object.keys(ROUTES).find((name) => ROUTES[name].file === filename);
  if (!route) return;

  event.preventDefault();
  void navigate(route, true);
}

function routeFromHash() {
  const route = window.location.hash.slice(1);
  return Object.hasOwn(ROUTES, route) ? route : null;
}

function syncFromLocation() {
  const route = routeFromHash();
  if (route) {
    if (route !== activeRoute) void navigate(route, false);
    return;
  }

  if (activeRoute !== "home" && !document.getElementById(window.location.hash.slice(1))) {
    void navigate("home", false);
  }
}

function routeViewClass(route) {
  return route === "editor"
    ? "spa-route-editor d-flex flex-column"
    : `spa-route-${route}`;
}

function createRouteView(page, route) {
  const wrapper = document.createElement("div");
  wrapper.className = `spa-route ${page.body.className}`.trim();

  if (route !== "preview") {
    const heading = document.createElement("h1");
    heading.className = "spa-page-title ya-heading-medium";
    heading.textContent = ROUTES[route].title;
    wrapper.append(heading);
  }

  for (const child of page.body.childNodes) {
    if (child.nodeType === Node.ELEMENT_NODE && child.localName === "script") continue;
    if (child.nodeType === Node.ELEMENT_NODE && child.localName === "header") continue;
    wrapper.append(document.importNode(child, true));
  }

  return wrapper;
}

async function initializeRoute(route, view) {
  if (route === "editor") {
    const { initializeEditor } = await import("./editor.js");
    await initializeEditor(view);
  } else if (route === "preview") {
    const { initializePreview } = await import("./preview.js");
    await initializePreview(view);
  }
}

async function navigate(route, pushHistory) {
  const currentRequest = ++requestId;

  if (pushHistory) {
    window.history.pushState(
      { route },
      "",
      route === "home" ? "index.html" : `#${route}`,
    );
  }

  if (route === "home") {
    activeRoute = "home";
    SPA_VIEW.className = "";
    SPA_VIEW.replaceChildren();
    SPA_VIEW.hidden = true;
    HOME_VIEW.hidden = false;
    document.title = HOME_TITLE;
    window.scrollTo(0, 0);
    return;
  }

  const config = ROUTES[route];
  if (!config) return;

  try {
    const response = await fetch(config.file);
    if (!response.ok) throw new Error(`No se pudo cargar ${config.file}`);

    const source = await response.text();
    if (currentRequest !== requestId) return;

    const page = new DOMParser().parseFromString(source, "text/html");
    const view = createRouteView(page, route);
    SPA_VIEW.className = routeViewClass(route);
    SPA_VIEW.replaceChildren(view);
    HOME_VIEW.hidden = true;
    SPA_VIEW.hidden = false;
    activeRoute = route;
    document.title = page.title || config.title;
    window.scrollTo(0, 0);

    await initializeRoute(route, view);
  } catch (error) {
    if (currentRequest !== requestId) return;

    const note = document.createElement("p");
    note.className = "ya-alert";
    note.textContent = error instanceof Error ? error.message : "No se pudo cargar la página.";
    SPA_VIEW.className = routeViewClass(route);
    SPA_VIEW.replaceChildren(note);
    HOME_VIEW.hidden = true;
    SPA_VIEW.hidden = false;
    activeRoute = route;
  }
}

function startApp() {
  initializeCatalog();
  document.addEventListener("click", handleDocumentClick);
  window.addEventListener("popstate", syncFromLocation);
  window.addEventListener("hashchange", syncFromLocation);

  const initialRoute = routeFromHash();
  if (initialRoute) void navigate(initialRoute, false);
  handleTopScroller();
}

startApp();

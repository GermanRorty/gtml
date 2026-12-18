// PENDING-REVIEW
import { translate } from "./gtml.js";

const PAGE_SOURCE_URL = "./pages/page.gtml";

function renderSample(root, source) {
  try {
    root.replaceChildren(translate(source).fragment);
  } catch (error) {
    showError(root, error instanceof Error ? error.message : "No se pudo traducir la muestra.");
  }
}

function showError(root, message) {
  const note = document.createElement("p");
  note.className = "ya-alert";
  note.textContent = message;
  root.replaceChildren(note);
}

export async function initializePreview(root = document) {
  const previewRoot = root.querySelector("#preview-root");
  if (!previewRoot) return;

  try {
    const response = await fetch(PAGE_SOURCE_URL);
    if (!response.ok) throw new Error("No se pudo cargar pages/page.gtml");
    renderSample(previewRoot, await response.text());
  } catch (error) {
    showError(
      previewRoot,
      error instanceof Error ? error.message : "No se pudo cargar el ejemplo.",
    );
  }

  previewRoot.classList.add("ready");
}

if (!document.querySelector("#spa-view") && document.querySelector("#preview-root")) {
  void initializePreview();
}

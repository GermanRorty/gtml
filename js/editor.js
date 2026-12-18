// PENDING-REVIEW
import { translate } from "./gtml.js";

const PAGE_SOURCE_URL = "./pages/page.gtml";
const FALLBACK_SOURCE = "<headline level=\"1\">Mi rutina</headline>";
const PREVIEW_MODE_CLASS = "is-preview-visible";

function showError(preview, message) {
  const note = document.createElement("p");
  note.className = "ya-alert";
  note.textContent = message;
  preview.replaceChildren(note);
}

function renderEditor(src, preview) {
  try {
    const { fragment } = translate(src.value);
    preview.replaceChildren(fragment);
  } catch (error) {
    showError(preview, error instanceof Error ? error.message : "No se pudo traducir el GTML.");
  }
}

function toggleEditorView(workspace, button) {
  const showingPreview = workspace.classList.toggle(PREVIEW_MODE_CLASS);
  button.textContent = showingPreview ? "Volver al texto" : "Ver resultado";
  button.setAttribute("aria-pressed", String(showingPreview));
}

export async function initializeEditor(root = document) {
  const src = root.querySelector("#src");
  const preview = root.querySelector("#preview");
  const workspace = root.querySelector(".editor-workspace");
  const viewToggle = root.querySelector(".editor-view-toggle");
  if (!src || !preview) return;

  try {
    const response = await fetch(PAGE_SOURCE_URL);
    if (!response.ok) throw new Error("No se pudo cargar pages/page.gtml");
    src.value = (await response.text()).trim();
  } catch (error) {
    src.value = FALLBACK_SOURCE;
    showError(preview, error instanceof Error ? error.message : "No se pudo cargar el ejemplo.");
  }

  if (workspace && viewToggle) {
    viewToggle.addEventListener("click", () => toggleEditorView(workspace, viewToggle));
  }

  src.addEventListener("input", () => renderEditor(src, preview));
  renderEditor(src, preview);
}

if (!document.querySelector("#spa-view") && document.querySelector("#src")) {
  void initializeEditor();
}

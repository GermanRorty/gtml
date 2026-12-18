// PENDING-REVIEW
const HTML_VOID = new Set([
  "area", "base", "br", "col", "embed", "hr", "img", "input",
  "link", "meta", "source", "track", "wbr",
]);

let map = null;
let loadError = null;

async function loadMap() {
  try {
    const response = await fetch(new URL("../data/gtml.json", import.meta.url));
    if (!response.ok) throw new Error("No se pudo cargar data/gtml.json");
    map = await response.json();
  } catch (error) {
    loadError = error instanceof Error
      ? error
      : new Error("No se pudo cargar data/gtml.json");
  }
}

export function getMap() {
  if (!map) throw loadError ?? new Error("El diccionario no está cargado");
  return map;
}

export function translate(src) {
  if (!map) throw loadError ?? new Error("El diccionario no está cargado");
  const tpl = document.createElement("template");
  tpl.innerHTML = src ?? "";
  repairVoid(tpl.content, map);

  const fragment = document.createDocumentFragment();
  for (const child of [...tpl.content.childNodes]) {
    fragment.append(convert(child, map));
  }
  return { fragment, html: pretty(fragment) };
}

function repairVoid(root, dict) {
  const nodes = [...root.querySelectorAll("*")].reverse();
  for (const el of nodes) {
    if (!isVoid(el.localName, dict)) continue;
    const parent = el.parentNode;
    const after = el.nextSibling;
    while (el.firstChild) parent.insertBefore(el.firstChild, after);
  }
}

function isVoid(name, dict) {
  const canonical = dict.aliases[name] ?? name;
  return dict.void.includes(canonical);
}

function convert(node, dict) {
  if (node.nodeType === Node.TEXT_NODE || node.nodeType === Node.COMMENT_NODE) {
    return node.cloneNode(true);
  }
  if (node.nodeType !== Node.ELEMENT_NODE) return node.cloneNode(true);

  const canonical = dict.aliases[node.localName] ?? node.localName;
  const entry = dict.tags[canonical];
  let htmlName = entry?.html ?? node.localName;
  if (canonical === "headline") {
    const rawLevel = node.getAttribute("level");
    const level = rawLevel === null || rawLevel === "" ? 1 : Number(rawLevel);
    htmlName = Number.isInteger(level) && level >= 1 && level <= 6
      ? `h${level}`
      : "h1";
  }
  if (htmlName === "script") htmlName = "span";

  const el = document.createElement(htmlName);
  el.setAttribute("data-gtml", canonical);

  for (const attr of [...node.attributes]) {
    if (canonical === "headline" && attr.name === "level") continue;
    applyAttr(el, attr.name, attr.value, dict);
  }
  if (el.localName === "button" && !el.hasAttribute("type")) el.type = "button";

  if (!isVoid(canonical, dict)) {
    for (const child of [...node.childNodes]) {
      el.append(convert(child, dict));
    }
  }

  return el;
}

function applyAttr(el, name, value, dict) {
  if (name.startsWith("on")) return;

  const real = dict.attrs[name] ?? name;
  const styleValue = value === "" ? (dict.attrDefaults?.[name] ?? value) : value;
  const styles = new Set(dict.styleAttrs);
  if (styles.has(real)) el.style.setProperty(real, styleValue);
  else el.setAttribute(real, styleValue);
}

function pretty(fragment) {
  return [...fragment.childNodes]
    .map((node) => serializeNode(node, 0))
    .filter(Boolean)
    .join("\n");
}

function serializeNode(node, depth) {
  if (node.nodeType === Node.TEXT_NODE) {
    if (!node.data.trim()) return "";
    return `${pad(depth)}${escapeText(node.data.trim())}`;
  }
  if (node.nodeType === Node.COMMENT_NODE) return "";
  if (node.nodeType !== Node.ELEMENT_NODE) return "";

  const attrs = [...node.attributes].map(serializeAttr).filter(Boolean).join(" ");
  const open = attrs ? `<${node.localName} ${attrs}>` : `<${node.localName}>`;
  if (HTML_VOID.has(node.localName)) return `${pad(depth)}${open}`;

  const children = [...node.childNodes]
    .map((child) => serializeNode(child, depth + 1))
    .filter(Boolean);
  if (children.length === 0) return `${pad(depth)}${open}</${node.localName}>`;
  if (children.length === 1 && [...node.childNodes].every((child) => child.nodeType === Node.TEXT_NODE)) {
    return `${pad(depth)}${open}${escapeText(node.textContent.trim())}</${node.localName}>`;
  }
  return `${pad(depth)}${open}\n${children.join("\n")}\n${pad(depth)}</${node.localName}>`;
}

function serializeAttr(attr) {
  if (attr.value === "") return attr.name;
  return `${attr.name}="${escapeAttr(attr.value)}"`;
}

function pad(depth) {
  return "  ".repeat(depth);
}

function escapeText(value) {
  return value.replaceAll("&", "&amp;").replaceAll("<", "&lt;");
}

function escapeAttr(value) {
  return value.replaceAll("&", "&amp;").replaceAll('"', "&quot;");
}

await loadMap();

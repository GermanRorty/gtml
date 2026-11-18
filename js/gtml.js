// PENDING-REVIEW
let map = null;
let loadError = null;
try {
  const response = await fetch(new URL("../data/gtml.json", import.meta.url));
  if (!response.ok) throw new Error("No se pudo cargar data/gtml.json");
  map = await response.json();
} catch (error) {
  loadError = error instanceof Error ? error : new Error("No se pudo cargar data/gtml.json");
}

const HTML_VOID = new Set([
  "area", "base", "br", "col", "embed", "hr", "img", "input",
  "link", "meta", "source", "track", "wbr",
]);

export function getMap() {
  if (!map) throw loadError ?? new Error("El diccionario no está cargado");
  return map;
}

export function translate(src, { mirror = false } = {}) {
  if (!map) throw loadError ?? new Error("El diccionario no está cargado");
  const tpl = document.createElement("template");
  tpl.innerHTML = src ?? "";
  repairVoid(tpl.content, map);

  const fragment = document.createDocumentFragment();
  for (const child of [...tpl.content.childNodes]) {
    fragment.append(convert(child, map, mirror));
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

function convert(node, dict, mirror) {
  if (node.nodeType === Node.TEXT_NODE || node.nodeType === Node.COMMENT_NODE) {
    return node.cloneNode(true);
  }
  if (node.nodeType !== Node.ELEMENT_NODE) return node.cloneNode(true);

  const canonical = dict.aliases[node.localName] ?? node.localName;
  const entry = dict.tags[canonical];
  let htmlName = entry?.html ?? node.localName;
  if (htmlName === "script") htmlName = "span";

  const el = document.createElement(htmlName);
  el.setAttribute("data-gtml", canonical);

  for (const attr of [...node.attributes]) {
    applyAttr(el, attr.name, attr.value, dict, mirror);
  }
  if (el.localName === "button" && !el.hasAttribute("type")) el.type = "button";

  if (!isVoid(canonical, dict)) {
    for (const child of [...node.childNodes]) {
      el.append(convert(child, dict, mirror));
    }
  }

  if (!hasContent(el)) fill(el, canonical);
  return el;
}

function applyAttr(el, name, value, dict, mirror) {
  if (name.startsWith("on")) return;

  if (mirror && name === "lean") {
    el.style.setProperty("font-weight", value || "300");
    return;
  }
  if (mirror && name === "bulky") {
    el.style.setProperty("font-weight", value || "700");
    return;
  }

  const table = mirror ? { ...dict.attrs, ...dict.mirror } : dict.attrs;
  const real = table[name] ?? name;
  const styles = new Set(dict.styleAttrs);
  if (mirror) {
    for (const target of Object.values(dict.mirror)) styles.add(target);
  }
  if (styles.has(real)) el.style.setProperty(real, value);
  else el.setAttribute(real, value);
}

function hasContent(el) {
  for (const child of el.childNodes) {
    if (child.nodeType === Node.ELEMENT_NODE) return true;
    if (child.nodeType === Node.TEXT_NODE && child.data.trim()) return true;
  }
  return false;
}

function fill(el, name) {
  const setLike = ["dumbbell", "barbell", "cable"];
  if (setLike.includes(name)) {
    const text = formatSet(el.dataset);
    if (text) el.textContent = text;
    return;
  }
  const { liters, grams, mg, scoops, flavor, routine } = el.dataset;
  if (name === "water-bottle" && liters) el.textContent = `${liters} L`;
  else if (name === "creatine" && grams) el.textContent = `${grams} g`;
  else if (name === "caffeine" && mg) el.textContent = `${mg} mg`;
  else if (name === "whey-protein") {
    const parts = [];
    if (scoops) parts.push(scoops === "1" ? "1 scoop" : `${scoops} scoops`);
    if (flavor) parts.push(flavor);
    if (parts.length) el.textContent = parts.join(" · ");
  } else if (name === "day" && routine) el.textContent = routine;
}

function formatSet(data) {
  const parts = [];
  if (data.exercise) parts.push(data.exercise);
  if (data.load && data.reps) parts.push(`${data.load} × ${data.reps}`);
  else if (data.load) parts.push(data.load);
  else if (data.reps) parts.push(`× ${data.reps}`);
  if (data.sets) parts.push(`${data.sets} series`);
  return parts.join(" · ");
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

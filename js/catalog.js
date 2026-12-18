// PENDING-REVIEW
import { getMap, translate } from "./gtml.js";

function renderCard(name, tag, map, root) {
  const card = document.createElement("article");
  card.className = "ya-card ya-card-default ya-margin-small";
  card.id = `tag-${name}`;

  const content = document.createElement("div");
  content.className = "tag-card-content";

  const overview = document.createElement("div");
  overview.className = "tag-overview";

  const identifiers = document.createElement("div");
  identifiers.className = "tag-identifiers";
  identifiers.append(
    line("tag-gtml d-inline-flex justify-content-center", `<${name}>`),
    line("tag-html d-inline-flex justify-content-center", htmlLabel(name, tag)),
  );
  overview.append(identifiers, line("tag-summary", tag.summary));

  const aliases = Object.entries(map.aliases)
    .filter(([, target]) => target === name)
    .map(([alias]) => alias);
  if (aliases.length) overview.append(line("tag-alias", `También ${aliases.join(", ")}`));

  content.append(overview);
  if (tag.attrs.length) {
    const attributes = document.createElement("div");
    attributes.className = "tag-attributes";

    const attributeList = document.createElement("div");
    attributeList.className = "tag-attribute-list";
    for (const attr of tag.attrs) {
      attributeList.append(renderAttribute(attr, map, name));
    }

    attributes.append(attributeList);
    content.append(attributes);
  }

  card.append(content);
  handleCardExpansion(card, name, tag, root);
  return card;
}

function renderExample(tag) {
  const source = document.createElement("pre");
  source.className = "ya-pre ya-width-1-1";
  source.textContent = tag.example;

  const preview = document.createElement("div");
  preview.className = "ya-card ya-card-default ya-padding ya-width-1-1";

  const html = document.createElement("pre");
  html.className = "ya-pre ya-width-1-1";

  const { fragment, html: translatedHtml } = translate(tag.example);
  preview.append(fragment);
  html.textContent = translatedHtml;

  const copyButton = document.createElement("button");
  copyButton.type = "button";
  copyButton.className = "ya-button";
  copyButton.textContent = "Copiar HTML";
  copyButton.addEventListener("click", () => copyText(translatedHtml));

  const content = document.createElement("div");
  content.className = "ya-grid ya-grid-small";
  content.append(source, preview, html, copyButton);
  return content;
}

function addPair(list, name, value) {
  const term = document.createElement("dt");
  term.textContent = name;

  const detail = document.createElement("dd");
  detail.textContent = value;
  list.append(term, detail);
}

function line(className, text) {
  const element = document.createElement("span");
  element.className = className;
  element.textContent = text;
  return element;
}

function renderAttribute(name, map, tagName) {
  const attribute = document.createElement("button");
  const htmlName = map.attrs[name] ?? name;
  const tooltipId = `attribute-info-${tagName}-${name}`;
  const descriptionText = map.attrDescriptions?.[name] ?? "Descripción pendiente.";
  const defaultValue = map.attrDefaults?.[name];
  attribute.className = "tag-attribute";
  attribute.type = "button";
  attribute.setAttribute("aria-expanded", "false");
  attribute.setAttribute("aria-describedby", tooltipId);
  attribute.setAttribute(
    "aria-label",
    `${name} se traduce a ${htmlName}. Mostrar significado.`,
  );

  const label = document.createElement("code");
  label.className = "tag-attribute-name";
  label.textContent = name;

  const htmlBadge = document.createElement("span");
  htmlBadge.className = "tag-attribute-html";
  htmlBadge.setAttribute("aria-hidden", "true");
  htmlBadge.textContent = htmlName;

  const tooltip = document.createElement("span");
  tooltip.className = "tag-attribute-tooltip";
  tooltip.id = tooltipId;
  tooltip.setAttribute("role", "tooltip");
  tooltip.append(line("tag-attribute-tooltip-title", `HTML: ${htmlName}`));
  tooltip.append(line("tag-attribute-tooltip-copy", descriptionText));
  if (defaultValue) {
    tooltip.append(line("tag-attribute-tooltip-default", `Valor por defecto: ${defaultValue}`));
  }

  attribute.append(label, htmlBadge, tooltip);
  attribute.addEventListener("click", (event) => {
    event.stopPropagation();
    const shouldExpand = attribute.getAttribute("aria-expanded") !== "true";
    attribute.closest("#zones")?.querySelectorAll(".tag-attribute[aria-expanded='true']")
      .forEach((openAttribute) => openAttribute.setAttribute("aria-expanded", "false"));
    attribute.setAttribute("aria-expanded", String(shouldExpand));
  });
  return attribute;
}

function htmlLabel(name, tag) {
  return name === "headline" ? "<h1> … <h6>" : `<${tag.html}>`;
}

function handleCardExpansion(card, name, tag, root) {
  card.addEventListener("click", (event) => {
    const selectedCard = event.target.closest(".ya-card");
    if (!selectedCard) return;

    root.querySelectorAll("#zones .ya-card").forEach((item) => {
      if (item !== selectedCard) item.classList.remove("ya-card-expanded");
    });

    selectedCard.classList.add("ya-card-expanded");
    renderOnVisor(renderCardContent(name, tag), root);
  });
}

function renderOnVisor(content, root) {
  root.querySelector("#visor-container")?.replaceChildren(content);
}

function renderCardContent(name, tag) {
  const panel = document.createElement("section");
  panel.className = "ya-card ya-card-default ya-padding";

  const title = document.createElement("h2");
  title.textContent = `<${name}> → ${htmlLabel(name, tag)}`;

  const summary = document.createElement("p");
  summary.textContent = tag.summary;

  panel.append(title, summary, renderExample(tag));
  return panel;
}

async function copyText(text) {
  await navigator.clipboard.writeText(text);
}

function appendTagLink(list, label, target) {
  const item = document.createElement("li");
  const link = document.createElement("a");
  link.className = "d-block";
  link.href = `#tag-${target}`;
  link.textContent = `<${label}>`;
  item.append(link);
  list.append(item);
}

function renderIndexNavBar(map, navList) {
  navList.replaceChildren();

  for (const zone of map.zones) {
    const item = document.createElement("li");
    item.className = "index-section";

    const header = document.createElement("div");
    header.className = "index-section-head d-flex align-items-center gap-2";

    const zoneLink = document.createElement("a");
    zoneLink.className = "index-section-link";
    zoneLink.href = `#${zone.id}`;
    zoneLink.textContent = zone.title;

    const toggle = document.createElement("button");
    toggle.className = "index-section-toggle d-grid place-items-center";
    toggle.type = "button";
    toggle.setAttribute("aria-expanded", "false");
    toggle.setAttribute("aria-label", `Mostrar etiquetas de ${zone.title}`);

    const chevron = document.createElement("span");
    chevron.className = "index-chevron";
    chevron.setAttribute("aria-hidden", "true");
    toggle.append(chevron);

    const tagList = document.createElement("ul");
    tagList.className = "index-sublist list-unstyled d-grid gap-1";
    tagList.id = `index-tags-${zone.id}`;
    tagList.hidden = true;
    toggle.setAttribute("aria-controls", tagList.id);
    toggle.addEventListener("click", () => {
      const expanded = toggle.getAttribute("aria-expanded") !== "true";
      toggle.setAttribute("aria-expanded", String(expanded));
      toggle.setAttribute(
        "aria-label",
        `${expanded ? "Ocultar" : "Mostrar"} etiquetas de ${zone.title}`,
      );
      tagList.hidden = !expanded;
    });

    for (const [name, tag] of Object.entries(map.tags)) {
      if (tag.zone === zone.id) appendTagLink(tagList, name, name);
    }

    for (const [alias, target] of Object.entries(map.aliases)) {
      if (map.tags[target]?.zone === zone.id) appendTagLink(tagList, alias, target);
    }

    header.append(zoneLink, toggle);
    item.append(header, tagList);
    navList.append(item);
  }
}

export function initializeCatalog(root = document) {
  const map = getMap();
  const zones = root.querySelector("#zones");
  const globals = root.querySelector("#globals");
  const navList = root.querySelector(".side-container.index-container .index-list");
  if (!zones || !globals || !navList) return;

  zones.replaceChildren();
  globals.replaceChildren();

  for (const zone of map.zones) {
    const section = document.createElement("section");
    section.id = zone.id;

    const heading = document.createElement("h2");
    heading.className = "ya-heading-small";
    heading.textContent = zone.title;

    const grid = document.createElement("div");
    grid.className = "ya-grid ya-grid-small";
    section.append(heading, grid);

    for (const [name, tag] of Object.entries(map.tags)) {
      if (tag.zone === zone.id) grid.append(renderCard(name, tag, map, root));
    }
    zones.append(section);
  }

  for (const name of map.globalAttrs) {
    const defaultValue = map.attrDefaults?.[name];
    const description = defaultValue
      ? `${map.attrs[name]} (por defecto ${defaultValue})`
      : map.attrs[name];
    addPair(globals, name, description);
  }

  renderIndexNavBar(map, navList);

  root.addEventListener("click", (event) => {
    if (event.target.closest(".tag-attribute")) return;
    root.querySelectorAll(".tag-attribute[aria-expanded='true']")
      .forEach((attribute) => attribute.setAttribute("aria-expanded", "false"));
  });

  root.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") return;
    root.querySelectorAll(".tag-attribute[aria-expanded='true']")
      .forEach((attribute) => attribute.setAttribute("aria-expanded", "false"));
  });
}

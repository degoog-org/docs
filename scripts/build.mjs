import { cp, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import {
  allPages,
  componentGroupIcons,
  componentPages,
  deprecatedPages,
  developerOutline,
  developerPages,
  movedPages,
  siteUrl,
  userPages
} from "../src/data/pages.mjs";
import { fragmentToMarkdown, linker, pageToMarkdown, quoted } from "./markdown.mjs";
import { markNextVersion } from "./next-version.mjs";

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const outDir = root;
const obsoleteDist = join(root, "dist");
const markdownFile = (file) => file.replace(/\.html$/, ".md");
const generatedOutputs = [
  ...allPages.map((page) => page.file),
  ...allPages.map((page) => markdownFile(page.file)),
  "llms.txt",
  "llms-full.txt",
  "migration-skill.md",
  ...Object.keys(movedPages),
  "components",
  "deprecated",
  "style.css",
  "docs.js",
  "docs-ui.js",
  "search-index.json",
  "search-index.js",
  "images",
  "fontawesome",
  "placeholders",
  "examples"
];

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

const HTML_ENTITIES = {
  "&amp;": "&",
  "&lt;": "<",
  "&gt;": ">",
  "&quot;": '"',
  "&#39;": "'",
  "&nbsp;": " "
};

const plainText = (html) =>
  html
    .replace(/<(script|style)[^>]*>[\s\S]*?<\/\1>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&[a-z#0-9]+;/gi, (entity) => HTML_ENTITIES[entity.toLowerCase()] || " ")
    .replace(/\s+/g, " ")
    .trim();

const rootFor = (file) => "../".repeat(file.split("/").length - 1);

const idsIn = (html) => [...html.matchAll(/\sid="([^"]+)"/g)].map((match) => match[1]);

const readSource = (page) => readFile(join(root, page.source), "utf8");

function banner(label, text) {
  return `<div class="block-note block-important">
  <span class="block-label">${label}</span>
  <p>${text}</p>
</div>`;
}

function pageBanner(page, base) {
  if (page.newSystem) {
    return banner(
      "This is the new extension system",
      `Plugins written the old way still work, but not for long! We plan on removing the old system in March 2027. If you made one please <a href="${base}developer-moving.html">move it</a> before then or it will likely stop working. In the meantime, the old docs are under <a href="${base}deprecated/developer.html">Deprecated</a>.`
    );
  }

  if (!deprecatedPages.includes(page)) return "";

  return banner(
    "This is the old extension system",
    `Everything here still works, but not for long! We plan on removing it in March 2027. If you made a plugin this way, please <a href="${base}developer-moving.html">move it to the new system</a> before then or it will likely stop working. Starting a new one? Go straight to <a href="${base}developer.html">the new docs</a>, it's a lot easier.`
  );
}

async function hashForwarder(page) {
  const target = movedPages[page.file];
  if (!target) return "";

  const ids = idsIn(await readSource(deprecatedPages.find((entry) => entry.file === target)));
  return `
    <script>
      if (${JSON.stringify(ids)}.indexOf(location.hash.slice(1)) !== -1) {
        location.replace("${target}" + location.search + location.hash);
      }
    </script>`;
}

async function splitAnchors(from, base) {
  const parts = allPages.filter((page) => page.splitFrom === from);
  const anchors = await Promise.all(
    parts.map(async (page) => idsIn(await readSource(page)).map((id) => [id, base + page.file]))
  );
  return anchors.flat();
}

async function redirectPage(from) {
  const base = rootFor(from);
  const target = base + movedPages[from];
  const anchors = await splitAnchors(from, base);

  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <title>Moved - Degoog Docs</title>
    <link rel="canonical" href="${target}" />
    <script>
      var anchors = new Map(${JSON.stringify(anchors)});
      location.replace((anchors.get(location.hash.slice(1)) || "${target}") + location.search + location.hash);
    </script>
    <noscript><meta http-equiv="refresh" content="0; url=${target}" /></noscript>
  </head>
  <body>
    <p><a href="${target}">This page moved</a></p>
  </body>
</html>
`;
}

function navItem(page, base) {
  return `<a href="${base}${page.file}" class="degoog-docs-nav-item" data-page="${page.file}">
              <i class="fa-solid ${page.icon} fa-lg"></i>
              <span class="degoog-docs-nav-item-name">${escapeHtml(page.navTitle)}</span>
            </a>`;
}

const newDocsLink = { file: "developer.html", navTitle: "New docs", icon: "fa-arrow-left" };

const componentsLink = { file: "components/index.html", navTitle: "Components", icon: "fa-cubes" };

const backLink = { file: "developer.html", navTitle: "Back to docs", icon: "fa-arrow-left" };

const developerByFile = new Map([...developerPages, componentsLink].map((page) => [page.file, page]));

const listed = new Set(developerOutline.flatMap((entry) => (typeof entry === "string" ? [entry] : entry.files)));

const developerNav = [
  ...developerOutline.map((entry) =>
    typeof entry === "string"
      ? developerByFile.get(entry)
      : { ...entry, pages: entry.files.map((file) => developerByFile.get(file)) }
  ),
  ...developerPages.filter((page) => !listed.has(page.file))
];

const componentNav = [...new Set(componentPages.map((page) => page.group))].map((title) => {
  const pages = componentPages.filter((page) => page.group === title);
  return pages.length === 1 ? pages[0] : { title, icon: componentGroupIcons[title], pages };
});

function navGroup({ title, icon, pages }, current, base) {
  const open = pages.includes(current);
  const children = open
    ? `<div class="doc-nav-children">${pages.map((page) => navItem(page, base)).join("\n")}</div>`
    : "";
  return `<div class="doc-nav-group${open ? " doc-nav-group-open" : ""}">
            <a href="${base}${pages[0].file}" class="degoog-docs-nav-item doc-nav-parent" data-group="${escapeHtml(title)}">
              <i class="fa-solid ${icon} fa-lg"></i>
              <span class="degoog-docs-nav-item-name">${escapeHtml(title)}</span>
              <i class="fa-solid ${open ? "fa-chevron-down" : "fa-chevron-right"} doc-nav-chevron"></i>
            </a>
            ${children}
          </div>`;
}

function navEntries(entries, current, base) {
  return entries
    .map((entry) => (entry.pages ? navGroup(entry, current, base) : navItem(entry, base)))
    .join("\n");
}

function navSection(title, pages, base) {
  return `<div class="doc-nav-section">
            <div class="doc-nav-section-title">${escapeHtml(title)}</div>
            ${pages.map((page) => navItem(page, base)).join("\n")}
          </div>`;
}

const modeOf = (page) => {
  if (deprecatedPages.includes(page)) return "deprecated";
  if (componentPages.includes(page)) return "components";
  return userPages.includes(page) ? "user" : "developer";
};

function modeSwitch(mode, base) {
  if (mode === "deprecated" || mode === "components") return "";

  const active = (name) => (mode === name ? "doc-mode-active" : "");
  return `<div class="doc-mode-switch" aria-label="Documentation mode">
            <a href="${base}index.html" data-doc-mode="user" class="doc-mode-option ${active("user")}">User docs</a>
            <a href="${base}developer.html" data-doc-mode="developer" class="doc-mode-option ${active("developer")}">Developer docs</a>
          </div>`;
}

function sidebarNav(mode, base, current) {
  if (mode === "user") return navSection("User docs", userPages, base);
  if (mode === "developer") {
    return `<div class="doc-nav-section">
            <div class="doc-nav-section-title">Developer docs</div>
            ${navEntries(developerNav, current, base)}
          </div>`;
  }
  if (mode === "components") {
    return `${navItem(backLink, base)}
          <div class="doc-nav-section">${navEntries(componentNav, current, base)}</div>`;
  }

  return `${navItem(newDocsLink, base)}
          ${navSection("Deprecated", deprecatedPages, base)}`;
}

async function renderPage(page, content) {
  const base = rootFor(page.file);
  const mode = modeOf(page);

  return `<!doctype html>
<html lang="en" data-theme="light">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>${escapeHtml(page.title)}</title>${await hashForwarder(page)}
    <link rel="alternate" type="text/markdown" href="${markdownFile(page.file.split("/").pop())}" />
    <script>
      (function () {
        try {
          var t = localStorage.getItem("ade:theme");
          if (t !== "light" && t !== "dark") {
            t = window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
          }
          document.documentElement.setAttribute("data-theme", t);
        } catch (e) {}
      })();
    </script>
    <link rel="icon" href="${base}images/degoog-logo.png" />
    <link rel="stylesheet" href="${base}fontawesome/css/all.min.css" />
    <link rel="stylesheet" href="${base}style.css" />
  </head>
  <body>
    <div class="degoog-docs-layout" data-doc-mode="${mode}" data-doc-page="${page.file}" data-doc-root="${base}">
      <header class="degoog-docs-mobile-header">
        <button id="degoog-docs-burger" type="button" class="degoog-docs-btn degoog-docs-btn-burger" aria-label="Open navigation">
          <i class="fa-solid fa-bars"></i>
        </button>
        <span class="degoog-docs-mobile-title">Degoog Docs</span>
      </header>
      <div class="degoog-docs-content">
        <aside class="degoog-docs-sidebar">
          <div class="degoog-docs-sidebar-brand">
            <img src="${base}images/degoog-logo.png" alt="degoog logo" class="degoog-docs-brand-img" onerror="this.style.display = 'none'" />
            <a href="${base}index.html" class="degoog-docs-brand-name">Degoog Docs</a>
          </div>
          ${modeSwitch(mode, base)}
          <div class="degoog-docs-sidebar-search">
            <div class="doc-search-wrap">
              <input type="search" id="doc-search-input" class="degoog-docs-input doc-search" placeholder="Search docs..." autocomplete="off" />
              <button type="button" class="doc-search-clear degoog-docs-btn" aria-label="Clear search" style="display: none">Clear</button>
              <span class="doc-search-count"></span>
            </div>
          </div>
          <nav class="degoog-docs-nav" aria-label="Documentation">
            ${sidebarNav(mode, base, page)}
          </nav>
          <div class="degoog-docs-sidebar-actions">
            <button id="doc-theme-toggle" type="button" class="degoog-docs-btn" aria-label="Toggle theme">
              <i class="fa-solid fa-circle-half-stroke"></i>
            </button>
          </div>
        </aside>
        <main class="degoog-docs-main">
${pageBanner(page, base)}
${content}
        </main>
      </div>
      <div id="degoog-docs-backdrop" class="degoog-docs-backdrop"></div>
    </div>
    <script src="${base}search-index.js"></script>
    <script src="${base}docs.js"></script>
    <script src="${base}docs-ui.js"></script>
  </body>
</html>
`;
}

const pageFiles = new Set(allPages.map((page) => page.file));
const readLlms = async (name) => (await readFile(join(root, "src", "llms", name), "utf8")).trim();
const about = await readLlms("about.md");
const oldSystem = await readLlms("old-system.md");

function markdownOf(page, content) {
  const link = linker({ siteUrl, file: page.file, source: page.source, pageFiles, movedPages });
  const options = { source: page.source, link };
  const note = deprecatedPages.includes(page)
    ? quoted(oldSystem)
    : page.newSystem && fragmentToMarkdown(pageBanner(page, rootFor(page.file)), options);
  return pageToMarkdown(content, { ...options, note });
}

const llmsSections = [
  { title: "User docs", pages: userPages },
  { title: "Developer docs", pages: developerPages },
  { title: "Components", pages: componentPages },
  { title: "Old extension system, deprecated", pages: deprecatedPages }
];

function llmsIndex() {
  const sections = llmsSections.map(({ title, pages }) => {
    const links = pages.map(
      (page) => `- [${page.navTitle}](${siteUrl}${markdownFile(page.file)}): ${page.description}`
    );
    return `## ${title}\n\n${links.join("\n")}`;
  });
  return `${[about, oldSystem, ...sections].join("\n\n")}\n`;
}

function llmsFull(markdown) {
  const pages = llmsSections
    .flatMap((section) => section.pages)
    .filter((page) => !deprecatedPages.includes(page))
    .map((page) => `Page: ${siteUrl}${page.file}\n\n${markdown.get(page).trim()}`);
  return `${[about, oldSystem, ...pages].join("\n\n---\n\n")}\n`;
}

await rm(obsoleteDist, { recursive: true, force: true });

for (const output of generatedOutputs) {
  await rm(join(outDir, output), { recursive: true, force: true });
}

await cp(join(root, "assets", "style.css"), join(outDir, "style.css"));
await cp(join(root, "assets", "docs.js"), join(outDir, "docs.js"));
await cp(join(root, "assets", "docs-ui.js"), join(outDir, "docs-ui.js"));
await cp(join(root, "assets", "images"), join(outDir, "images"), { recursive: true });
await cp(join(root, "assets", "placeholders"), join(outDir, "placeholders"), { recursive: true });
await cp(join(root, "assets", "fontawesome"), join(outDir, "fontawesome"), { recursive: true });
await cp(join(root, "assets", "examples"), join(outDir, "examples"), { recursive: true });

const searchEntries = [];
const markdown = new Map();

for (const page of allPages) {
  const content = await readSource(page);
  const output = join(outDir, page.file);
  await mkdir(dirname(output), { recursive: true });
  await writeFile(output, await renderPage(page, content), "utf8");
  markdown.set(page, markdownOf(page, content));
  await writeFile(join(outDir, markdownFile(page.file)), markdown.get(page), "utf8");
  searchEntries.push({
    file: page.file,
    title: page.navTitle,
    deprecated: deprecatedPages.includes(page),
    description: page.description,
    text: plainText(content)
  });
}

await cp(join(root, "src", "llms", "migration-skill.md"), join(outDir, "migration-skill.md"));
await writeFile(join(outDir, "llms.txt"), llmsIndex(), "utf8");
await writeFile(join(outDir, "llms-full.txt"), llmsFull(markdown), "utf8");

for (const from of Object.keys(movedPages)) {
  if (allPages.some((page) => page.file === from)) continue;
  await writeFile(join(outDir, from), await redirectPage(from), "utf8");
}

await writeFile(
  join(outDir, "search-index.js"),
  `window.DEGOOG_SEARCH_INDEX = ${JSON.stringify(searchEntries)};\n`,
  "utf8"
);

await writeFile(
  join(outDir, "search-index.json"),
  `${JSON.stringify(
    allPages.map(({ file, navTitle, title, description }) => ({ file, navTitle, title, description })),
    null,
    2
  )}\n`,
  "utf8"
);

if (process.env.DOCS_CHANNEL === "develop") await markNextVersion(outDir, generatedOutputs);

console.log(`Built ${allPages.length} pages into ${outDir}`);

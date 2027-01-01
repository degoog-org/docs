import { spawn, spawnSync } from "node:child_process";
import { mkdir, mkdtemp, readdir, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { optionProblems } from "./options.mjs";

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const pages = join(root, "src", "pages", "components");
const out = join(root, "assets", "examples");
const check = process.argv.includes("--check");
const core = process.argv.slice(2).find((arg) => !arg.startsWith("--"));
const port = process.env.PORT || "4318";
const base = `http://127.0.0.1:${port}`;

if (!core) {
  console.error("Usage: node scripts/examples.mjs <path to a built degoog> [--check]");
  process.exit(1);
}

const unescapeHtml = (text) =>
  text.replaceAll("&lt;", "<").replaceAll("&gt;", ">").replaceAll("&quot;", '"').replaceAll("&amp;", "&");

const asPlugin = (name, jsx) => {
  if (jsx.startsWith("import ")) return `${jsx}\n`;
  const used = [...new Set([...jsx.matchAll(/<([A-Z]\w*)/g)].map((match) => match[1]))].sort();
  return `import { ${[...used, "extension"].join(", ")} } from "degoog";

export default extension({
  name: "${name}",
  command: {
    trigger: "${name}",
    execute: () => (
      <>
${jsx}
      </>
    ),
  },
});
`;
};

const examples = [];
const sources = (await readdir(pages)).filter((name) => name.endsWith(".html")).sort().map((name) => join(pages, name));
for (const file of [...sources, join(root, "src", "pages", "developer", "design.html")]) {
  const source = await readFile(file, "utf8");
  const blocks = source.matchAll(
    /<pre data-example="([a-z-]+)"(?: data-height="([0-9.]+rem)")?><code>([\s\S]*?)<\/code><\/pre>/g
  );
  for (const [, name, height, code] of blocks) {
    examples.push({ name, height, code: asPlugin(name, unescapeHtml(code)) });
  }
}

const work = await mkdtemp(join(tmpdir(), "degoog-examples-"));
for (const { name, code } of examples) {
  await mkdir(join(work, "plugins", `${name}-example`), { recursive: true });
  await writeFile(join(work, "plugins", `${name}-example`, "index.jsx"), code);
}

const coreModule = (path) => JSON.stringify(join(resolve(core), "src", path));
const coreScripts = {
  tabs: `import { initSwitchTabs } from ${coreModule("client/utils/dom/switch-tabs")};\ninitSwitchTabs();\n`,
  dialog: `import ${coreModule("client/toolkit/dialog")};\nwindow.scopedT = () => () => "Close";\n`,
  fields: `import { initPluginFields } from ${coreModule("client/utils/dom/plugin-fields")};\ninitPluginFields();\n`,
  chart: `import { initChartKeys } from ${coreModule("client/utils/dom/chart-keys")};\ninitChartKeys();\n`,
  copy: `import "./copied";\nimport { initCopyButtons } from ${coreModule("client/utils/dom/copy-buttons")};\ninitCopyButtons();\n`
};
const REACHES_OUT = /\bfetch\(|XMLHttpRequest|WebSocket|EventSource|sendBeacon|localStorage|sessionStorage|document\.cookie|\bimport\(/;

const bundle = async (name, entry) => {
  await writeFile(join(work, "copied.ts"), 'window.scopedT = () => () => "Copied";\n');
  const from = join(work, `${name}.ts`);
  const to = join(work, `${name}.js`);
  await writeFile(from, entry);
  const built = spawnSync("bun", ["build", from, "--format=iife", "--minify", `--outfile=${to}`], { cwd: core });
  if (built.status !== 0) throw new Error(`Could not bundle core's ${name} script: ${built.stderr}`);
  const script = await readFile(to, "utf8");
  if (REACHES_OUT.test(script)) throw new Error(`core's ${name} script now makes requests or stores things`);
  return script;
};

const scriptsFor = (html) =>
  [
    /role="tab"/.test(html) && "tabs",
    /<degoog-dialog/.test(html) && "dialog",
    /<degoog-dialog/.test(html) && "reopen",
    /popovertarget=/.test(html) && "popover",
    /data-degoog-copy=/.test(html) && "copy",
    /data-degoog-(range|clear)\b/.test(html) && "fields",
    /class="degoog-chart[ "]/.test(html) && "chart"
  ].filter(Boolean);

const server = spawn("bun", ["run", "src/server/index.ts"], {
  cwd: core,
  stdio: "ignore",
  env: {
    ...process.env,
    DEGOOG_DATA_DIR: join(work, "data"),
    DEGOOG_PLUGINS_DIR: join(work, "plugins"),
    DEGOOG_PORT: port,
    DEGOOG_BIND_ADDRESS: "127.0.0.1"
  }
});

const get = async (path) => {
  const response = await fetch(new URL(path, base));
  if (!response.ok) throw new Error(`${path} answered ${response.status}`);
  return response;
};

const ready = async () => {
  for (let tries = 0; tries < 120; tries++) {
    try {
      return await get("/search?q=x");
    } catch {
      await new Promise((resolve) => setTimeout(resolve, 500));
    }
  }
  throw new Error("degoog did not start. Is it built? Try: bun run build");
};

const files = new Map();

const stylesheets = async (html) => {
  const names = [];
  for (const [tag] of html.matchAll(/<link\b[^>]*>/g)) {
    const href = tag.match(/href="(\/public\/[^"]+\.css)[^"]*"/)?.[1];
    if (!href || !tag.includes('rel="stylesheet"') || href.includes("fontawesome")) continue;
    const name = href.split("/").pop();
    const css = await (await get(href)).text();
    for (const [, font] of css.matchAll(/url\("(fonts\/[^"]+)"\)/g)) {
      const file = await get(new URL(font, new URL(href, base)).pathname);
      files.set(join("core", font), Buffer.from(await file.arrayBuffer()));
    }
    files.set(join("core", name), Buffer.from(css));
    names.push(name);
  }
  return names;
};

const local = (html) =>
  html.replace(
    /src="\/api\/proxy\/image\?url=([^&"]*)[^"]*"/g,
    (_, url) => `src="../images/${url.endsWith(".ico") ? "degoog-logo.png" : "example-cat.svg"}"`
  );

const steady = (html) => {
  const ids = [...new Set([...html.matchAll(/id="((?:popover|tabs)-[a-z0-9]+)/g)].map((match) => match[1]))];
  return ids.reduce((out, id, i) => out.replaceAll(id, `${id.split("-")[0]}-${i + 1}`), html);
};

const STAGE = `<style>
#results-list > .command-result.command-result {
  box-sizing: border-box;
  max-width: calc(40.75rem + 3rem);
  margin: 0 auto;
  padding: 1.5rem;
}
#results-list > .command-result.command-result > :first-child { margin-top: 0; }
#results-list > .command-result.command-result > :last-child:not([popover]) { margin-bottom: 0; }
#results-list.small > .command-result.command-result > p { width: fit-content; margin-inline: auto; }
#results-list > .command-result.command-result:has([data-tooltip]) { padding: 2.5rem; }
#results-list > .command-result.command-result:has(> .result-item) { padding-block: 0.5rem; }
</style>`;

const isSmall = (html) => /^<div class="command-result"[^>]*><p>/.test(html);

const frame = (sheets, body, height) => `<!doctype html>
<html lang="en" dir="ltr" data-favicon-shape="circle">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<link rel="stylesheet" href="core/${sheets[0]}">
<link rel="stylesheet" href="../fontawesome/css/all.min.css">
${sheets.slice(1).map((name) => `<link rel="stylesheet" href="core/${name}">`).join("\n")}
<base target="_blank">
${STAGE}
</head>
<body class="has-results">
<div id="results-list"${isSmall(body) ? ' class="small"' : ""}${height ? ` style="min-height: ${height}"` : ""}>${body}</div>
${scriptsFor(body).map((name) => `<script src="core/${name}.js"></script>`).join("\n")}
</body>
</html>
`;

try {
  const sheets = await stylesheets(await (await ready()).text());
  for (const [name, entry] of Object.entries(coreScripts)) {
    files.set(join("core", `${name}.js`), Buffer.from(await bundle(name, entry)));
  }
  files.set(join("core", "popover.js"), Buffer.from('document.querySelector("[popovertarget]").click();\n'));
  files.set(
    join("core", "reopen.js"),
    Buffer.from('document.querySelector("dialog").addEventListener("close",(e)=>setTimeout(()=>e.target.showModal(),800));\n')
  );
  for (const { name, height, code } of examples) {
    const trigger = code.match(/trigger: "([^"]+)"/)[1];
    const { html } = await (await get(`/api/command?q=!${trigger}`)).json();
    if (!html?.includes("data-ext")) throw new Error(`${name} drew nothing`);
    const body = steady(local(html));
    if (/(src|srcset)="(\/|https?:)/.test(body)) throw new Error(`${name} would load something the docs can't serve`);
    files.set(`${name}.html`, Buffer.from(frame(sheets, body, height)));
  }
} finally {
  const exited = new Promise((resolve) => server.once("exit", resolve));
  server.kill();
  await exited;
  await rm(work, { recursive: true, force: true });
}

if (check) {
  const stale = [];
  for (const [name, content] of files) {
    const saved = await readFile(join(out, name)).catch(() => null);
    if (!saved || !saved.equals(content)) stale.push(name);
  }
  console.log(stale.length ? `Out of date: ${stale.join(", ")}` : `${examples.length} examples up to date`);
  const problems = await optionProblems(core, pages);
  console.log(problems.length ? problems.join("\n") : "Every component has a page and every option is listed");
  process.exit(stale.length || problems.length ? 1 : 0);
}

await rm(out, { recursive: true, force: true });
for (const [name, content] of files) {
  await mkdir(dirname(join(out, name)), { recursive: true });
  await writeFile(join(out, name), content);
}
console.log(`Drew ${examples.length} examples into ${out}`);

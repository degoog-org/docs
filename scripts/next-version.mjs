import { readFile, readdir, stat, writeFile } from "node:fs/promises";
import { extname, join } from "node:path";
import { siteUrl } from "../src/data/pages.mjs";

const nextUrl = `${siteUrl}develop/`;
const image = "ghcr.io/degoog-org/degoog:develop";
const cliBeta = "curl -fsSL https://raw.githubusercontent.com/degoog-org/cli/develop/install.sh | sh -s -- --beta";
const noTexts = new Set(["images", "fontawesome", "placeholders"]);
const main = '<main class="degoog-docs-main">';

const htmlNote = `<div class="block-note block-important">
  <span class="block-label">Next version</span>
  <p>These docs are for the next version of degoog, built from <code>develop</code>. For the version that's out, read the <a href="${siteUrl}">official docs</a>.</p>
  <p>To try it, run the image <code>${image}</code>. This installs the CLI beta:</p>
  <pre><code>${cliBeta}</code></pre>
</div>`;

const textNote = [
  `> These docs are for the next version of degoog, built from \`develop\`. For the version that's out, read the [official docs](${siteUrl}).`,
  `> To try it, run the image \`${image}\`. This installs the CLI beta: \`${cliBeta}\``
].join("\n>\n");

const asHtml = (html) =>
  html
    .replace(/<meta charset="utf-8"\s*\/?>/i, (tag) => `${tag}\n    <meta name="robots" content="noindex" />`)
    .replace(main, () => `${main}\n${htmlNote}`);

const asText = (text) => text.replace(/^# .*$/m, (heading) => `${heading}\n\n${textNote}`);

const marks = { ".html": asHtml, ".md": asText, ".txt": asText };

async function filesIn(path) {
  const found = await stat(path).catch(() => null);
  if (!found) return [];
  if (!found.isDirectory()) return [path];
  const names = await readdir(path);
  return (await Promise.all(names.map((name) => filesIn(join(path, name))))).flat();
}

export async function markNextVersion(outDir, outputs) {
  const wanted = outputs.filter((output) => !noTexts.has(output)).map((output) => filesIn(join(outDir, output)));
  const files = new Set((await Promise.all(wanted)).flat());

  for (const file of files) {
    const mark = marks[extname(file)];
    if (!mark) continue;
    const text = await readFile(file, "utf8");
    await writeFile(file, mark(text.replaceAll(siteUrl, nextUrl)), "utf8");
  }
}

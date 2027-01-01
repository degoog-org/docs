import { createReadStream, statSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { createServer } from "node:http";
import { extname, join, normalize, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { dirname } from "node:path";
import { siteUrl } from "../src/data/pages.mjs";

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const port = Number(process.env.PORT || 4173);
const host = process.env.HOST || "127.0.0.1";
const linked = [".html", ".md", ".txt"];
const types = {
  ".css": "text/css; charset=utf-8",
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".md": "text/markdown; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".png": "image/png",
  ".webp": "image/webp",
  ".svg": "image/svg+xml",
  ".woff2": "font/woff2"
};

createServer(async (req, res) => {
  const asked = /^[\w.-]+(:\d+)?$/.test(req.headers.host) ? req.headers.host : `127.0.0.1:${port}`;
  const localUrl = `http://${asked}/`;
  const url = new URL(req.url || "/", localUrl);
  const requested = url.pathname.endsWith("/") ? `${url.pathname}index.html` : url.pathname;
  const file = normalize(join(root, requested));
  if (
    requested.includes("/.") ||
    !file.startsWith(root + sep) ||
    !statSync(file, { throwIfNoEntry: false })?.isFile()
  ) {
    res.writeHead(404, { "content-type": "text/plain; charset=utf-8" });
    res.end("Not found");
    return;
  }
  res.writeHead(200, {
    "content-type": types[extname(file)] || "application/octet-stream",
    "cache-control": "no-store"
  });
  if (linked.includes(extname(file))) {
    res.end((await readFile(file, "utf8")).replaceAll(siteUrl, localUrl));
    return;
  }
  createReadStream(file).pipe(res);
}).listen(port, host, () => {
  console.log(`Serving ${root} at http://${host}:${port}`);
});

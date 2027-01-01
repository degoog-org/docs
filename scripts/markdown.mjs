const VOID = new Set(["br", "img"]);
const INLINE = new Set(["a", "br", "code", "em", "i", "img", "kbd", "span", "strong"]);
const BLOCK = new Set([
  "blockquote", "dd", "div", "dl", "dt", "figcaption", "figure", "h1", "h2", "h3", "h4", "iframe", "li", "ol", "p",
  "pre", "table", "tbody", "td", "th", "thead", "tr", "ul"
]);

const ENTITIES = { amp: "&", lt: "<", gt: ">", quot: '"', nbsp: " ", larr: "\u2190", rarr: "\u2192", ndash: "\u2013" };

const TAG = /<([a-zA-Z][\w-]*)((?:\s+[^\s"'>/=]+(?:\s*=\s*(?:"[^"]*"|'[^']*'|[^\s"'=<>`]+))?)*)\s*(\/?)>/y;
const CLOSE = /<\/([a-zA-Z][\w-]*)\s*>/y;
const ATTRIBUTE = /([^\s"'>/=]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g;

const failure = (source, line, what) => new Error(`Can't turn ${source} into Markdown, line ${line}: ${what}`);

const parse = (html, source) => {
  const root = { tag: "div", attrs: {}, children: [] };
  const stack = [root];
  let at = 0;
  const lineAt = () => html.slice(0, at).split("\n").length;
  const fail = (what) => {
    throw failure(source, lineAt(), what);
  };
  const decode = (text) =>
    text.replace(/&(#x?[0-9a-fA-F]+|[a-zA-Z]+);/g, (entity, name) => {
      if (name.startsWith("#x")) return String.fromCodePoint(parseInt(name.slice(2), 16));
      if (name.startsWith("#")) return String.fromCodePoint(Number(name.slice(1)));
      return ENTITIES[name] ?? fail(`unknown entity ${entity}`);
    });
  const text = (value) => value && stack.at(-1).children.push({ text: decode(value), line: lineAt() });
  const match = (pattern) => {
    pattern.lastIndex = at;
    return pattern.exec(html);
  };

  while (at < html.length) {
    const next = html.indexOf("<", at);
    if (next === -1) {
      text(html.slice(at));
      break;
    }
    text(html.slice(at, next));
    at = next;
    if (html.startsWith("<!--", at)) {
      const end = html.indexOf("-->", at);
      if (end === -1) fail("a comment that never ends");
      at = end + 3;
      continue;
    }
    const close = match(CLOSE);
    if (close) {
      const open = stack.pop();
      if (!stack.length || open.tag !== close[1].toLowerCase()) fail(`</${close[1]}> closes <${open.tag}>`);
      at = CLOSE.lastIndex;
      continue;
    }
    const opened = match(TAG);
    if (!opened) {
      if (/^<[a-zA-Z/]/.test(html.slice(at, at + 2))) fail(`a tag that can't be read: ${html.slice(at, at + 60)}`);
      text("<");
      at += 1;
      continue;
    }
    const tag = opened[1].toLowerCase();
    if (!INLINE.has(tag) && !BLOCK.has(tag)) fail(`<${tag}> has no Markdown`);
    const attrs = Object.fromEntries(
      [...opened[2].matchAll(ATTRIBUTE)].map(([, name, a, b, c]) => [name, decode(a ?? b ?? c ?? "")])
    );
    const node = { tag, attrs, children: [], line: lineAt() };
    stack.at(-1).children.push(node);
    if (!VOID.has(tag) && !opened[3]) stack.push(node);
    at = TAG.lastIndex;
  }
  if (stack.length > 1) fail(`<${stack.at(-1).tag}> is never closed`);
  return root.children;
};

const textOf = (node) => (node.tag ? node.children.map(textOf).join("") : node.text);

const hasClass = (node, name) => (node.attrs?.class ?? "").split(" ").includes(name);

const longestTicks = (text, pattern) => Math.max(0, ...(text.match(pattern) ?? []).map((run) => run.trim().length));

const ticks = (text) => {
  const fence = "`".repeat(longestTicks(text, /`+/g) + 1);
  const pad = text.startsWith("`") || text.endsWith("`") ? " " : "";
  return `${fence}${pad}${text}${pad}${fence}`;
};

const wrapped = (mark, text) => {
  const inner = text.trim();
  if (!inner) return text;
  return `${text.match(/^\s*/)[0]}${mark}${inner}${mark}${text.match(/\s*$/)[0]}`;
};

export const quoted = (markdown) =>
  markdown
    .trim()
    .split("\n")
    .map((each) => (each ? `> ${each}` : ">"))
    .join("\n");

const converter = ({ source, link }) => {
  const fail = (node, what) => {
    throw failure(source, node.line, what);
  };

  const image = (node) => {
    if (node.attrs.alt === undefined) fail(node, "a picture without alt text");
    return `![${node.attrs.alt.replace(/[[\]]/g, "\\$&")}](${link(node.attrs.src, node)})`;
  };

  const inline = (node) => {
    if (!node.tag) {
      return node.text.replace(/\s+/g, " ").replace(/[*`]/g, "\\$&").replace(/<(?=[a-zA-Z/!])/g, "\\<");
    }
    if (!INLINE.has(node.tag)) fail(node, `<${node.tag}> can't sit inside a line of text`);
    if (node.tag === "br") return " ";
    if (node.tag === "img") return image(node);
    if (node.tag === "code" || node.tag === "kbd") {
      if (node.children.some((child) => child.tag)) fail(node, `a tag inside <${node.tag}>`);
      return ticks(textOf(node).replace(/\s+/g, " ").trim());
    }
    const inner = line(node.children);
    if (node.tag === "a") {
      if (!node.attrs.href) fail(node, "a link without an address");
      return `[${inner.trim()}](${link(node.attrs.href, node)})`;
    }
    if (node.tag === "strong" || hasClass(node, "block-label")) return wrapped("**", inner);
    if (node.tag === "em") return wrapped("*", inner);
    return inner;
  };

  const line = (nodes) => nodes.map(inline).join("").replace(/ {2,}/g, " ");

  const blocks = (nodes) => {
    const out = [];
    let run = [];
    const flush = () => {
      const text = line(run).trim();
      if (text) out.push(text);
      run = [];
    };
    nodes.forEach((node, i) => {
      if (!node.tag || INLINE.has(node.tag)) return run.push(node);
      flush();
      const text = block(node, nodes.slice(i + 1).find((each) => each.tag));
      if (text) out.push(text);
    });
    flush();
    return out.join("\n\n");
  };

  const list = (node) => {
    const start = Number(node.attrs.start ?? 1);
    return node.children
      .filter((child) => child.tag || child.text.trim())
      .map((item, i) => {
        if (item.tag !== "li") fail(item, "something between the items of a list");
        const marker = node.tag === "ol" ? `${start + i}. ` : "- ";
        return marker + blocks(item.children).replace(/\n(?=.)/g, `\n${" ".repeat(marker.length)}`);
      })
      .join("\n");
  };

  const cell = (node) => {
    const parts = node.children.flatMap((child) => (child.tag === "p" ? [...child.children, { text: " " }] : [child]));
    return line(parts).trim().replaceAll("|", "\\|");
  };

  const table = (node) => {
    const parts = (parent) => parent.children.filter((child) => child.tag || child.text.trim());
    const rowsIn = (parent) =>
      parts(parent).flatMap((child) => {
        if (child.tag === "tr") return [{ head: parent.tag === "thead", cells: parts(child) }];
        if (child.tag === "thead" || child.tag === "tbody") return rowsIn(child);
        return fail(child, "something in a table that isn't a row");
      });
    const rows = rowsIn(node);
    const width = Math.max(...rows.map((row) => row.cells.length));
    const write = (cells) => `| ${Array.from({ length: width }, (_, i) => cells[i] ?? "").join(" | ")} |`;
    const head = rows[0].head ? rows.shift().cells.map(cell) : [];
    return [write(head), write(Array(width).fill("---")), ...rows.map((row) => write(row.cells.map(cell)))].join("\n");
  };

  const code = (node) => {
    const inner = node.children.find((child) => child.tag === "code");
    const language = node.attrs["data-example"] ? "jsx" : (inner?.attrs.class?.match(/language-(\S+)/)?.[1] ?? "");
    const text = textOf(node).replace(/^\n/, "").trimEnd();
    const fence = "`".repeat(Math.max(2, longestTicks(text, /^\s*`{3,}/gm)) + 1);
    return `${fence}${language}\n${text}\n${fence}`;
  };

  const figure = (node) =>
    blocks(
      node.children
        .filter((child) => !(child.tag === "img" && hasClass(child, "doc-shot-dark")))
        .map((child) => (child.tag === "img" ? { tag: "p", attrs: {}, children: [child] } : child))
    );

  const heading = (node) => {
    const [first, ...rest] = node.children.filter((child) => child.tag || child.text.trim());
    const crumb = node.tag === "h1" && first?.tag === "a" && textOf(first).trim() === "Degoog" && rest.length;
    return `${"#".repeat(Number(node.tag[1]))} ${line(crumb ? rest : node.children).trim()}`;
  };

  const block = (node, next) => {
    switch (node.tag) {
      case "h1":
      case "h2":
      case "h3":
      case "h4":
        return heading(node);
      case "p":
        return line(node.children).trim();
      case "pre":
        return code(node);
      case "ul":
      case "ol":
        return list(node);
      case "table":
        return table(node);
      case "figure":
        return figure(node);
      case "figcaption":
        return wrapped("*", line(node.children).trim());
      case "dt":
        return wrapped("**", line(node.children).trim());
      case "blockquote":
        return quoted(blocks(node.children));
      case "div":
        return hasClass(node, "block-note") ? quoted(blocks(node.children)) : blocks(node.children);
      case "dl":
      case "dd":
        return blocks(node.children);
      case "iframe": {
        const name = node.attrs.src?.match(/examples\/([\w-]+)\.html$/)?.[1];
        if (!name || next?.attrs["data-example"] !== name) fail(node, "a frame without its code right under it");
        return "";
      }
      default:
        return fail(node, `<${node.tag}> in the wrong place`);
    }
  };

  return blocks;
};

export function linker({ siteUrl, file, source, pageFiles, movedPages }) {
  return (href, node) => {
    if (href.startsWith("#")) return href;
    const url = new URL(href, new URL(file, siteUrl));
    if (!url.href.startsWith(siteUrl)) return url.href;
    const path = url.href.slice(siteUrl.length).split(/[?#]/)[0] || "index.html";
    if (!path.endsWith(".html")) return url.href;
    const target = movedPages[path] ?? path;
    if (!pageFiles.has(target)) throw failure(source, node.line, `no page at ${href}`);
    return `${siteUrl}${target.replace(/\.html$/, ".md")}${url.hash}`;
  };
}

export const fragmentToMarkdown = (html, options) => converter(options)(parse(html, options.source));

export function pageToMarkdown(html, { source, link, note }) {
  const render = converter({ source, link });
  const nodes = parse(html, source);
  const title = nodes.findIndex((node) => node.tag === "h1" || (node.tag && hasClass(node, "doc-page-header")));
  if (title === -1) throw new Error(`Can't turn ${source} into Markdown: it doesn't start with a title`);
  const parts = [render(nodes.slice(0, title + 1)), note, render(nodes.slice(title + 1))];
  return `${parts.filter(Boolean).join("\n\n")}\n`;
}

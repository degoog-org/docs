import { readFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { join, resolve } from "node:path";
import { componentPages } from "../src/data/pages.mjs";

const NOT_COMPONENTS = ["Fragment", "raw"];
const PROPS_TYPE = { Tabs: "PageTabsProps" };

const codesIn = (html) =>
  [...html.matchAll(/<code>([\s\S]*?)<\/code>/g)].map((match) => match[1].replaceAll("&quot;", "").replaceAll('"', ""));

const documented = (page) => {
  const rows = new Map();
  const table = page.split('<h2 id="options">')[1] ?? "";
  for (const [, name, text] of table.matchAll(/<tr>\s*<td>([\s\S]*?)<\/td>\s*<td>([\s\S]*?)<\/td>/g)) {
    const names = name.trim() === "between the tags" ? ["children"] : codesIn(name);
    for (const each of names) rows.set(each, codesIn(text));
  }
  return rows;
};

export async function optionProblems(core, pages) {
  const home = resolve(core);
  const ts = createRequire(join(home, "package.json"))("typescript");
  const { config } = ts.readConfigFile(join(home, "tsconfig.json"), ts.sys.readFile);
  const entry = join(home, "src/shared/ui/toolkit/components.ts");
  const program = ts.createProgram([entry], ts.parseJsonConfigFileContent(config, ts.sys, home).options);
  const checker = program.getTypeChecker();
  const names = checker
    .getExportsOfModule(checker.getSymbolAtLocation(program.getSourceFile(entry)))
    .map((symbol) => symbol.getName())
    .filter((name) => !NOT_COMPONENTS.includes(name));

  const interfaces = new Map();
  for (const file of program.getSourceFiles()) {
    if (!file.fileName.includes("/src/shared/ui/")) continue;
    ts.forEachChild(file, (node) => {
      if (ts.isInterfaceDeclaration(node)) interfaces.set(node.name.text, node);
    });
  }

  const valuesOf = (property, node) => {
    const type = checker.getNonNullableType(checker.getTypeOfSymbolAtLocation(property, node));
    return (type.isUnion() ? type.types : [type]).filter((each) => each.isStringLiteral()).map((each) => each.value);
  };

  const problems = componentPages
    .filter((page) => !page.file.endsWith("/index.html") && !names.includes(page.navTitle))
    .map((page) => `${page.navTitle} has a page, but plugins can no longer import it`);

  for (const name of names) {
    const file = `${name.toLowerCase()}.html`;
    const page = await readFile(join(pages, file), "utf8").catch(() => null);
    if (!page || !componentPages.some((each) => each.file === `components/${file}`)) {
      problems.push(`${name} has no page`);
      continue;
    }
    const type = PROPS_TYPE[name] ?? `${name}Props`;
    const node = interfaces.get(type);
    if (!node) {
      problems.push(`${name} has no ${type} type to read its options from`);
      continue;
    }
    const rows = documented(page);
    const properties = checker.getPropertiesOfType(checker.getTypeAtLocation(node));
    for (const property of properties) {
      const option = property.getName();
      if (!rows.has(option)) {
        problems.push(`${name}: ${option} is not in the options table`);
        continue;
      }
      for (const value of valuesOf(property, node)) {
        if (!rows.get(option).includes(value)) problems.push(`${name}: ${option} can be "${value}", the table doesn't say so`);
      }
    }
    for (const option of rows.keys()) {
      if (!properties.some((property) => property.getName() === option)) {
        problems.push(`${name}: the table has ${option}, core doesn't`);
      }
    }
  }
  return problems;
}

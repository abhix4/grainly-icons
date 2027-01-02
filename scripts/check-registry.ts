import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { ICON_LIST } from "../icons";
import { getIconCommand, PACKAGE_MANAGERS, registryTemplate } from "../lib/package-manager";
import { searchRank } from "../lib/icon-search";

const read = (path: string) => readFileSync(path, "utf8");
const registry = JSON.parse(read("registry.json"));
const renderer = read("utils/pixel-icon.tsx");
const license = read("LICENSE-LUCIDE");
const titles = ICON_LIST.map(({ title }) => title).sort();
const masks = new Set<string>();
const runners = { npm: "npx", pnpm: "pnpm dlx", yarn: "yarn dlx", bun: "bunx --bun" };

assert.equal(new Set(titles).size, titles.length);
assert.deepEqual(registry.items.map((item: { name: string }) => item.name).sort(), titles);
assert.deepEqual(
  readdirSync("public/r")
    .filter((name) => name.endsWith(".json"))
    .sort(),
  titles.map((t) => t + ".json").sort(),
);

for (const { title, icon } of ICON_LIST) {
  const item = JSON.parse(read(`public/r/${title}.json`));
  const source = read(`icons/${title}.tsx`);
  const mask = source.match(/const dots = "([^"]+)"/)?.[1];
  assert.ok(mask && Buffer.from(mask, "base64").length === 144, title);
  assert.ok(!masks.has(mask), `Duplicate mask at ${title}`);
  masks.add(mask);
  assert.ok(typeof icon === "function", title);
  assert.ok(source.includes(`export default function ${icon.name}(`), title);
  assert.deepEqual(
    item,
    registry.items.find((entry: { name: string }) => entry.name === title),
  );
  assert.deepEqual(item.dependencies, ["motion"]);
  assert.deepEqual(
    item.files.map((file: { target: string }) => file.target),
    [`icons/${title}.tsx`, "utils/pixel-icon.tsx"],
  );
  assert.ok(item.files[0].content.startsWith(source) && item.files[0].content.includes(license));
  assert.equal(item.files[1].content, renderer);
  assert.equal(searchRank(title, title), 0);

  for (const manager of PACKAGE_MANAGERS) {
    const command = `${runners[manager]} shadcn@latest add`;
    assert.equal(
      getIconCommand(manager, title),
      `${command} "${registryTemplate.replace("{name}", title)}"`,
    );
    assert.equal(getIconCommand(manager, title, true), `${command} "@grainly/${title}"`);
  }
}

assert.match(registryTemplate, /^https?:\/\/[^\s"]+\/\{name\}\.json$/);
// Smaller grids must keep the glyphs distinct, including before hydration.
for (const size of [16, 20, 24, 32, 36, 40, 48]) {
  const shapes = new Set<string>();
  for (const { title, icon } of ICON_LIST) {
    const svg = renderToStaticMarkup(createElement(icon, { size }));
    const paths = [...svg.matchAll(/<path [^>]*d="([^"]+)"/g)].map((match) => match[1]);
    const label = `${title} at ${size}px`;
    assert.ok(paths.length > 0 && paths.length <= 3, label);
    const grid = size <= 24 ? size : size / 2;
    assert.ok(svg.includes(` ${grid} ${grid}"`), label);
    assert.ok(svg.includes(`stroke-linecap="${size <= 24 ? "square" : "round"}"`), label);
    const shape = paths.join("|");
    assert.ok(!shapes.has(shape), `Duplicate icon: ${label}`);
    shapes.add(shape);
  }
}
assert.equal(searchRank("shopping-cart", "Shopping Cart"), 0);
assert.ok(searchRank("x", "x") < searchRank("box", "x"));
assert.ok(Number.isFinite(searchRank("house", "home")));
assert.equal(searchRank("heart", "home"), Infinity);
console.log(
  `Verified ${titles.length} icons at seven sizes, shadcn entries, both install formats, all four package managers and search.`,
);

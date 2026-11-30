import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const SNIPPET = '<script defer data-domain="brain.flisk.si" src="https://flisk.sh/a.js"></script>';

const head = (name) => {
  const html = readFileSync(fileURLToPath(new URL(`../landing/${name}`, import.meta.url)), "utf8");
  const match = html.match(/<head>([\s\S]*?)<\/head>/);
  assert.ok(match, `${name} has a <head>`);
  return match[1];
};

for (const page of ["index.html", "shared.html"]) {
  test(`${page} loads the Flisk analytics snippet in <head>`, () => {
    assert.ok(head(page).includes(SNIPPET), `${page} <head> contains the analytics snippet`);
  });
}

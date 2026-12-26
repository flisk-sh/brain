// Written by GEL (flisk-sh/gel ADR 0066). It reads the files; what the live site answers is watched by GEL's Site watch.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import assert from "node:assert/strict";

const read = (file) => readFileSync(join(import.meta.dirname, file), "utf8");
const pages = Array.from(read("../landing/sitemap.xml").matchAll(/<loc>([^<]+)<\/loc>/g), (m) => m[1]);

test("the sitemap lists the front page and only pages of this site, each once", () => {
  assert.deepEqual(pages.slice(0, 1), ["https://brain.flisk.si/"]);
  assert.deepEqual(pages.filter((p) => !p.startsWith("https://brain.flisk.si/")), []);
  assert.deepEqual(pages.length, new Set(pages).size);
});

test("robots.txt names the sitemap", () => {
  assert.deepEqual(read("../landing/robots.txt").includes("Sitemap: https://brain.flisk.si/sitemap.xml"), true);
});

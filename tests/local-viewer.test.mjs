// The viewer in app/ runs on the user's own computer and shows their Claude Code history (flisk-sh/fliskos#264 was the same mistake).
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

test("the local viewer loads no script from another site", () => {
  const page = readFileSync(new URL("../app/index.html", import.meta.url), "utf8");
  assert.doesNotMatch(page, /<script[^>]+src="(?:https?:)?\/\//);
  assert.match(page, /gel:no-site-chrome/);
});

import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";

test("search results open sessions recorded after the viewer was loaded", { timeout: 10_000 }, async (t) => {
  const directory = mkdtempSync(join(tmpdir(), "brain-live-search-"));
  t.after(() => rmSync(directory, { recursive: true, force: true }));
  process.env.BRAIN_CLAUDE_DIR = join(directory, "fixture-projects");
  process.env.BRAIN_CACHE = join(directory, "index.json");
  const project = join(process.env.BRAIN_CLAUDE_DIR, "fixture");
  mkdirSync(project, { recursive: true });
  const write = (id, title) => {
    writeFileSync(join(project, `${id}.jsonl`), JSON.stringify({
      type: "user",
      timestamp: "2026-12-06T00:00:00Z",
      cwd: "/work/synthetic-fixture",
      message: { content: title },
    }) + "\n");
  };
  write("old-session", "An existing session");
  const { serve } = await import("../lib/server.mjs");
  const server = await serve(0);
  t.after(() => new Promise((resolve) => server.close(resolve)));
  const base = `http://127.0.0.1:${server.address().port}`;
  const get = async (path) => {
    const response = await fetch(base + path);
    assert.equal(response.status, 200);
    return response.json();
  };
  const initial = await get("/api/sessions");
  assert.deepEqual(initial.map((s) => s.id), ["old-session"]);

  write("new-session", "New synthetic saffron session");
  const [hit] = await get("/api/search?q=saffron");
  assert.equal(hit.id, "new-session");
  assert.equal(hit.title, "New synthetic saffron session");
  assert.equal(hit.messages, 1);
  assert.equal(hit.score, 1);
  assert.equal(hit.snippet, hit.title);
  assert.equal(Object.hasOwn(hit, "path"), false);
  const opened = await get("/api/session?id=" + encodeURIComponent(hit.id));
  assert.equal(opened.messages[0].text, hit.title);
});

// brain.flisk.si serves landing/ and nothing in it asks the browser to reach Google Fonts.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';

const landing = new URL('../landing/', import.meta.url);

test('landing pages make no request to Google Fonts and load a font stylesheet of their own', () => {
  const pages = readdirSync(landing).filter((f) => f.endsWith('.html'));
  assert.ok(pages.includes('index.html'));
  for (const f of pages) {
    const html = readFileSync(new URL(f, landing), 'utf8');
    assert.doesNotMatch(html, /fonts\.(googleapis|gstatic)\.com/, f);
  }
  const index = readFileSync(new URL('index.html', landing), 'utf8');
  const css = /<link rel="stylesheet" href="\/fonts\/(fonts-[0-9a-f]+\.css)">/.exec(index);
  assert.ok(css, 'index.html links /fonts/fonts-<hash>.css');
  const sheet = readFileSync(new URL(`fonts/${css[1]}`, landing), 'utf8');
  for (const [, file] of sheet.matchAll(/url\(([^)]+\.woff2)\)/g)) {
    assert.ok(readdirSync(new URL('fonts/', landing)).includes(file.replace(/^["']?(\.\/|\/fonts\/)?|["']$/g, '')), file);
  }
});

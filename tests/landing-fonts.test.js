// brain.flisk.si serves landing/ in Flisk Sans (flisk-sh/flisk-themes, docs/adr/0001): one shared stylesheet from flisk.si,
// no text font file in this repo, and no request to Google Fonts. Geist Mono, the code font, is still self-hosted.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';

const landing = new URL('../landing/', import.meta.url);
const SHEET = '<link rel="stylesheet" href="https://flisk.si/assets/fonts/flisk-sans.css?v=1">';

test('every landing page links the Flisk Sans stylesheet and makes no request to Google Fonts', () => {
  const pages = [...readdirSync(landing).filter((f) => f.endsWith('.html')), 'privacy/index.html'];
  assert.ok(pages.includes('index.html'));
  for (const f of pages) {
    const html = readFileSync(new URL(f, landing), 'utf8');
    assert.doesNotMatch(html, /fonts\.(googleapis|gstatic)\.com/, f);
    assert.ok(html.includes(SHEET), `${f} links the shared stylesheet`);
  }
});

test('the text is Flisk Sans, the code font is self-hosted Geist Mono, and no Inter file is left', () => {
  const css = readFileSync(new URL('styles.css', landing), 'utf8');
  assert.match(css, /--sans:"Flisk Sans",/);
  assert.doesNotMatch(css, /Inter/);
  const files = readdirSync(new URL('fonts/', landing));
  assert.deepEqual(files.filter((f) => /inter/i.test(f)), []);
  const index = readFileSync(new URL('index.html', landing), 'utf8');
  const sheet = /<link rel="stylesheet" href="\/fonts\/(fonts-[0-9a-f]+\.css)">/.exec(index);
  assert.ok(sheet, 'index.html links /fonts/fonts-<hash>.css');
  const text = readFileSync(new URL(`fonts/${sheet[1]}`, landing), 'utf8');
  assert.doesNotMatch(text, /Inter/);
  for (const [, file] of text.matchAll(/url\(([^)]+\.woff2)\)/g)) assert.ok(files.includes(file), file);
});

test('the privacy page says Flisk Sans loads from GitHub', () => {
  for (const f of ['../PRIVACY.md', '../landing/privacy/index.html']) {
    const t = readFileSync(new URL(f, landing), 'utf8');
    assert.ok(t.includes('Flisk Sans') && t.includes('raw.githubusercontent.com') && t.includes('GitHub receives your IP address'), f);
  }
});

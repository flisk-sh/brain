import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFileSync } from 'node:fs';
import worker from '../worker/index.js';

const get = (path, init = {}) => worker.fetch(new Request('https://brain.flisk.si' + path, init), {}, { waitUntil() {} });

test('a wrong address answers 404 with a page that leads back to the front page', async () => {
  const res = await get('/no-such-page', { headers: { accept: 'text/html' } });
  assert.equal(res.status, 404);
  assert.match(res.headers.get('content-type'), /text\/html/);
  const html = await res.text();
  assert.match(html, /<title>Page not found · Flisk Brain</);
  assert.match(html, /<a href="\/">/);
});

test('HEAD on a wrong address has the same status and no body', async () => {
  const res = await get('/no-such-page', { method: 'HEAD', headers: { accept: 'text/html' } });
  assert.equal(res.status, 404);
  assert.equal(await res.text(), '');
});

test('a wrong API address does not get a web page', async () => {
  const res = await get('/api/no-such-thing', { headers: { accept: 'text/html' } });
  assert.equal((res.headers.get('content-type') ?? '').includes('text/html'), false);
});

test('the front page names Flisk and has a share image of 1200x630', () => {
  const html = readFileSync(new URL('../landing/index.html', import.meta.url), 'utf8');
  assert.match(html, /<title>[^<]*Flisk/);
  assert.ok(html.includes('<meta property="og:image" content="https://brain.flisk.si/og.png">'));
  const png = readFileSync(new URL('../landing/og.png', import.meta.url));
  assert.deepEqual([png.readUInt32BE(16), png.readUInt32BE(20)], [1200, 630]);
});

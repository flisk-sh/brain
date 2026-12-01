import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

test('landing pages let the analytics dashboard frame them', () => {
  const headers = readFileSync(new URL('../landing/_headers', import.meta.url), 'utf8');
  assert.match(headers, /frame-ancestors/);
  assert.match(headers, /https:\/\/analytics\.flisk\.si/);
  assert.doesNotMatch(headers, /'none'/);
});

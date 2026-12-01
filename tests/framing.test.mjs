import { expect, test } from 'bun:test';
import { readFileSync } from 'node:fs';

test('landing pages let the analytics dashboard frame them', () => {
  const headers = readFileSync(new URL('../landing/_headers', import.meta.url), 'utf8');
  expect(headers).toContain('frame-ancestors');
  expect(headers).toContain('https://analytics.flisk.si');
  expect(headers).not.toContain("'none'");
});

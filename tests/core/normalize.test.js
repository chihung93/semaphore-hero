import assert from 'node:assert/strict';
import test from 'node:test';
import { normalize } from '../../src/core/normalize.js';

test('strips Vietnamese diacritics and preserves word boundaries', () => {
  assert.deepEqual(normalize('Bi Trí Dũng', { lang: 'vi', diacritics: 'strip' }), {
    text: 'BI TRI DUNG',
    warnings: [],
  });
});

test('encodes Vietnamese vowel and tone marks with Telex', () => {
  assert.equal(normalize('Bi Trí Dũng', { lang: 'vi', diacritics: 'telex' }).text, 'BI TRIS DUNGX');
  assert.equal(normalize('Việt', { lang: 'vi', diacritics: 'telex' }).text, 'VIEEJT');
});

test('maps Vietnamese D-stroke and handles mixed case', () => {
  assert.equal(normalize('đƯỜng', { lang: 'vi', diacritics: 'strip' }).text, 'DUONG');
});

test('removes unsupported punctuation and reports each skipped character', () => {
  const result = normalize('Hello, world!', { lang: 'en', diacritics: 'strip' });

  assert.equal(result.text, 'HELLO WORLD');
  assert.deepEqual(result.warnings.map(({ character }) => character), [',', '!']);
});
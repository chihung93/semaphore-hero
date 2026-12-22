import assert from 'node:assert/strict';
import test from 'node:test';
import { pickRandomPhrases } from '../../src/core/random.js';

const bank = Array.from({ length: 8 }, (_, index) => ({
  id: `en-easy-${index}`,
  lang: 'en',
  level: 'easy',
  text: `PHRASE ${index}`,
})).concat([
  { id: 'vi-easy-1', lang: 'vi', level: 'easy', text: 'XIN CHAO' },
  { id: 'en-hard-1', lang: 'en', level: 'hard', text: 'BE PREPARED' },
]);

test('selects a reproducible sample without duplicates', () => {
  const options = { lang: 'en', level: 'easy', count: 5, seed: 42 };
  const first = pickRandomPhrases(bank, options);
  const second = pickRandomPhrases(bank, options);

  assert.deepEqual(first, second);
  assert.equal(first.length, 5);
  assert.equal(new Set(first.map(({ id }) => id)).size, 5);
});

test('respects the selected language and difficulty', () => {
  const phrases = pickRandomPhrases(bank, { lang: 'vi', level: 'easy', count: 5, seed: 7 });

  assert.deepEqual(phrases.map(({ id }) => id), ['vi-easy-1']);
  assert.ok(phrases.every(({ lang, level }) => lang === 'vi' && level === 'easy'));
});
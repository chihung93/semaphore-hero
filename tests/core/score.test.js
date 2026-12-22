import assert from 'node:assert/strict';
import test from 'node:test';
import { scoreAnswer } from '../../src/core/score.js';

const baseOptions = { elapsedMs: 1000, expectedMs: 1000, replays: 0, lang: 'en', diacritics: 'strip' };

test('awards full points for an exact answer and ignores case', () => {
  assert.deepEqual(scoreAnswer('HELLO', 'hello', baseOptions), {
    correctChars: 5,
    total: 5,
    score: 1000,
    perfect: true,
  });
});

test('scores wrong, missing and extra characters positionally', () => {
  assert.equal(scoreAnswer('HELLO', 'HEXXO', baseOptions).correctChars, 3);
  assert.equal(scoreAnswer('ABC', 'AB', baseOptions).total, 3);
  assert.equal(scoreAnswer('ABC', 'AB', baseOptions).score, 667);
  assert.equal(scoreAnswer('ABC', 'ABCD', baseOptions).total, 4);
  assert.equal(scoreAnswer('ABC', 'ABCD', baseOptions).perfect, false);
});

test('gives no points for an empty answer or an empty supported phrase', () => {
  assert.deepEqual(scoreAnswer('ABC', '', baseOptions), {
    correctChars: 0,
    total: 3,
    score: 0,
    perfect: false,
  });
  assert.equal(scoreAnswer('!!!', '', baseOptions).score, 0);
});

test('normalizes accented Vietnamese answers using the selected mode', () => {
  assert.equal(scoreAnswer('Dũng', 'dung', { ...baseOptions, lang: 'vi', diacritics: 'strip' }).perfect, true);
  assert.equal(scoreAnswer('Dũng', 'DUNGX', { ...baseOptions, lang: 'vi', diacritics: 'telex' }).perfect, true);
});

test('rewards speed only with correct characters and caps replay penalties at two', () => {
  assert.equal(scoreAnswer('ABC', 'ABC', { ...baseOptions, elapsedMs: 2000 }).score, 900);
  assert.equal(scoreAnswer('ABC', 'ABC', { ...baseOptions, replays: 1 }).score, 900);
  assert.equal(scoreAnswer('ABC', 'ABC', { ...baseOptions, replays: 10 }).score, 810);
  assert.equal(scoreAnswer('ABC', 'XXX', { ...baseOptions, elapsedMs: 1 }).score, 0);
});
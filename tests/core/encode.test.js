import assert from 'node:assert/strict';
import test from 'node:test';
import { encode } from '../../src/core/encode.js';

test('inserts number and letter-mode signals around A1B', () => {
  assert.deepEqual(encode('A1B').map(({ token }) => token), ['A', 'NUMBER', 'A', 'J', 'B']);
});

test('uses A-I for one through nine and K for zero without repeating number mode', () => {
  assert.deepEqual(encode('120').map(({ token }) => token), ['NUMBER', 'A', 'B', 'K']);
});

test('returns to rest between words without adding a trailing rest', () => {
  assert.deepEqual(encode('AB CD').map(({ token }) => token), ['A', 'B', 'REST', 'C', 'D']);
});
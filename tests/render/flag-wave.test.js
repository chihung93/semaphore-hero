import assert from 'node:assert/strict';
import test from 'node:test';
import { getFlagWaveOffset } from '../../src/render/flag-wave.js';

test('keeps the flag anchored at its pole', () => {
  assert.equal(getFlagWaveOffset(0, 0.7), 0);
});

test('bounds the cloth wave and repeats with its phase', () => {
  const offset = getFlagWaveOffset(1, 0.7);

  assert.ok(Math.abs(offset) <= 0.05);
  assert.ok(Math.abs(getFlagWaveOffset(1, 0.7 + 2 * Math.PI) - offset) < 1e-12);
});
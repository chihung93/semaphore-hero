import assert from 'node:assert/strict';
import test from 'node:test';
import { semaphore } from '../../data/semaphore.js';
import { getChartSignals } from '../../src/ui/chart.js';

test('builds the reference chart from every authoritative Semaphore signal', () => {
  const signals = getChartSignals();
  assert.equal(signals.length, 29);
  assert.deepEqual(signals.map(({ token }) => token), [
    ...'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
    'NUMBER',
    'CANCEL',
    'REST',
  ]);
  for (const signal of signals) {
    assert.deepEqual(signal, semaphore[signal.token]);
  }
});
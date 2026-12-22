import assert from 'node:assert/strict';
import test from 'node:test';
import { semaphore } from '../../data/semaphore.js';

test('contains every letter and the three non-letter control signals', () => {
  const entries = Object.values(semaphore);
  const letters = entries.filter(({ kind }) => kind === 'letter');
  const controls = entries.filter(({ kind }) => kind === 'control');

  assert.equal(letters.length, 26);
  assert.deepEqual(
    controls.map(({ token }) => token).sort(),
    ['CANCEL', 'NUMBER', 'REST'],
  );
  assert.equal(entries.length, 29);
});

test('uses sorted arm positions in the supported range', () => {
  for (const { leftPosition, rightPosition } of Object.values(semaphore)) {
    assert.ok(Number.isInteger(leftPosition));
    assert.ok(Number.isInteger(rightPosition));
    assert.ok(leftPosition >= 0 && leftPosition <= 7);
    assert.ok(rightPosition >= 0 && rightPosition <= 7);
    assert.ok(leftPosition <= rightPosition);
  }
});

test('does not assign the same pose to two distinct signals', () => {
  const pairs = Object.values(semaphore).map(({ leftPosition, rightPosition }) => `${leftPosition},${rightPosition}`);

  assert.equal(new Set(pairs).size, pairs.length);
});
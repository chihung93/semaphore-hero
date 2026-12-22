import assert from 'node:assert/strict';
import test from 'node:test';
import { semaphore, semaphorePositionClockTimes } from '../../data/semaphore.js';

test('maps all eight authoritative Semaphore positions to clock-face times', () => {
  assert.deepEqual(semaphorePositionClockTimes, [
    '6:00',
    '7:30',
    '9:00',
    '10:30',
    '12:00',
    '1:30',
    '3:00',
    '4:30',
  ]);

  for (const signal of Object.values(semaphore)) {
    assert.ok(semaphorePositionClockTimes[signal.leftPosition]);
    assert.ok(semaphorePositionClockTimes[signal.rightPosition]);
  }
});

test('the rest signal maps both arms to the six o’clock position', () => {
  assert.equal(semaphorePositionClockTimes[semaphore.REST.leftPosition], '6:00');
  assert.equal(semaphorePositionClockTimes[semaphore.REST.rightPosition], '6:00');
});
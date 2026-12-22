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

test('matches ANBG anatomical left and right arm positions for every signal', () => {
  const expectedPositions = {
    A: [0, 1],
    B: [0, 2],
    C: [0, 3],
    D: [0, 4],
    E: [5, 0],
    F: [6, 0],
    G: [7, 0],
    H: [1, 2],
    I: [1, 3],
    J: [6, 4],
    K: [4, 1],
    L: [5, 1],
    M: [6, 1],
    N: [7, 1],
    O: [3, 2],
    P: [4, 2],
    Q: [5, 2],
    R: [6, 2],
    S: [7, 2],
    T: [4, 3],
    U: [5, 3],
    V: [7, 4],
    W: [6, 5],
    X: [7, 5],
    Y: [6, 3],
    Z: [6, 7],
    NUMBER: [5, 4],
    CANCEL: [7, 3],
    REST: [0, 0],
  };
  const actualPositions = Object.fromEntries(Object.entries(semaphore).map(([token, signal]) => [
    token,
    [signal.leftPosition, signal.rightPosition],
  ]));

  assert.deepEqual(actualPositions, expectedPositions);
  assert.notDeepEqual(actualPositions.I, actualPositions.K);
});

test('the rest signal maps both arms to the six o’clock position', () => {
  assert.equal(semaphorePositionClockTimes[semaphore.REST.leftPosition], '6:00');
  assert.equal(semaphorePositionClockTimes[semaphore.REST.rightPosition], '6:00');
});
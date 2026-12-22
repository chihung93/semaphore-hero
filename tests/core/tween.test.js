import assert from 'node:assert/strict';
import test from 'node:test';
import {
  interpolatePosition,
  mapSemaphorePositionsToViewerSides,
  transitionProgress,
} from '../../src/render/tween.js';

test('eases Semaphore arm movement into a short, settled pose transition', () => {
  assert.equal(transitionProgress(0), 0);
  assert.equal(transitionProgress(0.1), 0.5);
  assert.equal(transitionProgress(0.2), 1);
  assert.equal(transitionProgress(0.5), 1);
  assert.equal(transitionProgress(-1), 0);
});

test('eases in and out rather than starting and stopping abruptly', () => {
  assert.ok(transitionProgress(0.01) < 0.05);
  assert.ok(transitionProgress(0.19) > 0.95);
});

test('interpolates both anatomical arms on lift rather than the shortest clock-face path', () => {
  assert.deepEqual([0, 1 / 3, 2 / 3, 1].map((progress) => interpolatePosition(1, 4, progress, 'RH')), [1, 2, 3, 4]);
  assert.equal(interpolatePosition(5, 7, 0.5, 'RH'), 2);
  assert.equal(interpolatePosition(3, 1, 0.5, 'LH'), 6);
  assert.equal(interpolatePosition(7, 1, 0.5, 'RH'), 0);
  assert.equal(interpolatePosition(0, 7, 0.5, 'LH'), 7.5);
});

test('maps anatomical left and right arms to the opposite viewer sides', () => {
  assert.deepEqual(mapSemaphorePositionsToViewerSides({ leftPosition: 0, rightPosition: 1 }), {
    viewerLeftPosition: 1,
    viewerRightPosition: 0,
  });
});
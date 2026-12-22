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

test('interpolates Semaphore positions along the shortest clock-face path', () => {
  assert.equal(interpolatePosition(7, 1, 0.5), 0);
  assert.equal(interpolatePosition(0, 7, 0.5), 7.5);
  assert.equal(interpolatePosition(2, 6, 0.25), 1);
});

test('maps anatomical left and right arms to the opposite viewer sides', () => {
  assert.deepEqual(mapSemaphorePositionsToViewerSides({ leftPosition: 0, rightPosition: 1 }), {
    viewerLeftPosition: 1,
    viewerRightPosition: 0,
  });
});
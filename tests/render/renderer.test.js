import assert from 'node:assert/strict';
import test from 'node:test';
import { drawCharacterFrame } from '../../src/render/renderer.js';

function makeContext() {
  const calls = [];
  const context = new Proxy({ calls }, {
    get(target, property) {
      if (property in target) return target[property];
      return (...args) => calls.push([property, ...args]);
    },
    set(target, property, value) {
      target[property] = value;
      calls.push([property, value]);
      return true;
    },
  });
  return context;
}

test('renders 2D heroes directly at device resolution with two visible flag poles', () => {
  const previousWindow = globalThis.window;
  globalThis.window = { devicePixelRatio: 2 };
  const context = makeContext();
  const canvas = {
    width: 0,
    height: 0,
    getContext: () => context,
    getBoundingClientRect: () => ({ width: 320, height: 270 }),
  };

  try {
    drawCharacterFrame(
      canvas,
      { palette: {}, clothing: {}, flagColors: ['#d62828', '#ffffff'] },
      { leftPosition: 0, rightPosition: 0 },
      { leftPosition: 6, rightPosition: 5 },
      1,
      true,
    );
  } finally {
    if (previousWindow === undefined) delete globalThis.window;
    else globalThis.window = previousWindow;
  }

  assert.equal(canvas.width, 640);
  assert.equal(canvas.height, 540);
  assert.ok(context.calls.some(([name, ...args]) => name === 'setTransform'
    && args.every((value, index) => value === [2, 0, 0, 2, 0, 0][index])));
  assert.equal(context.calls.filter(([name, color]) => name === 'strokeStyle' && color === '#d8a656').length, 2);
  assert.equal(context.calls.some(([name]) => name === 'drawImage'), false);
});

test('renders ANBG hand positions on the correct viewer sides for both 2D character styles', () => {
  const previousWindow = globalThis.window;
  globalThis.window = { devicePixelRatio: 1 };
  const characters = [
    { skin: { species: 'cat', palette: {}, clothing: {}, flagColors: ['#d62828', '#ffffff'] }, shoulderOffset: 20, shoulderY: 290 * 0.49, armLength: 76 },
    { skin: { palette: {}, clothing: {}, flagColors: ['#d62828', '#ffffff'] }, shoulderOffset: 21, shoulderY: 290 * 0.41, armLength: 90 },
  ];
  const diagonal = Math.SQRT1_2;
  const poses = [
    { token: 'A', leftPosition: 0, rightPosition: 1, viewerLeft: [-diagonal, diagonal], viewerRight: [0, 1] },
    { token: 'B', leftPosition: 0, rightPosition: 2, viewerLeft: [-1, 0], viewerRight: [0, 1] },
    { token: 'E', leftPosition: 5, rightPosition: 0, viewerLeft: [0, 1], viewerRight: [diagonal, -diagonal] },
    { token: 'F', leftPosition: 6, rightPosition: 0, viewerLeft: [0, 1], viewerRight: [1, 0] },
    { token: 'H', leftPosition: 1, rightPosition: 2, viewerLeft: [-1, 0], viewerRight: [-diagonal, diagonal] },
    { token: 'I', leftPosition: 1, rightPosition: 3, viewerLeft: [-diagonal, -diagonal], viewerRight: [-diagonal, diagonal] },
    { token: 'K', leftPosition: 4, rightPosition: 1, viewerLeft: [-diagonal, diagonal], viewerRight: [0, -1] },
    { token: 'O', leftPosition: 3, rightPosition: 2, viewerLeft: [-1, 0], viewerRight: [-diagonal, -diagonal] },
    { token: 'W', leftPosition: 6, rightPosition: 5, viewerLeft: [diagonal, -diagonal], viewerRight: [1, 0] },
    { token: 'X', leftPosition: 7, rightPosition: 5, viewerLeft: [diagonal, -diagonal], viewerRight: [diagonal, diagonal] },
    { token: 'Z', leftPosition: 6, rightPosition: 7, viewerLeft: [diagonal, diagonal], viewerRight: [1, 0] },
  ];

  try {
    for (const { skin, shoulderOffset, shoulderY, armLength } of characters) {
      const leftShoulderX = 150 - shoulderOffset;
      const rightShoulderX = 150 + shoulderOffset;
      for (const { token, leftPosition, rightPosition, viewerLeft, viewerRight } of poses) {
        const context = makeContext();
        const canvas = {
          width: 0,
          height: 0,
          getContext: () => context,
          getBoundingClientRect: () => ({ width: 300, height: 290 }),
        };
        const containsArmLine = (shoulderX, [directionX, directionY]) => context.calls.some(([name, x, y], index) => name === 'moveTo'
          && Math.abs(x - shoulderX) < 0.001
          && Math.abs(y - shoulderY) < 0.001
          && context.calls[index + 1]?.[0] === 'lineTo'
          && Math.abs(context.calls[index + 1][1] - (shoulderX + directionX * armLength)) < 0.001
          && Math.abs(context.calls[index + 1][2] - (shoulderY + directionY * armLength)) < 0.001);

        drawCharacterFrame(
          canvas,
          skin,
          { leftPosition, rightPosition },
          { leftPosition, rightPosition },
          1,
          true,
        );

        assert.equal(containsArmLine(leftShoulderX, viewerLeft), true, `${token} viewer-left arm`);
        assert.equal(containsArmLine(rightShoulderX, viewerRight), true, `${token} viewer-right arm`);
      }
    }
  } finally {
    if (previousWindow === undefined) delete globalThis.window;
    else globalThis.window = previousWindow;
  }
});

test('renders a simple cat mascot over a transparent canvas', () => {
  const previousWindow = globalThis.window;
  globalThis.window = { devicePixelRatio: 1 };
  const context = makeContext();
  const canvas = {
    width: 0,
    height: 0,
    getContext: () => context,
    getBoundingClientRect: () => ({ width: 320, height: 270 }),
  };

  try {
    drawCharacterFrame(
      canvas,
      {
        species: 'cat',
        palette: { skin: '#ffe2b8', shirt: '#a9d8f2', pants: '#6682a6', ear: '#f3a5b6' },
        clothing: {},
        flagColors: ['#d62828', '#ffffff'],
      },
      { leftPosition: 0, rightPosition: 0 },
      { leftPosition: 6, rightPosition: 5 },
      1,
      true,
    );
  } finally {
    if (previousWindow === undefined) delete globalThis.window;
    else globalThis.window = previousWindow;
  }

  assert.equal(context.calls.some(([name, x, y, width, height]) => name === 'fillRect'
    && x === 0 && y === 0 && width === 320 && height === 270), false);
  assert.ok(context.calls.some(([name, color]) => name === 'fillStyle' && color === '#f3a5b6'));
  assert.equal(context.calls.filter(([name, color]) => name === 'strokeStyle' && color === '#d8a656').length, 2);
});
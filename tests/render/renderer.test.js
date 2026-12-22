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
      { leftPosition: 2, rightPosition: 6 },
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
      { leftPosition: 2, rightPosition: 6 },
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
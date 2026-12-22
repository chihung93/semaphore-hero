import assert from 'node:assert/strict';
import test from 'node:test';
import { semaphore } from '../../data/semaphore.js';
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

test('colors the anatomical left arm on screen-right without recoloring hands, flags, or body', () => {
  const previousWindow = globalThis.window;
  globalThis.window = { devicePixelRatio: 1 };
  const skin = { species: 'cat', palette: {}, clothing: {}, flagColors: ['#d62828', '#ffffff'] };
  const shoulderOffset = 20;
  const customColors = { left: '#ff0000', right: '#0000ff' };

  function drawWithColors(armColors) {
    const context = makeContext();
    const canvas = {
      width: 0,
      height: 0,
      getContext: () => context,
      getBoundingClientRect: () => ({ width: 300, height: 290 }),
    };
    drawCharacterFrame(canvas, skin, semaphore.R, semaphore.R, 1, true, { armColors });
    const armShafts = context.calls.flatMap(([name, color], index) => {
      if (name !== 'strokeStyle') return [];
      const path = context.calls.slice(0, index).reverse();
      const move = path.find(([call]) => call === 'moveTo');
      const line = path.find(([call]) => call === 'lineTo');
      if (!move || !line || Math.hypot(line[1] - move[1], line[2] - move[2]) < 50) return [];
      if (Math.abs(Math.abs(move[1] - 150) - shoulderOffset) > 0.001) return [];
      return [{ color, screenSide: move[1] < 150 ? 'left' : 'right' }];
    });
    return { context, armShafts };
  }

  try {
    const { context, armShafts } = drawWithColors(customColors);
    assert.deepEqual(armShafts.filter(({ screenSide }) => screenSide === 'left').map(({ color }) => color), [
      '#100e20', '#ffffff', customColors.right,
    ]);
    assert.deepEqual(armShafts.filter(({ screenSide }) => screenSide === 'right').map(({ color }) => color), [
      '#100e20', '#ffffff', customColors.left,
    ]);

    const leftOnly = drawWithColors({ left: customColors.left, right: null }).armShafts;
    assert.deepEqual(leftOnly.filter(({ screenSide }) => screenSide === 'left').map(({ color }) => color), [
      '#100e20', '#a9d8f2',
    ]);
    assert.deepEqual(leftOnly.filter(({ screenSide }) => screenSide === 'right').map(({ color }) => color), [
      '#100e20', '#ffffff', customColors.left,
    ]);

    let fillColor = '';
    const recoloredFill = context.calls.some(([name, color]) => {
      if (name === 'fillStyle') fillColor = color;
      return ['fill', 'fillRect', 'fillText'].includes(name) && Object.values(customColors).includes(fillColor);
    });
    assert.equal(recoloredFill, false);
  } finally {
    if (previousWindow === undefined) delete globalThis.window;
    else globalThis.window = previousWindow;
  }
});

test('renders ANBG hand positions on the correct viewer sides for Cute Semaphore Cat', () => {
  const previousWindow = globalThis.window;
  globalThis.window = { devicePixelRatio: 1 };
  const characters = [
    { skin: { species: 'cat', palette: {}, clothing: {}, flagColors: ['#d62828', '#ffffff'] }, shoulderOffset: 20, shoulderY: 290 * 0.49, armLength: 76 },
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

test('draws the complete face behind both arm shafts and flags and hands in front of the shafts', () => {
  const previousWindow = globalThis.window;
  globalThis.window = { devicePixelRatio: 1 };
  const characters = [
    { skin: { species: 'cat', palette: {}, clothing: {}, flagColors: ['#d62828', '#ffffff'] }, shoulderOffset: 20, shoulderY: 290 * 0.49 },
  ];
  const rest = semaphore.REST;
  const poses = ['K', 'D', 'J', 'P', 'T', 'V', 'NUMBER', 'O', 'W', 'X'].map((token) => semaphore[token]);

  try {
    for (const { skin, shoulderOffset, shoulderY } of characters) {
      for (const pose of poses) {
        for (const progress of [0, 0.5, 1]) {
          const context = makeContext();
          const canvas = {
            width: 0,
            height: 0,
            getContext: () => context,
            getBoundingClientRect: () => ({ width: 300, height: 290 }),
          };

          drawCharacterFrame(canvas, skin, rest, pose, progress);

          const shirtColor = '#a9d8f2';
          const torsoIndex = context.calls.findIndex(([name, color]) => name === 'fillStyle' && color === shirtColor);
          const faceStart = context.calls.findIndex(([name, x, y]) => name === 'moveTo'
            && Math.abs(x - 116) < 0.001 && Math.abs(y - (290 * 0.34 - 13)) < 0.001);
          const faceEnd = context.calls.findIndex(([name, x, y]) => name === 'quadraticCurveTo'
            && Math.abs(x - 144) < 0.001 && Math.abs(y - (290 * 0.34 + 17)) < 0.001);
          const flagStart = context.calls.findIndex(([name, color]) => name === 'strokeStyle' && color === '#d8a656');
          const armStarts = context.calls.flatMap(([name, x, y], index) => name === 'moveTo'
            && (Math.abs(x - (150 - shoulderOffset)) < 0.001 || Math.abs(x - (150 + shoulderOffset)) < 0.001)
            && Math.abs(y - shoulderY) < 0.001 && index < flagStart ? [index] : []);

          assert.ok(torsoIndex >= 0 && torsoIndex < faceStart, `${skin.species} ${pose.token} face remains in front of the torso`);
          assert.ok(faceEnd >= 0, `${skin.species} ${pose.token} face is drawn`);
          assert.equal(armStarts.length, 4, `${pose.token} draws both arm shafts before the flags`);
          assert.ok(armStarts.every((index) => index > faceEnd), `${pose.token} arms are in front of the complete face`);
          assert.ok(armStarts.every((index) => index < flagStart), `${pose.token} hands and flags are in front of both arms`);
        }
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
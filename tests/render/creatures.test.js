import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import test from 'node:test';
import { semaphore } from '../../data/semaphore.js';
import { creaturePainters } from '../../src/render/creatures.js';
import { drawCharacterFrame } from '../../src/render/renderer.js';

const readJson = (path) => JSON.parse(readFileSync(new URL(path, import.meta.url), 'utf8'));
const messages = readJson('../../data/i18n.json');
const skins = readdirSync(new URL('../../skins/', import.meta.url), { withFileTypes: true })
  .filter((entry) => entry.isDirectory())
  .map((entry) => readJson(`../../skins/${entry.name}/skin.json`));

test('every character has a unique id, a drawing and a name in both languages', () => {
  assert.equal(new Set(skins.map(({ role }) => role)).size, skins.length);
  for (const { id, species, nameKey } of skins) {
    assert.ok(species === 'cat' || creaturePainters[species], `${id} has a painter`);
    assert.ok(messages.vi[nameKey] && messages.en[nameKey], `${id} is translated`);
  }
  for (const species of Object.keys(creaturePainters)) {
    assert.ok(skins.some((skin) => skin.species === species), `${species} is selectable`);
  }
});

test('every creature uses only defined colors and keeps both arms and flags in front of its body', () => {
  const previousWindow = globalThis.window;
  globalThis.window = { devicePixelRatio: 1 };
  try {
    for (const skin of skins.filter(({ species }) => species !== 'cat')) {
      const calls = [];
      const context = new Proxy({}, {
        get: (target, name) => (...args) => calls.push([name, ...args]),
        set: (target, name, value) => calls.push([name, value]),
      });
      const canvas = {
        getContext: () => context,
        getBoundingClientRect: () => ({ width: 300, height: 290 }),
      };
      drawCharacterFrame(canvas, skin, semaphore.R, semaphore.R, 1, true);

      const colors = calls.filter(([name]) => name === 'fillStyle' || name === 'strokeStyle');
      assert.ok(colors.every(([, color]) => /^#[\da-f]{6}$/u.test(color)), `${skin.id} colors are defined`);
      const bodyEnd = calls.findIndex(([name]) => name === 'restore');
      const shoulders = calls.flatMap(([name, x, y], index) => name === 'moveTo'
        && Math.abs(Math.abs(x - 150) - 20) < 0.001 && Math.abs(y - 290 * 0.49) < 0.001 ? [index] : []);
      assert.equal(shoulders.length, 4, `${skin.id} draws two outlined arms`);
      assert.ok(shoulders.every((index) => index > bodyEnd), `${skin.id} arms are in front`);
      assert.equal(calls.filter(([, color]) => color === '#d8a656').length, 2, `${skin.id} has two flag poles`);
      assert.equal(calls.filter(([name]) => name === 'save').length, calls.filter(([name]) => name === 'restore').length);
    }
  } finally {
    if (previousWindow === undefined) delete globalThis.window;
    else globalThis.window = previousWindow;
  }
});

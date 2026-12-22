import assert from 'node:assert/strict';
import { readFile, stat } from 'node:fs/promises';
import test from 'node:test';
import { gameBackgrounds } from '../../src/core/backgrounds.js';
import { applyGameBackground, resolveBackgroundAsset } from '../../src/ui/background.js';

test('keeps existing backgrounds and adds twenty flat scenes plus nine layered scenes', () => {
  assert.deepEqual(gameBackgrounds.slice(0, 7).map(({ id }) => id), [
    'current', 'pixel-forest', 'sunny-beach', 'night-city', 'space', 'castle', 'candy-land',
  ]);
  const addedBackgrounds = gameBackgrounds.slice(7);
  assert.equal(addedBackgrounds.length, 29);
  assert.equal(addedBackgrounds.filter(({ imagePaths }) => imagePaths?.length === 1).length, 20);
  assert.equal(addedBackgrounds.filter(({ imagePaths }) => imagePaths?.length > 1).length, 9);
  assert.ok(gameBackgrounds.slice(0, 7).every(({ art, shade, stageShade }) => art.includes('gradient')
    && shade.includes('gradient') && stageShade.includes('gradient') && !/url\(/iu.test(art)));
  assert.ok(addedBackgrounds.every(({ imagePaths, thumbnailPaths, pixelArt }) => imagePaths?.length
    && thumbnailPaths?.length === imagePaths.length && pixelArt === true));
});

test('every background has both translations and its source is credited', async () => {
  const translations = JSON.parse(await readFile(new URL('../../data/i18n.json', import.meta.url), 'utf8'));
  const credits = await readFile(new URL('../../CREDITS.md', import.meta.url), 'utf8');

  for (const { nameKey } of gameBackgrounds) {
    assert.ok(translations.vi[nameKey], `Missing Vietnamese label for ${nameKey}`);
    assert.ok(translations.en[nameKey], `Missing English label for ${nameKey}`);
  }
  assert.match(credits, /itch\.io/u);
  assert.match(credits, /https:\/\/free-game-assets\.itch\.io\/free-sky-with-clouds-background-pixel-art-set/u);
  assert.doesNotMatch(credits, /TODO: add source URL/u);
  assert.match(credits, /CraftPix license terms/u);
  assert.match(credits, /Anokolisa/u);
});

test('resolves background assets as external URLs instead of eager data URLs', () => {
  assert.equal(
    resolveBackgroundAsset('assets/background/scene.png', 'https://example.test/game/index.html'),
    'https://example.test/game/assets/background/scene.png',
  );
  assert.equal(resolveBackgroundAsset('assets/background/scene.png', 'file:///game/index.html'),
    'file:///game/assets/background/scene.png');
});

test('does not load full-size background files until a non-default background is selected', async () => {
  const loaded = [];
  const root = {
    dataset: {},
    ownerDocument: { baseURI: 'file:///game/dist/semaphore-hero.html' },
    style: { setProperty() {} },
  };
  const imageLoader = async (url) => {
    loaded.push(url);
    return true;
  };

  applyGameBackground('current', root, imageLoader);
  await new Promise((resolve) => setTimeout(resolve, 0));
  assert.equal(loaded.length, 0);

  applyGameBackground('new-sky-set-1-scene-1', root, imageLoader);
  await new Promise((resolve) => setTimeout(resolve, 0));
  assert.deepEqual(loaded, [
    'file:///game/dist/assets/background/New%20free%20backgrounds%20part1/background%201/orig_big.png',
  ]);
});

test('all selected background images and thumbnails exist and stay below one megabyte', async () => {
  const addedBackgrounds = gameBackgrounds.slice(7);
  const paths = [...new Set(addedBackgrounds.flatMap(({ imagePaths, thumbnailPaths }) => [
    ...imagePaths,
    ...thumbnailPaths,
  ]))];

  for (const path of paths) {
    const details = await stat(new URL(`../../${path}`, import.meta.url));
    assert.ok(details.size <= 1024 * 1024, `${path} exceeds 1 MB`);
  }
});

test('background picker thumbnails stay at or below 192 by 108 pixels', async () => {
  const paths = gameBackgrounds.slice(7).flatMap(({ thumbnailPaths }) => thumbnailPaths);

  for (const path of paths) {
    const image = await readFile(new URL(`../../${path}`, import.meta.url));
    assert.equal(image.toString('hex', 0, 8), '89504e470d0a1a0a', `${path} is not PNG`);
    assert.ok(image.readUInt32BE(16) <= 192, `${path} is too wide`);
    assert.ok(image.readUInt32BE(20) <= 108, `${path} is too tall`);
  }
});

test('applies a selected scene immediately and falls back safely for an unknown id', () => {
  const values = new Map();
  const root = {
    dataset: {},
    style: { setProperty: (key, value) => values.set(key, value) },
  };

  assert.equal(applyGameBackground('space', root), 'space');
  assert.equal(root.dataset.backgroundId, 'space');
  assert.equal(values.get('--background-art'), gameBackgrounds.find(({ id }) => id === 'space').art);
  assert.equal(values.get('--background-stage-shade'), gameBackgrounds.find(({ id }) => id === 'space').stageShade);

  assert.equal(applyGameBackground('missing', root), 'current');
  assert.equal(root.dataset.backgroundId, 'current');
});

test('falls back to the current background when any selected source image fails to load', async () => {
  const values = new Map();
  const root = {
    dataset: {},
    style: { setProperty: (key, value) => values.set(key, value) },
  };
  const result = applyGameBackground('cloud-sky-1', root, async () => false);

  assert.equal(result, 'cloud-sky-1');
  await new Promise((resolve) => setTimeout(resolve, 0));
  assert.equal(root.dataset.backgroundId, 'current');
  assert.equal(values.get('--background-art'), gameBackgrounds[0].art);
});

test('composites layered backgrounds back-to-front only when selected', async () => {
  const values = new Map();
  const root = {
    dataset: {},
    style: { setProperty: (key, value) => values.set(key, value) },
  };
  const loaded = [];

  assert.equal(applyGameBackground('graveyard-night', root, async (url) => {
    loaded.push(url);
    return true;
  }), 'graveyard-night');
  assert.equal(loaded.length, 0);
  await new Promise((resolve) => setTimeout(resolve, 0));

  assert.equal(loaded.length, 4);
  assert.equal(root.dataset.backgroundId, 'graveyard-night');
  assert.match(values.get('--background-art'), /Grass_background_2\.png.*Grass_background_1\.png.*Background_1\.png.*Background_0\.png/u);
});
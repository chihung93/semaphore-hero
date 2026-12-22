import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { characterModels } from '../../src/render/model-catalog.js';

test('includes the KayKit Barbarian as a selectable 3D hero', () => {
  assert.deepEqual(characterModels.find(({ id }) => id === 'barbarian-3d'), {
    id: 'barbarian-3d',
    assetName: 'Barbarian',
    nameKey: 'heroBarbarian3d',
  });
});

test('includes both KayKit Rogue variants as selectable 3D heroes', () => {
  assert.deepEqual(characterModels.filter(({ id }) => id.startsWith('rogue-')), [
    { id: 'rogue-3d', assetName: 'Rogue', nameKey: 'heroRogue3d' },
    { id: 'rogue-hooded-3d', assetName: 'Rogue_Hooded', nameKey: 'heroRogueHooded3d' },
  ]);
});

test('keeps 3D character identifiers and asset names unique', () => {
  assert.equal(new Set(characterModels.map(({ id }) => id)).size, characterModels.length);
  assert.equal(new Set(characterModels.map(({ assetName }) => assetName)).size, characterModels.length);
});

for (const { assetName } of characterModels) {
  test(`bundled ${assetName} GLB has the arm rig and idle animation required by the hero renderer`, async () => {
    const bytes = await readFile(new URL(`../../assets/opengame/characters/${assetName}.glb`, import.meta.url));
    const jsonLength = bytes.readUInt32LE(12);
    const model = JSON.parse(bytes.toString('utf8', 20, 20 + jsonLength));
    const nodeNames = new Set(model.nodes.map(({ name }) => name));

    assert.equal(bytes.toString('ascii', 0, 4), 'glTF');
    assert.equal(bytes.readUInt32LE(4), 2);
    assert.equal(bytes.readUInt32LE(8), bytes.length);
    assert.ok(nodeNames.has('upperarm.r'));
    assert.ok(nodeNames.has('upperarm.l'));
    assert.ok(nodeNames.has('lowerarm.r'));
    assert.ok(nodeNames.has('lowerarm.l'));
    assert.ok(nodeNames.has('hand.r'));
    assert.ok(nodeNames.has('hand.l'));
    assert.ok(model.animations.some(({ name }) => name.toLowerCase().includes('idle')));
  });
}
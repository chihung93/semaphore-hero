import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { gameFonts, vietnameseFontSample } from '../../src/core/fonts.js';

const fontFiles = {
  'noto-sans': '../../assets/fonts/noto-sans/NotoSans-Variable.ttf',
  nunito: '../../assets/fonts/nunito/Nunito-Variable.ttf',
  vt323: '../../assets/fonts/vt323/VT323-Regular.ttf',
  'patrick-hand': '../../assets/fonts/patrick-hand/PatrickHand-Regular.ttf',
  'baloo-2': '../../assets/fonts/baloo-2/Baloo2-Variable.ttf',
  'be-vietnam-pro': '../../assets/fonts/be-vietnam-pro/BeVietnamPro-Regular.ttf',
};

function includesGlyph(buffer, codePoint) {
  const tableCount = buffer.readUInt16BE(4);
  let cmapOffset;

  for (let index = 0; index < tableCount; index += 1) {
    const record = 12 + index * 16;
    if (buffer.toString('ascii', record, record + 4) === 'cmap') cmapOffset = buffer.readUInt32BE(record + 8);
  }

  if (cmapOffset === undefined) return false;
  const subtableCount = buffer.readUInt16BE(cmapOffset + 2);

  for (let index = 0; index < subtableCount; index += 1) {
    const record = cmapOffset + 4 + index * 8;
    const subtable = cmapOffset + buffer.readUInt32BE(record + 4);
    const format = buffer.readUInt16BE(subtable);

    if (format === 12) {
      const groupCount = buffer.readUInt32BE(subtable + 12);
      for (let group = 0; group < groupCount; group += 1) {
        const offset = subtable + 16 + group * 12;
        const start = buffer.readUInt32BE(offset);
        const end = buffer.readUInt32BE(offset + 4);
        if (codePoint >= start && codePoint <= end) {
          return buffer.readUInt32BE(offset + 8) + codePoint - start !== 0;
        }
      }
    }

    if (format === 4 && codePoint <= 0xffff) {
      const segmentCount = buffer.readUInt16BE(subtable + 6) / 2;
      const endCodeOffset = subtable + 14;
      const startCodeOffset = endCodeOffset + segmentCount * 2 + 2;
      const deltaOffset = startCodeOffset + segmentCount * 2;
      const rangeOffset = deltaOffset + segmentCount * 2;

      for (let segment = 0; segment < segmentCount; segment += 1) {
        const start = buffer.readUInt16BE(startCodeOffset + segment * 2);
        const end = buffer.readUInt16BE(endCodeOffset + segment * 2);
        if (codePoint < start || codePoint > end) continue;

        const delta = buffer.readInt16BE(deltaOffset + segment * 2);
        const glyphRange = buffer.readUInt16BE(rangeOffset + segment * 2);
        if (glyphRange === 0) return ((codePoint + delta) & 0xffff) !== 0;

        const glyphOffset = rangeOffset + segment * 2 + glyphRange + 2 * (codePoint - start);
        if (glyphOffset >= 0 && glyphOffset + 2 <= buffer.length) {
          const glyph = buffer.readUInt16BE(glyphOffset);
          if (glyph !== 0) return ((glyph + delta) & 0xffff) !== 0;
        }
      }
    }
  }

  return false;
}

test('every bundled font provides the complete Vietnamese specimen glyph set', async () => {
  for (const { id, name } of gameFonts) {
    const buffer = await readFile(new URL(fontFiles[id], import.meta.url));
    const missing = [...new Set(vietnameseFontSample)]
      .filter((character) => !includesGlyph(buffer, character.codePointAt(0)));

    assert.deepEqual(missing, [], `${name} is missing: ${missing.join(' ')}`);
  }
});
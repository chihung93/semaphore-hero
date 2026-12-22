import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { createSkylineBridgeScript, embedSkylineCourier } from '../../scripts/opengame-embed.js';

const template = await readFile(new URL('../../assets/opengame/skyline-courier/template-source.html', import.meta.url), 'utf8');
const sdk = await readFile(new URL('../../assets/opengame/skyline-courier/sdk.js', import.meta.url), 'utf8');

test('embeds the OpenGame gameplay, SDK, and image assets for offline iframe use', () => {
  const html = embedSkylineCourier({
    template,
    sdk,
    assets: {
      'city.webp': 'data:image/webp;base64,Y2l0eQ==',
      'courier.webp': 'data:image/webp;base64,Y291cmllcg==',
    },
    bridge: '<script>window.addEventListener("message", () => {});</script>',
  });

  assert.doesNotMatch(html, /<script src="\.\/sdk\.js"><\/script>/);
  assert.match(html, /window\.__SEMAPHORE_OPENGAME_ASSETS__/);
  assert.match(html, /data:image\/webp;base64,Y2l0eQ==/);
  assert.match(html, /data:image\/webp;base64,Y291cmllcg==/);
  assert.match(html, /wallGrace/);
  assert.match(html, /delivered===3/);
  assert.match(html, /window\.addEventListener\("message"/);
});

test('localization bridge targets the template canvas by its actual id', () => {
  const bridge = createSkylineBridgeScript();

  assert.match(bridge, /\$\('game'\)\.setAttribute\('aria-label'/);
  assert.doesNotMatch(bridge, /\$\('canvas'\)\.setAttribute/);
  assert.match(bridge, /\$\('pauseButton'\)\.onclick = \(\) => pause\(\)/);
});

test('localization bridge renders translated HUD labels as text, not HTML', () => {
  const bridge = createSkylineBridgeScript();

  assert.doesNotMatch(bridge, /\.innerHTML\s*=/);
  assert.match(bridge, /\.replaceChildren\(/);
  assert.match(bridge, /\.textContent\s*=/);
});

test('courier bridge loads the selected bundled font and Vietnamese specimen before canvas text', () => {
  const bridge = createSkylineBridgeScript('@font-face { font-family: "Noto Sans"; src: url(data:font/ttf;base64,AA==); }');

  assert.match(bridge, /fontStyles = .*@font-face/);
  assert.match(bridge, /document\.fonts\.load/);
  assert.match(bridge, /Tiếng Việt: Ắ Ằ Ẵ Ộ Ữ Đ đ ỷ ợ ngã rẽ/);
  assert.match(bridge, /__SEMAPHORE_CANVAS_FONT_READY__/);
  assert.match(template, /ctx\.font=size\+'px '\+family/);
});
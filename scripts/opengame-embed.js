import { defaultFontId, fontIds, vietnameseFontSample } from '../src/core/fonts.js';

export function createSkylineBridgeScript(fontCss = '') {
  return `<script>
(() => {
  const fontStyles = ${JSON.stringify(fontCss)};
  const availableFontIds = ${JSON.stringify(fontIds)};
  const defaultFontId = ${JSON.stringify(defaultFontId)};
  const fontSample = ${JSON.stringify(vietnameseFontSample)};
  const fontStyle = document.createElement('style');
  fontStyle.textContent = fontStyles;
  document.head.append(fontStyle);
  window.__SEMAPHORE_CANVAS_FONT_READY__ = false;
  let activeFontId = null;
  let strings = {};
  let hostPaused = false;

  async function applyFont(fontId) {
    const selectedFontId = availableFontIds.includes(fontId) ? fontId : defaultFontId;
    if (activeFontId === selectedFontId && window.__SEMAPHORE_CANVAS_FONT_READY__) return;
    document.documentElement.dataset.fontId = selectedFontId;
    window.__SEMAPHORE_CANVAS_FONT_READY__ = false;
    const family = getComputedStyle(document.documentElement).getPropertyValue('--game-font-family').trim();
    try {
      await Promise.all([400, 700].map((weight) => document.fonts.load(
        weight + ' 16px ' + family,
        fontSample,
      )));
      activeFontId = selectedFontId;
      window.__SEMAPHORE_CANVAS_FONT_READY__ = true;
    } catch {
      if (selectedFontId !== defaultFontId) {
        await applyFont(defaultFontId);
      } else {
        activeFontId = defaultFontId;
        window.__SEMAPHORE_CANVAS_FONT_READY__ = true;
      }
    }
  }

  function copy(key, values = {}) {
    let value = String(strings[key] ?? key);
    for (const [name, replacement] of Object.entries(values)) {
      value = value.replace('{' + name + '}', String(replacement));
    }
    return value;
  }

  function applyLanguage() {
    const paused = state === 'paused';
    const ended = state === 'end';
    const victory = delivered === 3;
    document.documentElement.lang = strings.language ?? 'vi';
    document.title = copy('courierTitle');
    $('game').setAttribute('aria-label', copy('courierCanvasLabel'));
    document.querySelectorAll('.top .kicker').forEach((element) => {
      element.textContent = copy('courierTagline');
    });
    $('sound').textContent = sound ? copy('courierSoundOn') : copy('courierSoundOff');
    $('sound').setAttribute('aria-label', sound ? copy('courierSoundOn') : copy('courierSoundOff'));
    $('pauseButton').textContent = paused ? copy('courierResume') : copy('courierPause');
    $('pauseButton').setAttribute('aria-label', paused ? copy('courierResume') : copy('courierPause'));
    $('left').setAttribute('aria-label', copy('courierMoveLeft'));
    $('right').setAttribute('aria-label', copy('courierMoveRight'));
    $('jump').setAttribute('aria-label', copy('courierJump'));
    $('hint').textContent = copy('courierHint');
    $('caption').textContent = copy('courierCaption');
    $('chapter').textContent = copy('courierChapter');

    if (paused) {
      $('menuTag').textContent = copy('courierPausedTag');
      $('headline').textContent = copy('courierPausedHeadline');
      $('description').textContent = copy('courierPausedDescription');
      $('start').textContent = copy('courierContinue');
    } else if (ended) {
      $('menuTag').textContent = copy('courierEndTag');
      $('headline').textContent = copy(victory ? 'courierVictoryHeadline' : 'courierLossHeadline');
      $('description').textContent = victory
        ? copy('courierVictoryDescription', { seconds: Math.ceil(remaining) })
        : copy('courierLossDescription', { delivered });
      $('start').textContent = copy('courierPlayAgain');
    } else if (state === 'title') {
      $('menuTag').textContent = copy('courierTagline');
      $('description').textContent = copy('courierDescription');
      $('start').textContent = copy('courierStart');
    }

    $('restart').textContent = copy('courierRestart');
    $('restart').hidden = !paused;
    hud();
  }

  function hudStat(label, value) {
    const stat = document.createElement('div');
    stat.className = 'stat';
    stat.textContent = label;
    const valueElement = document.createElement('strong');
    valueElement.textContent = String(value);
    stat.append(valueElement);
    return stat;
  }

  hud = function () {
    $('hud').replaceChildren(
      hudStat(copy('courierDeliveries'), delivered + ' / 3'),
      hudStat(copy('courierShiftLeft'), Math.max(0, Math.ceil(remaining)) + ' s'),
      hudStat(copy('courierDistance'), Math.floor(player?.x ?? 0) + ' m'),
    );
  };

  const originalReset = reset;
  reset = function () {
    originalReset();
    applyLanguage();
  };

  const originalBegin = begin;
  begin = function () {
    originalBegin();
    applyLanguage();
  };

  const originalPause = pause;
  pause = function () {
    originalPause();
    applyLanguage();
  };

  const originalResume = resume;
  resume = function () {
    originalResume();
    applyLanguage();
  };

  $('start').onclick = () => state === 'paused' ? resume() : begin();
  $('restart').onclick = () => begin();
  $('pauseButton').onclick = () => pause();

  const originalEnd = end;
  end = function (title, description) {
    const victory = title === 'Right on time.';
    originalEnd(
      copy(victory ? 'courierVictoryHeadline' : 'courierLossHeadline'),
      victory
        ? copy('courierVictoryDescription', { seconds: Math.ceil(remaining) })
        : copy('courierLossDescription', { delivered }),
    );
    applyLanguage();
  };

  const originalNotice = notice;
  notice = function (message) {
    if (message === 'Wall kick') message = copy('courierWallKick');
    else if (message === 'Rerouted · −7 seconds') message = copy('courierRerouted');
    else if (message.startsWith('Delivery ') && message.includes(' / 3 · thank you, courier')) {
      const current = message.slice('Delivery '.length).split(' /')[0];
      message = copy('courierDeliveryNotice', { current });
    }
    originalNotice(message);
  };

  const originalFloat = float;
  float = function (x, y, message, color) {
    originalFloat(x, y, message === 'DELIVERED' ? copy('courierDelivered') : message, color);
  };

  const originalText = text;
  text = function (message, ...args) {
    originalText(message === 'WALL KICK ↑' ? copy('courierWallKick') + ' ↑' : message, ...args);
  };

  $('sound').addEventListener('click', () => setTimeout(applyLanguage, 0));
  window.addEventListener('message', (event) => {
    if (event.source !== window.parent) return;
    const data = event.data;
    if (data?.type === 'semaphore-runner-language') {
      strings = { ...data.strings, language: data.language };
      if (data.fontId !== activeFontId) void applyFont(data.fontId);
      applyLanguage();
    } else if (data?.type === 'semaphore-runner-active') {
      if (!data.active && state === 'play') {
        hostPaused = true;
        pause();
      } else if (data.active && hostPaused && state === 'paused') {
        hostPaused = false;
        resume();
      }
    }
  });

  applyLanguage();
})();
</script>`;
}

export function embedSkylineCourier({ template, sdk, assets, bridge }) {
  const sdkTag = '<script src="./sdk.js"></script>';
  const imageLoader = "im.src='./assets/'+src";
  if (!template.includes(sdkTag) || !template.includes(imageLoader) || !template.includes('</head>') || !template.includes('</body></html>')) {
    throw new Error('Skyline Courier template structure has changed; update the offline embed adapter.');
  }
  for (const filename of ['city.webp', 'courier.webp']) {
    if (!assets[filename]?.startsWith('data:image/webp;base64,')) {
      throw new Error(`Missing embedded Skyline Courier image: ${filename}`);
    }
  }

  const inlineSdk = `<script>${sdk.replace(/<\/script/gi, '<\\/script')}</script>`;
  const assetScript = `<script>window.__SEMAPHORE_OPENGAME_ASSETS__=${JSON.stringify(assets).replace(/</g, '\\u003c')};</script>`;

  return template
    .replace(sdkTag, inlineSdk)
    .replace(imageLoader, 'im.src=window.__SEMAPHORE_OPENGAME_ASSETS__[src]')
    .replace('</head>', `${assetScript}</head>`)
    .replace('</body></html>', `${bridge}</body></html>`);
}
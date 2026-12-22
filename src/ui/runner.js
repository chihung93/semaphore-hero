const courierTextKeys = [
  'courierAccessibleTitle',
  'courierTitle',
  'courierCanvasLabel',
  'courierTagline',
  'courierDescription',
  'courierStart',
  'courierContinue',
  'courierPlayAgain',
  'courierRestart',
  'courierSoundOn',
  'courierSoundOff',
  'courierPause',
  'courierResume',
  'courierHint',
  'courierPausedTag',
  'courierPausedHeadline',
  'courierPausedDescription',
  'courierEndTag',
  'courierVictoryHeadline',
  'courierVictoryDescription',
  'courierLossHeadline',
  'courierLossDescription',
  'courierDeliveries',
  'courierShiftLeft',
  'courierDistance',
  'courierDelivered',
  'courierDeliveryNotice',
  'courierWallKick',
  'courierRerouted',
  'courierCaption',
  'courierChapter',
  'courierMoveLeft',
  'courierMoveRight',
  'courierJump',
];

export function createRunnerView(t, getFontId = () => 'noto-sans') {
  const section = document.createElement('section');
  section.className = 'courier-view panel';
  section.hidden = true;

  const heading = document.createElement('h2');
  const frame = document.createElement('iframe');
  frame.className = 'courier-frame';
  frame.setAttribute('sandbox', 'allow-scripts');
  frame.setAttribute('title', t('courierAccessibleTitle'));
  frame.setAttribute('allow', 'autoplay');
  frame.referrerPolicy = 'no-referrer';

  const embeddedGame = globalThis.__SEMAPHORE_SKYLINE_GAME__;
  if (typeof embeddedGame === 'string') {
    frame.srcdoc = embeddedGame;
  } else {
    frame.src = './assets/opengame/skyline-courier/template-source.html';
  }

  section.append(heading, frame);

  let translator = t;
  let active = false;

  function sendState() {
    if (!frame.contentWindow) return;
    const strings = Object.fromEntries(courierTextKeys.map((key) => [key, translator(key, {
      current: '{current}',
      delivered: '{delivered}',
      seconds: '{seconds}',
    })]));
    frame.contentWindow.postMessage({
      type: 'semaphore-runner-language',
      language: document.documentElement.lang || 'vi',
      fontId: getFontId(),
      strings,
    }, '*');
    frame.contentWindow.postMessage({ type: 'semaphore-runner-active', active }, '*');
  }

  frame.addEventListener('load', sendState);

  return {
    element: section,
    updateLabels(nextTranslator) {
      translator = nextTranslator;
      heading.textContent = translator('courierTitle');
      frame.setAttribute('title', translator('courierAccessibleTitle'));
      sendState();
    },
    setActive(value) {
      active = Boolean(value);
      sendState();
    },
  };
}
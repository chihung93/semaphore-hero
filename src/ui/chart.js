import { semaphore, semaphorePositionClockTimes } from '../../data/semaphore.js';
import { createPositionGuide } from './position-guide.js';

const controlLabels = {
  NUMBER: 'signalNumber',
  J: 'signalJLetter',
  CANCEL: 'signalCancel',
  REST: 'signalRest',
};

export function getChartSignals() {
  const letters = Object.values(semaphore)
    .filter((signal) => signal.kind === 'letter')
    .sort((left, right) => left.token.localeCompare(right.token));
  const controls = ['NUMBER', 'CANCEL', 'REST'].map((token) => semaphore[token]);
  return [...letters, ...controls];
}

function makeElement(tag, className, text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text) element.textContent = text;
  return element;
}

export function createChartView({ t, onSelect }) {
  const section = makeElement('section', 'chart-view panel');
  section.hidden = true;
  const heading = makeElement('h2', '', t('chartTitle'));
  const stage = makeElement('div', 'chart-stage');
  const canvas = document.createElement('canvas');
  canvas.className = 'character-canvas';
  canvas.setAttribute('role', 'img');
  canvas.setAttribute('aria-label', t('chartCharacterDescription'));
  const modelCanvas = document.createElement('canvas');
  modelCanvas.className = 'character-canvas three-canvas';
  modelCanvas.hidden = true;
  modelCanvas.setAttribute('role', 'img');
  modelCanvas.setAttribute('aria-label', t('chartCharacterDescription'));
  const positionGuide = createPositionGuide(t, [canvas, modelCanvas]);
  const selected = makeElement('p', 'chart-selection', t('chartPrompt'));
  selected.setAttribute('role', 'status');
  selected.setAttribute('aria-live', 'polite');
  stage.append(positionGuide.element, selected);

  const grid = makeElement('div', 'chart-grid');
  grid.setAttribute('role', 'group');
  grid.setAttribute('aria-label', t('chartTitle'));
  const buttons = new Map();
  let selectedToken = null;
  let selectedSignal = null;

  function displayName(signal, translator = t) {
    return controlLabels[signal.token]
      ? translator(controlLabels[signal.token])
      : signal.token;
  }

  function select(signal) {
    selectedToken = signal.token;
    selectedSignal = signal;
    for (const [token, button] of buttons) {
      button.setAttribute('aria-pressed', String(token === selectedToken));
    }
    updatePositionGuide(t, signal);
    onSelect(signal);
  }

  function updatePositionGuide(translator, signal) {
    positionGuide.update(signal ? {
      ...signal,
      token: displayName(signal, translator),
    } : null, translator);
    selected.textContent = signal
      ? translator('chartSignalPosition', {
        token: displayName(signal, translator),
        left: semaphorePositionClockTimes[signal.leftPosition],
        right: semaphorePositionClockTimes[signal.rightPosition],
      })
      : translator('chartPrompt');
  }

  for (const signal of getChartSignals()) {
    const label = displayName(signal);
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'chart-cell';
    button.textContent = label;
    button.setAttribute('aria-label', t('chartSignalDescription', { token: label }));
    button.setAttribute('aria-pressed', 'false');
    button.addEventListener('click', () => select(signal));
    buttons.set(signal.token, button);
    grid.append(button);
  }

  section.append(heading, stage, grid);

  return {
    element: section,
    canvas,
    modelCanvas,
    positionGuide,
    updateLabels(translator) {
      heading.textContent = translator('chartTitle');
      canvas.setAttribute('aria-label', translator('chartCharacterDescription'));
      modelCanvas.setAttribute('aria-label', translator('chartCharacterDescription'));
      grid.setAttribute('aria-label', translator('chartTitle'));
      positionGuide.updateLabels(translator);
      for (const signal of getChartSignals()) {
        const label = displayName(signal, translator);
        const button = buttons.get(signal.token);
        button.textContent = label;
        button.setAttribute('aria-label', translator('chartSignalDescription', { token: label }));
      }
      updatePositionGuide(translator, selectedSignal);
    },
  };
}
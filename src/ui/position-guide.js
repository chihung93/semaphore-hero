import { semaphorePositionClockTimes } from '../../data/semaphore.js';

export const defaultSelectedNumberColors = Object.freeze({
  background: '#ffd05f',
  border: '#a1f4f4',
  text: '#171b1c',
});

function restoreColor(color, fallback) {
  return typeof color === 'string' && /^#[\da-f]{6}$/iu.test(color)
    ? color.toLowerCase()
    : fallback;
}

export function applySelectedNumberColors(backgroundColor, borderColor, textColor, root = document.documentElement) {
  const selectedColors = {
    background: restoreColor(backgroundColor, defaultSelectedNumberColors.background),
    border: restoreColor(borderColor, defaultSelectedNumberColors.border),
    text: restoreColor(textColor, defaultSelectedNumberColors.text),
  };

  root.style.setProperty('--selected-number-background-color', selectedColors.background);
  root.style.setProperty('--selected-number-border-color', selectedColors.border);
  root.style.setProperty('--selected-number-text-color', selectedColors.text);
  return selectedColors;
}

export function createPositionGuide(t, canvases) {
  const cityArt = globalThis.__SEMAPHORE_CITY_ART__
    ? `url("data:image/webp;base64,${globalThis.__SEMAPHORE_CITY_ART__}")`
    : 'url("./assets/opengame/skyline-courier/city.webp")';
  document.documentElement.style.setProperty('--city-art', cityArt);

  const guide = document.createElement('div');
  guide.className = 'position-guide';
  const heading = document.createElement('h3');
  heading.className = 'position-guide-title';
  heading.textContent = t('positionGuideTitle');
  const dial = document.createElement('div');
  dial.className = 'position-dial';
  dial.setAttribute('role', 'group');
  canvases.forEach((canvas) => dial.append(canvas));

  const markers = new Map();
  for (const [position, time] of semaphorePositionClockTimes.entries()) {
    const marker = document.createElement('span');
    marker.className = 'position-dial-marker';
    marker.textContent = time;
    marker.dataset.position = String(position);
    marker.dataset.leftActive = 'false';
    marker.dataset.rightActive = 'false';
    markers.set(position, marker);
    dial.append(marker);
  }

  const legend = document.createElement('div');
  legend.className = 'position-guide-legend';
  const leftArm = document.createElement('span');
  leftArm.className = 'position-guide-left';
  const rightArm = document.createElement('span');
  rightArm.className = 'position-guide-right';
  legend.append(leftArm, rightArm);
  guide.append(heading, dial, legend);

  function updateLabels(translator) {
    heading.textContent = translator('positionGuideTitle');
    leftArm.textContent = translator('leftArm');
    rightArm.textContent = translator('rightArm');
    for (const [position, marker] of markers) {
      marker.setAttribute('aria-label', translator('clockPositionDescription', {
        time: semaphorePositionClockTimes[position],
      }));
    }
  }

  function update(signal, translator = t) {
    dial.setAttribute('aria-label', signal
      ? translator('chartSignalPosition', {
        token: signal.token,
        left: semaphorePositionClockTimes[signal.leftPosition],
        right: semaphorePositionClockTimes[signal.rightPosition],
      })
      : translator('positionGuideTitle'));
    for (const [position, marker] of markers) {
      marker.dataset.leftActive = String(signal?.leftPosition === position);
      marker.dataset.rightActive = String(signal?.rightPosition === position);
    }
  }

  updateLabels(t);
  update(null);
  return { element: guide, dial, markers, update, updateLabels };
}
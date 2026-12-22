import { defaultBackgroundId, gameBackgrounds } from '../core/backgrounds.js';

export function applyGameBackground(backgroundId, root = document.documentElement) {
  const background = gameBackgrounds.find(({ id }) => id === backgroundId)
    ?? gameBackgrounds.find(({ id }) => id === defaultBackgroundId);
  root.dataset.backgroundId = background.id;
  root.style.setProperty('--background-art', background.art);
  root.style.setProperty('--background-shade', background.shade);
  root.style.setProperty('--background-stage-shade', background.stageShade);
  return background.id;
}
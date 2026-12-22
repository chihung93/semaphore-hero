import { defaultBackgroundId, gameBackgrounds } from '../core/backgrounds.js';

const activeRequests = new WeakMap();

export function resolveBackgroundAsset(path, baseURI = globalThis.document?.baseURI) {
  return baseURI ? new URL(path, baseURI).href : path;
}

function loadImage(url) {
  if (typeof Image !== 'function') return Promise.resolve(false);

  return new Promise((resolve) => {
    const image = new Image();
    image.onload = () => resolve(true);
    image.onerror = () => resolve(false);
    image.src = url;
  });
}

function applyStyles(root, background, art = background.art) {
  root.dataset.backgroundId = background.id;
  root.style.setProperty('--background-art', art);
  root.style.setProperty('--background-shade', background.shade);
  root.style.setProperty('--background-stage-shade', background.stageShade);
  root.style.setProperty('--background-image-rendering', background.pixelArt ? 'pixelated' : 'auto');
}

export function applyGameBackground(backgroundId, root = document.documentElement, imageLoader = loadImage) {
  const background = gameBackgrounds.find(({ id }) => id === backgroundId)
    ?? gameBackgrounds.find(({ id }) => id === defaultBackgroundId);
  const requestId = (activeRequests.get(root) ?? 0) + 1;
  activeRequests.set(root, requestId);
  applyStyles(root, background);

  if (!background.imagePaths?.length) return background.id;

  const imageUrls = background.imagePaths.map((path) => resolveBackgroundAsset(path, root.ownerDocument?.baseURI));
  Promise.all(imageUrls.map((url) => Promise.resolve().then(() => imageLoader(url))))
    .then((loaded) => {
      if (activeRequests.get(root) !== requestId) return;
      if (!loaded.every(Boolean)) {
        const fallback = gameBackgrounds.find(({ id }) => id === defaultBackgroundId);
        applyStyles(root, fallback);
        return;
      }

      const art = imageUrls.reverse().map((url) => `url("${url}")`).join(', ');
      applyStyles(root, background, art);
    })
    .catch(() => {
      if (activeRequests.get(root) !== requestId) return;
      const fallback = gameBackgrounds.find(({ id }) => id === defaultBackgroundId);
      applyStyles(root, fallback);
    });

  return background.id;
}
import { defaultFontId, fontIds, vietnameseFontSample } from '../core/fonts.js';

export async function applyGameFont(fontId) {
  const selectedFontId = fontIds.includes(fontId) ? fontId : defaultFontId;
  const root = document.documentElement;
  root.dataset.fontId = selectedFontId;
  const family = getComputedStyle(root).getPropertyValue('--game-font-family').trim();

  if (!family || !document.fonts?.load) return selectedFontId;

  try {
    await Promise.all([400, 700].map((weight) => document.fonts.load(
      `${weight} 16px ${family}`,
      vietnameseFontSample,
    )));
    return selectedFontId;
  } catch {
    root.dataset.fontId = defaultFontId;
    const defaultFamily = getComputedStyle(root).getPropertyValue('--game-font-family').trim();
    try {
      await Promise.all([400, 700].map((weight) => document.fonts.load(
        `${weight} 16px ${defaultFamily}`,
        vietnameseFontSample,
      )));
    } catch {
      return defaultFontId;
    }
    return defaultFontId;
  }
}
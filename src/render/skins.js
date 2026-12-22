const bundledSkins = globalThis.__SEMAPHORE_HERO_SKINS__;
const skins = Array.isArray(bundledSkins) ? bundledSkins : [];

export function getSkins() {
  return skins;
}

export function getSkin(id) {
  return skins.find((skin) => skin.role === id)
    ?? skins.find((skin) => skin.role === 'cute-cat-hero')
    ?? skins[0]
    ?? null;
}
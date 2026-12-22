const bundledSkins = globalThis.__SEMAPHORE_HERO_SKINS__;
const skins = Array.isArray(bundledSkins) ? bundledSkins : [];

export function getSkins() {
  return skins;
}

export function getSkin(id, genderVariant = 'neutral') {
  return skins.find((skin) => skin.role === id && skin.genderVariant === genderVariant)
    ?? skins.find((skin) => skin.role === id)
    ?? skins.find((skin) => skin.id === id)
    ?? skins[0]
    ?? null;
}
const prefix = 'semaphore-hero:v1:';
const memory = new Map();

function getStorage() {
  if (typeof window === 'undefined') {
    return null;
  }

  try {
    return window.localStorage ?? null;
  } catch {
    return null;
  }
}

export function readStored(key, fallback) {
  const memoryKey = `${prefix}${key}`;

  try {
    const raw = getStorage()?.getItem(memoryKey);

    if (raw === null || raw === undefined) {
      return { value: memory.get(memoryKey) ?? fallback, persistent: Boolean(getStorage()) };
    }

    return { value: JSON.parse(raw), persistent: true };
  } catch {
    return { value: memory.get(memoryKey) ?? fallback, persistent: false };
  }
}

export function writeStored(key, value) {
  const memoryKey = `${prefix}${key}`;
  memory.set(memoryKey, value);

  try {
    const storage = getStorage();

    if (!storage) {
      return false;
    }

    storage.setItem(memoryKey, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export function removeStored(key) {
  const memoryKey = `${prefix}${key}`;
  memory.delete(memoryKey);

  try {
    getStorage()?.removeItem(memoryKey);
  } catch {
    return false;
  }

  return true;
}
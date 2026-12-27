/** Browser Web Storage partition identifier supported by `safeStorage`. */
export type StorageKind = 'local' | 'session';

function resolveStorage(kind: StorageKind): Storage | null {
  if (typeof window === 'undefined') return null;

  try {
    return kind === 'session' ? window.sessionStorage : window.localStorage;
  } catch {
    return null;
  }
}

/** Reads a key from browser storage, returning `null` cleanly when storage is unavailable or blocked. */
export function readStorageItem(kind: StorageKind, key: string): string | null {
  const store = resolveStorage(kind);
  if (!store) return null;

  try {
    return store.getItem(key);
  } catch {
    return null;
  }
}

/** Writes a value to browser storage, returning `false` cleanly when quota or privacy restrictions block writes. */
export function writeStorageItem(kind: StorageKind, key: string, value: string): boolean {
  const store = resolveStorage(kind);
  if (!store) return false;

  try {
    store.setItem(key, value);
    return true;
  } catch {
    return false;
  }
}

/** Removes a key from browser storage, failing soft when storage is unavailable or blocked. */
export function removeStorageItem(kind: StorageKind, key: string): boolean {
  const store = resolveStorage(kind);
  if (!store) return false;

  try {
    store.removeItem(key);
    return true;
  } catch {
    return false;
  }
}

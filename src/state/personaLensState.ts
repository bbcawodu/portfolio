import { parsePersonaLens, PERSONA_HERO_LENSES, type PersonaLensId } from '../data/index.ts';
import { readStorageItem, removeStorageItem, writeStorageItem } from '../platform/index.ts';

const STORAGE_KEY = 'ba-portfolio-lens';

/** Resolves the initial persona lens with precedence: URL `?lens=`/`?persona=` > `localStorage` > `'default'`. */
export function resolveInitialPersonaLens(search?: string): PersonaLensId {
  const query = search ?? (typeof location !== 'undefined' ? location.search : '');

  if (query) {
    const params = new URLSearchParams(query.startsWith('?') ? query.slice(1) : query);
    const fromQuery = parsePersonaLens(params.get('lens') ?? params.get('persona'));
    if (fromQuery) return fromQuery;
  }

  const saved = readStorageItem('local', STORAGE_KEY);
  const fromStorage = parsePersonaLens(saved);
  if (fromStorage) return fromStorage;

  return 'default';
}

/** Persists the active persona lens to `localStorage` and synchronizes `?lens=` cleanly in the address bar. */
export function persistPersonaLens(lens: PersonaLensId): void {
  if (lens === 'default') removeStorageItem('local', STORAGE_KEY);
  else writeStorageItem('local', STORAGE_KEY, lens);

  if (typeof window === 'undefined' || typeof history === 'undefined' || typeof history.replaceState !== 'function') {
    return;
  }

  if (location.protocol === 'file:') return;

  const url = new URL(window.location.href);
  url.searchParams.delete('persona');
  if (lens === 'default') url.searchParams.delete('lens');
  else url.searchParams.set('lens', PERSONA_HERO_LENSES[lens].urlSlug);
  history.replaceState(history.state, '', `${url.pathname}${url.search}${url.hash}`);
}

import { parseQuery, replaceQueryParams } from '@build-once-spa/client-router';
import { parsePersonaLens, PERSONA_HERO_LENSES, type PersonaLensId } from '../data/index.ts';
import { readStorageItem, removeStorageItem, writeStorageItem } from '../../../shared/platform/index.ts';
import { ROLE_PERSPECTIVE_ID } from './rolePerspectiveId.ts';

const STORAGE_KEY = 'ba-portfolio-lens';

/** Resolves the initial persona lens with precedence: URL `?lens=`/`?persona=` > `localStorage` > `'default'`. */
export function resolveInitialPersonaLens(search?: string): PersonaLensId {
  const query = search ?? (typeof location !== 'undefined' ? location.search : '');

  if (query) {
    const params = parseQuery(query);
    const fromQuery = parsePersonaLens(params['lens'] ?? params['persona']);
    if (fromQuery) return fromQuery;
  }

  const saved = readStorageItem('local', STORAGE_KEY);
  const fromStorage = parsePersonaLens(saved);
  if (fromStorage) return fromStorage;

  return ROLE_PERSPECTIVE_ID.default;
}

/** Persists the active persona lens to `localStorage` and synchronizes `?lens=` via the shared query helper. */
export function persistPersonaLens(lens: PersonaLensId): void {
  if (lens === ROLE_PERSPECTIVE_ID.default) removeStorageItem('local', STORAGE_KEY);
  else writeStorageItem('local', STORAGE_KEY, lens);

  if (typeof location === 'undefined' || location.protocol === 'file:') return;

  replaceQueryParams({
    persona: null,
    lens: lens === ROLE_PERSPECTIVE_ID.default ? null : PERSONA_HERO_LENSES[lens].urlSlug,
  });
}

export {
  renderHeroImpactMetricRowHtml, renderRolePerspectivesHtml,
} from './components/index.ts';
export {
  buildPersonaHeroLenses, buildRolePerspectives,
  PERSONA_HERO_LENSES, parsePersonaLens, PERSONA_LENS_ORDER, ROLE_PERSPECTIVES,
} from './data/index.ts';
export type { HeroImpactMetricRow, PersonaLensId, PersonaHeroLens } from './data/index.ts';
export {
  ROLE_PERSPECTIVE_ID,
  ROLE_PERSPECTIVE_IDS,
  isRolePerspectiveId,
  persistPersonaLens,
  resolveInitialPersonaLens,
} from './state/index.ts';
export type {
  RolePerspectiveId, RolePerspectiveMetric, RolePerspectiveEntry,
} from './types.ts';

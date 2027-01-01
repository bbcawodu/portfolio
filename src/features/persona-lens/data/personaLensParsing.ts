import type { PortfolioPageId } from '../../../shared/types.ts';
import { ROLE_PERSPECTIVE_ID, ROLE_PERSPECTIVE_IDS } from '../state/rolePerspectiveId.ts';
import type { RolePerspectiveId } from '../types.ts';
import type { STRUCTURAL_IMPACT_HIGHLIGHTS } from '../../../shared/data/profileData.ts';

/** Single metric row displayed inside the right-hand hero proof panel. */
export type HeroImpactMetricRow = (typeof STRUCTURAL_IMPACT_HIGHLIGHTS)[number];

/** Supported above-the-fold portfolio lens identifiers (default overview + 6 stakeholder personas). */
export type PersonaLensId = RolePerspectiveId;

/** Role-tailored hero framing keeping underlying verified metrics immutable while adapting emphasis. */
export interface PersonaHeroLens {
  readonly id: PersonaLensId;
  readonly tabLabel: string;
  readonly urlSlug: string;
  readonly kicker: string;
  readonly headline: string;
  readonly lead: string;
  readonly primaryCta: { readonly pageId: PortfolioPageId; readonly label: string };
  readonly panelLeft: string;
  readonly panelRight: string;
  readonly metrics: ReadonlyArray<HeroImpactMetricRow>;
}

const ALIAS_MAP: Readonly<Record<string, PersonaLensId>> = Object.freeze({
  default: ROLE_PERSPECTIVE_ID.default,
  all: ROLE_PERSPECTIVE_ID.default,
  designer: ROLE_PERSPECTIVE_ID.designer,
  'product-designer': ROLE_PERSPECTIVE_ID.designer,
  engineer: ROLE_PERSPECTIVE_ID.engineer,
  staff: ROLE_PERSPECTIVE_ID.engineer,
  'staff-engineer': ROLE_PERSPECTIVE_ID.engineer,
  manager: ROLE_PERSPECTIVE_ID.manager,
  pm: ROLE_PERSPECTIVE_ID.manager,
  em: ROLE_PERSPECTIVE_ID.manager,
  'em-pm': ROLE_PERSPECTIVE_ID.manager,
  executive: ROLE_PERSPECTIVE_ID.executive,
  cto: ROLE_PERSPECTIVE_ID.executive,
  vp: ROLE_PERSPECTIVE_ID.executive,
  founder: ROLE_PERSPECTIVE_ID.founder,
  ceo: ROLE_PERSPECTIVE_ID.founder,
  'founder-ceo': ROLE_PERSPECTIVE_ID.founder,
  researcher: ROLE_PERSPECTIVE_ID.researcher,
  academic: ROLE_PERSPECTIVE_ID.researcher,
  'academic-researcher': ROLE_PERSPECTIVE_ID.researcher,
});

/** Ordered list of above-the-fold persona lens options rendered in the hero switcher strip. */
export const PERSONA_LENS_ORDER: ReadonlyArray<PersonaLensId> = ROLE_PERSPECTIVE_IDS;

/** Normalizes canonical lens IDs and friendly outreach URL aliases (`?lens=cto`, `?lens=founder-ceo`, etc.). */
export function parsePersonaLens(raw: string | null | undefined): PersonaLensId | null {
  if (!raw) return null;

  const key = raw.trim().toLowerCase();
  return ALIAS_MAP[key] ?? null;
}

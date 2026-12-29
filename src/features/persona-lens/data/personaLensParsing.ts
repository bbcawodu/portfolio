import type { PortfolioPageId } from '../../../shared/types.ts';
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
  default: 'default',
  all: 'default',
  designer: 'designer',
  'product-designer': 'designer',
  engineer: 'engineer',
  staff: 'engineer',
  'staff-engineer': 'engineer',
  manager: 'manager',
  pm: 'manager',
  em: 'manager',
  'em-pm': 'manager',
  executive: 'executive',
  cto: 'executive',
  vp: 'executive',
  founder: 'founder',
  ceo: 'founder',
  'founder-ceo': 'founder',
  researcher: 'researcher',
  academic: 'researcher',
  'academic-researcher': 'researcher',
});

/** Ordered list of above-the-fold persona lens options rendered in the hero switcher strip. */
export const PERSONA_LENS_ORDER: ReadonlyArray<PersonaLensId> = Object.freeze([
  'default',
  'designer',
  'engineer',
  'manager',
  'executive',
  'founder',
  'researcher',
]);

/** Normalizes canonical lens IDs and friendly outreach URL aliases (`?lens=cto`, `?lens=founder-ceo`, etc.). */
export function parsePersonaLens(raw: string | null | undefined): PersonaLensId | null {
  if (!raw) return null;

  const key = raw.trim().toLowerCase();
  return ALIAS_MAP[key] ?? null;
}

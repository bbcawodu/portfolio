import type { PersonaLensMetric } from '@openwebclient/ui-chrome/chrome';
import type { RolePerspectiveId } from './state/rolePerspectiveId.ts';

export type { RolePerspectiveId };

/** Quantitative metric tile displayed inside a role-perspective panel, shared from `@openwebclient/ui-chrome/chrome`. */
export type RolePerspectiveMetric = PersonaLensMetric;

/** Single-pane stakeholder deep dive surfacing 4 plain-English bullets and hard metrics. */
export interface RolePerspectiveEntry {
  readonly id: RolePerspectiveId;
  readonly tabLabel: string;
  readonly roleTitle: string;
  readonly headline: string;
  readonly bullets: ReadonlyArray<string>;
  readonly metrics: ReadonlyArray<RolePerspectiveMetric>;
  readonly assumptionNote: string;
}

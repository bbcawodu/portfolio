/** Canonical stakeholder persona identifier for the single-panel deep-dive switcher (including Default overview). */
export type RolePerspectiveId =
  | 'default'
  | 'designer'
  | 'engineer'
  | 'manager'
  | 'executive'
  | 'founder'
  | 'researcher';

/** Quantitative metric tile displayed inside a role-perspective panel. */
export interface RolePerspectiveMetric {
  readonly value: string;
  readonly label: string;
}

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

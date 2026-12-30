/** Filter category for Bradley Awodu's interactive engineering systems showcase. */
export type ProjectCategory =
  | 'all'
  | 'streaming'
  | 'healthcare'
  | 'defense'
  | 'edge'
  | 'security'
  | 'systems';

/** Featured architecture system or open-source engineering project. */
export interface PortfolioSystemItem {
  id: string;
  categories: ReadonlyArray<Exclude<ProjectCategory, 'all'>>;
  tag: string;
  title: string;
  impact: string;
  summary: string;
  proof: string;
  stack: ReadonlyArray<string>;
  previewImage?: string;
  previewAlt?: string;
  liveUrl?: string;
  secondaryUrl?: string;
  secondaryLabel?: string;
  repoUrl: string;
}

/** Category filter key for independent consulting and advisory engagement models. */
export type EngagementCategoryId = 'delivery' | 'advisory' | 'audits' | 'oss';

/** Filter tab metadata for the `/skills` independent engagements showcase. */
export interface EngagementFilterOption {
  readonly id: 'all' | EngagementCategoryId;
  readonly label: string;
}

/** Structured independent engineering engagement model (scope/cadence only). */
export interface EngagementOffering {
  readonly id: string;
  readonly category: EngagementCategoryId;
  readonly categoryLabel: string;
  readonly title: string;
  readonly cadence: string;
  readonly summary: string;
  readonly proof: string;
  readonly deliverables: ReadonlyArray<string>;
  readonly mailtoSubject: string;
}

/** Contractual and operational governance pillar for independent engagements. */
export interface EngagementGovernancePillar {
  readonly id: string;
  readonly label: string;
  readonly detail: string;
}

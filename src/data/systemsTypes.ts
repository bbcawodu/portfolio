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

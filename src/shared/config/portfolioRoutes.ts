/** Canonical portfolio route table; single source of truth for `PortfolioViewId` and `PORTFOLIO_VIEW_ID`. */
export const PORTFOLIO_ROUTE_SPECS = [
  { id: 'home', path: '/' },
  { id: 'impact', path: '/impact' },
  { id: 'systems', path: '/systems' },
  { id: 'tooling', path: '/tooling' },
  { id: 'packages', path: '/packages' },
  { id: 'skills', path: '/skills' },
] as const;

/** Canonical union of all registered portfolio view IDs derived from `PORTFOLIO_ROUTE_SPECS`. */
export type PortfolioViewId = (typeof PORTFOLIO_ROUTE_SPECS)[number]['id'];

/** Compile-time constant map of all registered portfolio view IDs. */
export const PORTFOLIO_VIEW_ID: Readonly<Record<PortfolioViewId, PortfolioViewId>> = Object.freeze({
  home: 'home',
  impact: 'impact',
  systems: 'systems',
  tooling: 'tooling',
  packages: 'packages',
  skills: 'skills',
} satisfies Record<PortfolioViewId, PortfolioViewId>);

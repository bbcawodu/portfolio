/** Canonical portfolio route map; single source of truth for view IDs and URL paths. */
export const PORTFOLIO_ROUTE_MAP = Object.freeze({
  home: '/',
  impact: '/impact',
  systems: '/systems',
  tooling: '/tooling',
  packages: '/packages',
  skills: '/skills',
} as const);

/** Canonical union of all registered portfolio view IDs derived from `PORTFOLIO_ROUTE_MAP`. */
export type PortfolioViewId = keyof typeof PORTFOLIO_ROUTE_MAP;

/** Canonical union of all registered portfolio route paths derived from `PORTFOLIO_ROUTE_MAP`. */
export type PortfolioRoutePath = (typeof PORTFOLIO_ROUTE_MAP)[PortfolioViewId];

/** Compile-time constant map of all registered portfolio view IDs. */
export const PORTFOLIO_VIEW_ID: Readonly<Record<PortfolioViewId, PortfolioViewId>> = Object.freeze({
  home: 'home',
  impact: 'impact',
  systems: 'systems',
  tooling: 'tooling',
  packages: 'packages',
  skills: 'skills',
} satisfies Record<PortfolioViewId, PortfolioViewId>);

/** Ordered canonical portfolio route table derived from `PORTFOLIO_ROUTE_MAP`. */
export const PORTFOLIO_ROUTE_SPECS: ReadonlyArray<{
  readonly id: PortfolioViewId;
  readonly path: PortfolioRoutePath;
}> = Object.freeze([
  Object.freeze({ id: PORTFOLIO_VIEW_ID.home, path: PORTFOLIO_ROUTE_MAP.home }),
  Object.freeze({ id: PORTFOLIO_VIEW_ID.impact, path: PORTFOLIO_ROUTE_MAP.impact }),
  Object.freeze({ id: PORTFOLIO_VIEW_ID.systems, path: PORTFOLIO_ROUTE_MAP.systems }),
  Object.freeze({ id: PORTFOLIO_VIEW_ID.tooling, path: PORTFOLIO_ROUTE_MAP.tooling }),
  Object.freeze({ id: PORTFOLIO_VIEW_ID.packages, path: PORTFOLIO_ROUTE_MAP.packages }),
  Object.freeze({ id: PORTFOLIO_VIEW_ID.skills, path: PORTFOLIO_ROUTE_MAP.skills }),
]);

/** Runtime guard verifying whether an unknown value is a valid `PortfolioViewId`. */
export function isPortfolioViewId(value: unknown): value is PortfolioViewId {
  return typeof value === 'string' && Object.prototype.hasOwnProperty.call(PORTFOLIO_ROUTE_MAP, value);
}

/** Runtime guard verifying whether an unknown value is a valid `PortfolioRoutePath`. */
export function isPortfolioRoutePath(value: unknown): value is PortfolioRoutePath {
  return (
    value === PORTFOLIO_ROUTE_MAP.home ||
    value === PORTFOLIO_ROUTE_MAP.impact ||
    value === PORTFOLIO_ROUTE_MAP.systems ||
    value === PORTFOLIO_ROUTE_MAP.tooling ||
    value === PORTFOLIO_ROUTE_MAP.packages ||
    value === PORTFOLIO_ROUTE_MAP.skills
  );
}

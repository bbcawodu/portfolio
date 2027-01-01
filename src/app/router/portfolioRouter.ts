import {
  createClientRouter,
  type ClientRouter,
  type CreateClientRouterOptions,
  type RouteDefinition,
  type RouteState,
} from '@build-once-spa/client-router';
import { resolveRoutePathHref } from '../../shared/utils/index.ts';
import { PORTFOLIO_ROUTE_SPECS, PORTFOLIO_VIEW_ID } from '../../shared/config/index.ts';
import type { PortfolioViewId } from '../../shared/types.ts';
import { PORTFOLIO_ROUTE_COPY } from './routerCopy.ts';

/** Route metadata powering top navigation, document titles, and Where-to-Go-Next footers. */
export interface PortfolioPageMeta {
  id: PortfolioViewId;
  path: string;
  navLabel: string;
  title: string;
  summary: string;
}

/** Options forwarded to the shared client router while portfolio owns the route table. */
export type PortfolioRouterOptions = Omit<CreateClientRouterOptions<PortfolioViewId>, 'routes'>;

/** Ordered multi-page sitemap enabling linear walkthroughs or direct deep linking. */
export const PORTFOLIO_PAGES: ReadonlyArray<PortfolioPageMeta> = Object.freeze(
  PORTFOLIO_ROUTE_SPECS.map(({ id, path }) =>
    Object.freeze({ id, path, ...PORTFOLIO_ROUTE_COPY[id] }),
  ),
);

/** Declarative portfolio route table consumed by `@build-once-spa/client-router`. */
export const PORTFOLIO_ROUTES: ReadonlyArray<RouteDefinition<PortfolioViewId>> = Object.freeze(
  PORTFOLIO_PAGES.map((page) =>
    Object.freeze({ path: page.path, view: page.id, title: page.title }),
  ),
);

/** Creates the shared client router configured with portfolio's canonical route table. */
export function createPortfolioRouter(options: PortfolioRouterOptions = {}): ClientRouter<PortfolioViewId> {
  return createClientRouter<PortfolioViewId>({ ...options, routes: PORTFOLIO_ROUTES });
}

/** Maps a resolved shared-router state to a portfolio view ID; unmatched URLs fall back to `home` strictly here. */
export function resolvePortfolioPageId(state: RouteState<PortfolioViewId>): PortfolioViewId {
  return state.matched?.view ?? PORTFOLIO_VIEW_ID.home;
}

/** Resolves a portfolio page href through the shared history/hash href resolver; throws on unknown view IDs. */
export function resolvePortfolioHref(
  pageId: PortfolioViewId,
  basePath: string,
  isFileProtocol = false,
): string {
  const page = PORTFOLIO_PAGES.find((p) => p.id === pageId);
  if (!page) throw new Error(`Unknown portfolio view ID: "${String(pageId)}"`);
  return resolveRoutePathHref(page.path, basePath, isFileProtocol);
}

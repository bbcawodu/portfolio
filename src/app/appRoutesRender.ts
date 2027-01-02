import { PORTFOLIO_VIEW_ID } from '../shared/config/index.ts';
import type { PortfolioViewId } from '../shared/types.ts';
import { renderHomePage } from '../routes/home/index.ts';

/** Synchronous page body renderer produced by a route loader. */
export type PageBodyRenderer = (basePath: string, isFile: boolean) => string;

/** Lazy or eager loader returning a synchronous page body renderer for a registered view. */
export type LazyPageLoader = () => Promise<PageBodyRenderer>;

/** Exhaustive compile-time map of every registered `PortfolioViewId` to its page loader (`home` stays eager). */
export const ROUTE_LOADERS = {
  [PORTFOLIO_VIEW_ID.home]: () => Promise.resolve(renderHomePage),
  [PORTFOLIO_VIEW_ID.impact]: async () => (await import('../routes/impact/index.ts')).renderImpactPage,
  [PORTFOLIO_VIEW_ID.systems]: async () => (await import('../routes/systems/index.ts')).renderSystemsPage,
  [PORTFOLIO_VIEW_ID.tooling]: async () => (await import('../routes/tooling/index.ts')).renderToolingPage,
  [PORTFOLIO_VIEW_ID.packages]: async () => (await import('../routes/packages/index.ts')).renderPackagesPage,
  [PORTFOLIO_VIEW_ID.skills]: async () => (await import('../routes/skills/index.ts')).renderSkillsPage,
} as const satisfies Readonly<Record<PortfolioViewId, LazyPageLoader>>;

const routeRendererCache = new Map<PortfolioViewId, PageBodyRenderer>();
const inflightRouteLoads = new Map<PortfolioViewId, Promise<PageBodyRenderer>>();

/** Boot-time invariant verifying every registered route view ID has an own loader function in `loaders`. */
export function assertAllRoutesHaveLoaders<TView extends string>(
  routes: ReadonlyArray<{ readonly view?: TView }>,
  loaders: Readonly<Record<TView, LazyPageLoader>>,
): void {
  for (const route of routes) {
    if (!route.view) {
      throw new Error('Registered route is missing a view ID');
    }
    const loader = Object.hasOwn(loaders, route.view) ? loaders[route.view] : undefined;
    if (typeof loader !== 'function') {
      throw new Error(`Missing route loader for registered view "${route.view}"`);
    }
  }
}

function getRequiredLoader(pageId: PortfolioViewId): LazyPageLoader {
  if (!Object.hasOwn(ROUTE_LOADERS, pageId)) {
    throw new Error(`No loader registered for portfolio view ID: "${String(pageId)}"`);
  }
  return ROUTE_LOADERS[pageId];
}

/** Returns true when a route renderer is already available synchronously in memory. */
export function isRouteCached(pageId: PortfolioViewId): boolean {
  return pageId === PORTFOLIO_VIEW_ID.home || routeRendererCache.has(pageId);
}

/** Clears the in-memory lazy route renderer cache (used by unit tests). */
export function clearRouteRendererCache(): void {
  routeRendererCache.clear();
  inflightRouteLoads.clear();
}

/** Synchronously renders a route body when eager (`home`) or already cached; returns empty string otherwise. */
export function renderActivePageBodySync(
  pageId: PortfolioViewId,
  basePath: string,
  isFile: boolean,
): string {
  if (pageId === PORTFOLIO_VIEW_ID.home) return renderHomePage(basePath, isFile);
  const cached = routeRendererCache.get(pageId);
  return cached ? cached(basePath, isFile) : '';
}

async function loadLazyRouteRenderer(pageId: PortfolioViewId): Promise<PageBodyRenderer> {
  const loader = getRequiredLoader(pageId);
  const cached = routeRendererCache.get(pageId);
  if (cached) return cached;

  const existing = inflightRouteLoads.get(pageId);
  if (existing) return existing;

  const pending = loader()
    .then((renderer) => {
      routeRendererCache.set(pageId, renderer);
      return renderer;
    })
    .finally(() => {
      inflightRouteLoads.delete(pageId);
    });

  inflightRouteLoads.set(pageId, pending);
  return pending;
}

/** Renders the main landmark body for the active portfolio route, lazy-loading and caching non-home routes. */
export async function renderActivePageBody(
  pageId: PortfolioViewId,
  basePath: string,
  isFile: boolean,
): Promise<string> {
  if (pageId === PORTFOLIO_VIEW_ID.home) return renderHomePage(basePath, isFile);
  const renderer = await loadLazyRouteRenderer(pageId);
  return renderer(basePath, isFile);
}

import type { PortfolioPageId } from '../shared/types.ts';
import { renderHomePage } from '../routes/home/index.ts';

type LazyRouteId = Exclude<PortfolioPageId, 'home'>;
type LazyRouteRenderer = (basePath: string) => string;

const ROUTE_LOADERS: Record<LazyRouteId, () => Promise<LazyRouteRenderer>> = {
  impact: async () => (await import('../routes/impact/index.ts')).renderImpactPage,
  systems: async () => (await import('../routes/systems/index.ts')).renderSystemsPage,
  tooling: async () => (await import('../routes/tooling/index.ts')).renderToolingPage,
  packages: async () => (await import('../routes/packages/index.ts')).renderPackagesPage,
  skills: async () => (await import('../routes/skills/index.ts')).renderSkillsPage,
};

const routeRendererCache = new Map<LazyRouteId, LazyRouteRenderer>();
const inflightRouteLoads = new Map<LazyRouteId, Promise<LazyRouteRenderer>>();

/** Returns true when a route renderer is already available synchronously in memory. */
export function isRouteCached(pageId: PortfolioPageId): boolean {
  return pageId === 'home' || routeRendererCache.has(pageId);
}

/** Clears the in-memory lazy route renderer cache (used by unit tests). */
export function clearRouteRendererCache(): void {
  routeRendererCache.clear();
  inflightRouteLoads.clear();
}

/** Synchronously renders a route body when eager (`home`) or already cached; returns empty string otherwise. */
export function renderActivePageBodySync(
  pageId: PortfolioPageId,
  basePath: string,
  isFile: boolean,
): string {
  if (pageId === 'home') return renderHomePage(basePath, isFile);
  const cached = routeRendererCache.get(pageId);
  return cached ? cached(basePath) : '';
}

async function loadLazyRouteRenderer(pageId: LazyRouteId): Promise<LazyRouteRenderer> {
  const cached = routeRendererCache.get(pageId);
  if (cached) return cached;

  const existing = inflightRouteLoads.get(pageId);
  if (existing) return existing;

  const pending = ROUTE_LOADERS[pageId]()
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
  pageId: PortfolioPageId,
  basePath: string,
  isFile: boolean,
): Promise<string> {
  if (pageId === 'home') return renderHomePage(basePath, isFile);
  const renderer = await loadLazyRouteRenderer(pageId);
  return renderer(basePath);
}

import {
  buildRouterHref,
  createClientRouter,
  type ClientRouter,
  type CreateClientRouterOptions,
  type RouteDefinition,
  type RouteState,
} from '@build-once-spa/client-router';
import { normalizeBasePath } from '@build-once-spa/runtime-base-path';
import { TOTAL_PUBLISHED_PACKAGES } from '../data/index.ts';

/** Supported top-level routes in Bradley Awodu's platform-agnostic multi-page portfolio. */
export type PortfolioPageId = 'home' | 'impact' | 'systems' | 'tooling' | 'packages' | 'skills';

/** Route metadata powering top navigation, document titles, and Where-to-Go-Next footers. */
export interface PortfolioPageMeta {
  id: PortfolioPageId;
  path: string;
  navLabel: string;
  title: string;
  summary: string;
}

/** Options forwarded to the shared client router while portfolio owns the route table. */
export type PortfolioRouterOptions = Omit<CreateClientRouterOptions<PortfolioPageId>, 'routes'>;

/** Ordered multi-page sitemap enabling linear walkthroughs or direct deep linking. */
export const PORTFOLIO_PAGES: ReadonlyArray<PortfolioPageMeta> = Object.freeze([
  {
    id: 'home',
    path: '/',
    navLabel: 'Overview',
    title: 'Bradley Awodu — Staff Software Engineer',
    summary: '30-second executive summary, live runtime proof, and quick paths by audience.',
  },
  {
    id: 'impact',
    path: '/impact',
    navLabel: 'Impact',
    title: 'Funimation & Crunchyroll Impact — Bradley Awodu',
    summary: 'Multi-OEM Smart TV unification, playback reliability & quantified ROI across Funimation & Crunchyroll.',
  },
  {
    id: 'systems',
    path: '/systems',
    navLabel: 'Systems',
    title: 'Open-Source Systems & Live Demos — Bradley Awodu',
    summary: 'Live interactive consoles across Streaming/Smart TV, Healthcare/HIPAA, Sovereign Air-Gap & Security.',
  },
  {
    id: 'tooling',
    path: '/tooling',
    navLabel: 'My Tooling',
    title: 'Built With My Own Tooling — Bradley Awodu',
    summary: 'How this platform-agnostic site runs on published @build-once-spa/* & @openwebclient/* packages.',
  },
  {
    id: 'packages',
    path: '/packages',
    navLabel: `${TOTAL_PUBLISHED_PACKAGES} Packages`,
    title: `${TOTAL_PUBLISHED_PACKAGES} Published npm Packages — Bradley Awodu`,
    summary: 'Every live npmjs.org release across @build-once-spa/* and @openwebclient/*.',
  },
  {
    id: 'skills',
    path: '/skills',
    navLabel: 'Skills & Contact',
    title: 'Skills & Contact — Bradley Awodu',
    summary: 'Technical depth matrix and direct ways to connect.',
  },
]);

/** Declarative portfolio route table consumed by `@build-once-spa/client-router`. */
export const PORTFOLIO_ROUTES: ReadonlyArray<RouteDefinition<PortfolioPageId>> = Object.freeze(
  PORTFOLIO_PAGES.map((page) =>
    Object.freeze({ path: page.path, view: page.id, title: page.title }),
  ),
);

/** Creates the shared client router configured with portfolio's canonical route table. */
export function createPortfolioRouter(options: PortfolioRouterOptions = {}): ClientRouter<PortfolioPageId> {
  return createClientRouter<PortfolioPageId>({ ...options, routes: PORTFOLIO_ROUTES });
}

/** Maps a resolved shared-router state to a portfolio page id, falling back to Overview on unknown paths. */
export function resolvePortfolioPageId(state: RouteState<PortfolioPageId>): PortfolioPageId {
  return state.matched?.view ?? 'home';
}

/** Resolves a portfolio page href through the shared history/hash href resolver for root, subpath, or file://. */
export function resolvePortfolioHref(
  pageId: PortfolioPageId,
  basePath: string,
  isFileProtocol = false,
): string {
  const page = PORTFOLIO_PAGES.find((p) => p.id === pageId) ?? PORTFOLIO_PAGES[0];
  const path = page?.path ?? '/';
  return buildRouterHref(path, {
    basePath: normalizeBasePath(basePath),
    mode: isFileProtocol ? 'hash' : 'history',
    packaged: isFileProtocol,
  });
}

/** Returns previous/next page metadata for zero-dead-end linear page footers. */
export function getAdjacentPages(pageId: PortfolioPageId): {
  current: PortfolioPageMeta;
  prev: PortfolioPageMeta | null;
  next: PortfolioPageMeta | null;
  index: number;
  total: number;
} {
  const matched = PORTFOLIO_PAGES.findIndex((p) => p.id === pageId);
  const index = matched >= 0 ? matched : 0;
  const current = PORTFOLIO_PAGES[index] ?? PORTFOLIO_PAGES[0];
  if (!current) throw new Error('PORTFOLIO_PAGES must contain at least one route');

  return {
    current,
    prev: index > 0 ? (PORTFOLIO_PAGES[index - 1] ?? null) : null,
    next: index < PORTFOLIO_PAGES.length - 1 ? (PORTFOLIO_PAGES[index + 1] ?? null) : null,
    index,
    total: PORTFOLIO_PAGES.length,
  };
}

import { TOTAL_PUBLISHED_PACKAGES } from '../../shared/data/index.ts';
import type { EcosystemState } from '../../features/ecosystem-stats/index.ts';
import type { PortfolioPageId } from '../../shared/types.ts';
import { PORTFOLIO_PAGES, type PortfolioPageMeta } from './portfolioRouter.ts';
import {
  formatPackagesNavLabel,
  formatPackagesTitle,
  formatUnknownViewError,
} from './routerCopy.ts';

function withPackageCount(
  page: PortfolioPageMeta,
  totalPackages: number,
): PortfolioPageMeta {
  if (page.id !== 'packages') return page;

  return {
    ...page,
    navLabel: formatPackagesNavLabel(totalPackages),
    title: formatPackagesTitle(totalPackages),
  };
}

/** Projects a single route's metadata with reactive published-package count from `EcosystemState` or count. */
export function selectPageMeta(
  pageId: PortfolioPageId,
  stateOrTotal: EcosystemState | number = TOTAL_PUBLISHED_PACKAGES,
): PortfolioPageMeta {
  const total = typeof stateOrTotal === 'number' ? stateOrTotal : stateOrTotal.totalPublishedPackages;
  const base = PORTFOLIO_PAGES.find((p) => p.id === pageId);
  if (!base) throw new Error(formatUnknownViewError(pageId));

  return withPackageCount(base, total);
}

/** Projects top-level navigation items with reactive published-package count from `EcosystemState` or count. */
export function selectNavPages(
  stateOrTotal: EcosystemState | number = TOTAL_PUBLISHED_PACKAGES,
): ReadonlyArray<{ id: PortfolioPageId; path: string; label: string }> {
  const total = typeof stateOrTotal === 'number' ? stateOrTotal : stateOrTotal.totalPublishedPackages;
  return PORTFOLIO_PAGES.map((p) => ({
    id: p.id,
    path: p.path,
    label: withPackageCount(p, total).navLabel,
  }));
}

/** Returns previous/next page metadata for zero-dead-end linear page footers. */
export function getAdjacentPages(
  pageId: PortfolioPageId,
  stateOrTotal: EcosystemState | number = TOTAL_PUBLISHED_PACKAGES,
): {
  current: PortfolioPageMeta;
  prev: PortfolioPageMeta | null;
  next: PortfolioPageMeta | null;
  index: number;
  total: number;
} {
  const total = typeof stateOrTotal === 'number' ? stateOrTotal : stateOrTotal.totalPublishedPackages;
  const index = PORTFOLIO_PAGES.findIndex((p) => p.id === pageId);
  const currentBase = index >= 0 ? PORTFOLIO_PAGES[index] : undefined;
  if (!currentBase) throw new Error(formatUnknownViewError(pageId));

  const prevBase = index > 0 ? (PORTFOLIO_PAGES[index - 1] ?? null) : null;
  const nextBase = index < PORTFOLIO_PAGES.length - 1 ? (PORTFOLIO_PAGES[index + 1] ?? null) : null;

  return {
    current: withPackageCount(currentBase, total),
    prev: prevBase ? withPackageCount(prevBase, total) : null,
    next: nextBase ? withPackageCount(nextBase, total) : null,
    index,
    total: PORTFOLIO_PAGES.length,
  };
}

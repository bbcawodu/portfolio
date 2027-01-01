import { TOTAL_PUBLISHED_PACKAGES } from '../../shared/data/index.ts';
import type { PortfolioViewId } from '../../shared/types.ts';

/** Typed UI copy entry for a single portfolio route. */
export interface PortfolioRouteCopyEntry {
  readonly navLabel: string;
  readonly title: string;
  readonly summary: string;
}

/** Formats the reactive packages navigation label from the active package count. */
export function formatPackagesNavLabel(totalPackages: number): string {
  return `${totalPackages} Packages`;
}

/** Formats the reactive packages document title from the active package count. */
export function formatPackagesTitle(totalPackages: number): string {
  return `${totalPackages} Published npm Packages — Bradley Awodu`;
}

/** Formats the error message thrown when an unknown portfolio view ID is requested. */
export function formatUnknownViewError(viewId: unknown): string {
  return `Unknown portfolio view ID: "${String(viewId)}"`;
}

/** Canonical English route copy catalog keyed by `PortfolioViewId`. */
export const PORTFOLIO_ROUTE_COPY: Readonly<Record<PortfolioViewId, PortfolioRouteCopyEntry>> = Object.freeze({
  home: Object.freeze({
    navLabel: 'Overview',
    title: 'Bradley Awodu — Staff Software Engineer',
    summary: '30-second executive summary, live runtime proof, and quick paths by audience.',
  }),
  impact: Object.freeze({
    navLabel: 'Impact',
    title: 'Funimation & Crunchyroll Impact — Bradley Awodu',
    summary: 'Multi-OEM Smart TV unification, playback reliability & quantified ROI across Funimation & Crunchyroll.',
  }),
  systems: Object.freeze({
    navLabel: 'Systems',
    title: 'Open-Source Systems & Live Demos — Bradley Awodu',
    summary: 'Live interactive consoles across Streaming/Smart TV, Healthcare/HIPAA, Sovereign Air-Gap & Security.',
  }),
  tooling: Object.freeze({
    navLabel: 'My Tooling',
    title: 'Built With My Own Tooling — Bradley Awodu',
    summary: 'How this platform-agnostic site runs on published @build-once-spa/* & @openwebclient/* packages.',
  }),
  packages: Object.freeze({
    navLabel: formatPackagesNavLabel(TOTAL_PUBLISHED_PACKAGES),
    title: formatPackagesTitle(TOTAL_PUBLISHED_PACKAGES),
    summary: 'Every live npmjs.org release across @build-once-spa/* and @openwebclient/*.',
  }),
  skills: Object.freeze({
    navLabel: 'Skills & Contact',
    title: 'Skills & Contact — Bradley Awodu',
    summary: 'Technical depth matrix and direct ways to connect.',
  }),
});

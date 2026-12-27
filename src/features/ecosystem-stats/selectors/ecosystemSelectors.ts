import {
  BUILD_ONCE_PACKAGES,
  OPENCLIENT_PACKAGES,
  getPublishedPackageVersion,
  type PublishedNpmPackage,
} from '../../../shared/data/packagesData.ts';
import { SELF_TOOLING_STACK, type SelfToolingItem } from '../../../shared/data/profileData.ts';
import { portfolioEcosystemStore } from '../state/index.ts';
import type { EcosystemState } from '../types.ts';

/** Read-only summary view returned by `selectEcosystemStats`. */
export interface EcosystemStatsSummary {
  readonly activeRfcCount: number;
  readonly executableRuleCount: number;
  readonly latestManifestVersion: string;
  readonly openclientCustomElementCount: number;
  readonly postMortemCount: number;
  readonly buildOncePackageCount: number;
  readonly openclientPackageCount: number;
  readonly totalPublishedPackages: number;
  readonly isLiveHydrated: boolean;
}

/** Projects top-level RFC, Custom Element, and package count metrics from `EcosystemState`. */
export function selectEcosystemStats(state: EcosystemState): EcosystemStatsSummary {
  return {
    activeRfcCount: state.activeRfcCount,
    executableRuleCount: state.executableRuleCount,
    latestManifestVersion: state.latestManifestVersion,
    openclientCustomElementCount: state.openclientCustomElementCount,
    postMortemCount: state.postMortemCount,
    buildOncePackageCount: state.buildOncePackageCount,
    openclientPackageCount: state.openclientPackageCount,
    totalPublishedPackages: state.totalPublishedPackages,
    isLiveHydrated: state.isLiveHydrated,
  };
}

/** Selects the current executable RFC rule count from `EcosystemState`. */
export function selectRfcRuleCount(state: EcosystemState): number {
  return state.executableRuleCount;
}

/** Selects the latest pinned or live-hydrated `engineering-rfcs` manifest tag. */
export function selectLatestManifestVersion(state: EcosystemState): string {
  return state.latestManifestVersion;
}

/** Selects the total published npm package count across `@build-once-spa/*` and `@openwebclient/*`. */
export function selectTotalPublishedPackages(state: EcosystemState): number {
  return state.totalPublishedPackages;
}

/** Selects the version string for a published package with build-time manifest fallback. */
export function selectPackageVersion(state: EcosystemState, pkgName: string): string {
  return state.packageVersions[pkgName] ?? getPublishedPackageVersion(pkgName);
}

/** Projects published npm packages for a scope with store-resolved versions and live discovered extras. */
export function selectPublishedPackages(
  state: EcosystemState,
  scope: 'build-once' | 'openclient',
): ReadonlyArray<PublishedNpmPackage> {
  const source = scope === 'build-once' ? BUILD_ONCE_PACKAGES : OPENCLIENT_PACKAGES;
  const curated = source.map((pkg) => ({
    ...pkg,
    version: selectPackageVersion(state, pkg.name),
  }));

  const seen = new Set(curated.map((pkg) => pkg.name));
  const extras: PublishedNpmPackage[] = [];

  for (const pkg of state.discoveredPackages) {
    const matchesScope =
      scope === 'build-once'
        ? pkg.name.startsWith('@build-once-spa/')
        : pkg.name.startsWith('@openwebclient/') || pkg.name === 'shared-browser-client-components';
    if (!matchesScope || seen.has(pkg.name)) continue;

    seen.add(pkg.name);
    extras.push({
      name: pkg.name,
      version: state.packageVersions[pkg.name] ?? pkg.version,
      valueLabel: 'Live npm Registry Package',
      npmUrl: pkg.npmUrl,
      githubUrl: pkg.githubUrl,
      summary: pkg.description || 'Published package discovered live from npmjs.org.',
    });
  }

  return [...curated, ...extras];
}

/** Projects the self-referential live tooling stack with store-resolved package versions. */
export function selectSelfToolingStack(state: EcosystemState): ReadonlyArray<SelfToolingItem> {
  return SELF_TOOLING_STACK.map((item) => ({
    ...item,
    version: selectPackageVersion(state, item.pkg),
  }));
}

/** Selects whether `version.json` provenance loading has completed. */
export function selectReleaseManifestLoaded(state: EcosystemState): boolean {
  return state.releaseManifestLoaded;
}

/** Selects the formatted Release SHA provenance label for the Build Provenance footer drawer. */
export function selectReleaseProvenanceLabel(state: EcosystemState): string {
  if (!state.releaseManifestLoaded) return 'loading version.json...';
  if (!state.releaseManifest) return 'immutable build-once bundle';

  return `${(state.releaseManifest.commitSha || '').slice(0, 8)} · ${state.releaseManifest.releaseId || 'live'}`;
}

/** Reads the current `EcosystemState` snapshot through the selectors boundary (`RFC-001 §7.3`). */
export function readPortfolioEcosystemState(): EcosystemState {
  return portfolioEcosystemStore.getState();
}

/** Reads the projected ecosystem stats summary from the reactive portfolio store. */
export function readPortfolioEcosystemStats(): EcosystemStatsSummary {
  return selectEcosystemStats(portfolioEcosystemStore.getState());
}

/** Reads the current published npm package count from the reactive portfolio store. */
export function readTotalPublishedPackages(): number {
  return selectTotalPublishedPackages(portfolioEcosystemStore.getState());
}

/** Reads whether `version.json` provenance loading has completed in the reactive portfolio store. */
export function readReleaseManifestLoaded(): boolean {
  return selectReleaseManifestLoaded(portfolioEcosystemStore.getState());
}

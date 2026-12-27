import { ECOSYSTEM_RFC_STATS } from '../data/ecosystemStats.ts';
import {
  BUILD_ONCE_PACKAGE_COUNT,
  BUILD_ONCE_PACKAGES,
  OPENCLIENT_PACKAGE_COUNT,
  OPENCLIENT_PACKAGES,
  TOTAL_PUBLISHED_PACKAGES,
} from '../data/packagesData.ts';
import type { LiveDiscoveredPackage, LiveEcosystemSnapshot } from './liveEcosystemClient.ts';
import type { PortfolioVersionManifest } from './versionClient.ts';

/** Single-source reactive runtime state for upstream RFC metrics, package versions, and release provenance. */
export interface EcosystemState {
  readonly activeRfcCount: number;
  readonly executableRuleCount: number;
  readonly latestManifestVersion: string;
  readonly openclientCustomElementCount: number;
  readonly postMortemCount: number;
  readonly buildOncePackageCount: number;
  readonly openclientPackageCount: number;
  readonly totalPublishedPackages: number;
  readonly packageVersions: Readonly<Record<string, string>>;
  readonly discoveredPackages: ReadonlyArray<LiveDiscoveredPackage>;
  readonly isLiveHydrated: boolean;
  readonly releaseManifest: PortfolioVersionManifest | null;
  readonly releaseManifestLoaded: boolean;
}

/** Subscriber callback invoked whenever the ecosystem store updates. */
export type EcosystemStoreListener = (state: EcosystemState) => void;

/** Minimal typed reactive store holding single-source ecosystem stats, versions, and release provenance. */
export interface EcosystemStore {
  getState(): EcosystemState;
  hydrate(snapshot: LiveEcosystemSnapshot): EcosystemState;
  setReleaseManifest(manifest: PortfolioVersionManifest | null): EcosystemState;
  subscribe(listener: EcosystemStoreListener): () => void;
  reset(): EcosystemState;
}

function buildInitialPackageVersions(): Readonly<Record<string, string>> {
  const entries = [...BUILD_ONCE_PACKAGES, ...OPENCLIENT_PACKAGES].map((pkg) => [
    pkg.name,
    pkg.version,
  ] as const);

  return Object.freeze(Object.fromEntries(entries));
}

/** Creates the frozen initial `EcosystemState` seeded from build-time synced data modules. */
export function createInitialEcosystemState(): EcosystemState {
  return Object.freeze({
    activeRfcCount: ECOSYSTEM_RFC_STATS.activeRfcCount,
    executableRuleCount: ECOSYSTEM_RFC_STATS.executableRuleCount,
    latestManifestVersion: ECOSYSTEM_RFC_STATS.latestManifestVersion,
    openclientCustomElementCount: ECOSYSTEM_RFC_STATS.openclientCustomElementCount,
    postMortemCount: ECOSYSTEM_RFC_STATS.postMortemCount,
    buildOncePackageCount: BUILD_ONCE_PACKAGE_COUNT,
    openclientPackageCount: OPENCLIENT_PACKAGE_COUNT,
    totalPublishedPackages: TOTAL_PUBLISHED_PACKAGES,
    packageVersions: buildInitialPackageVersions(),
    discoveredPackages: Object.freeze([]),
    isLiveHydrated: false,
    releaseManifest: null,
    releaseManifestLoaded: false,
  });
}

/** Creates an isolated reactive `EcosystemStore` instance (seeded with static baseline by default). */
export function createEcosystemStore(
  initialState: EcosystemState = createInitialEcosystemState(),
): EcosystemStore {
  let currentState = initialState;
  const listeners = new Set<EcosystemStoreListener>();

  const notify = (): void => {
    listeners.forEach((listener) => listener(currentState));
  };

  return {
    getState: () => currentState,
    hydrate: (snapshot: LiveEcosystemSnapshot): EcosystemState => {
      const discoveredVersions = Object.fromEntries(
        (snapshot.discoveredPackages ?? []).map((pkg) => [pkg.name, pkg.version] as const),
      );
      const nextVersions =
        snapshot.packageVersions || snapshot.discoveredPackages
          ? Object.freeze({
              ...currentState.packageVersions,
              ...discoveredVersions,
              ...(snapshot.packageVersions ?? {}),
            })
          : currentState.packageVersions;

      const nextDiscovered = snapshot.discoveredPackages
        ? Object.freeze([...snapshot.discoveredPackages])
        : currentState.discoveredPackages;
      const nextManifest = snapshot.latestManifestVersion.trim();

      currentState = Object.freeze({
        ...currentState,
        activeRfcCount:
          snapshot.activeRfcCount > 0 ? snapshot.activeRfcCount : currentState.activeRfcCount,
        executableRuleCount:
          snapshot.executableRuleCount > 0
            ? snapshot.executableRuleCount
            : currentState.executableRuleCount,
        latestManifestVersion:
          nextManifest.length > 0 ? nextManifest : currentState.latestManifestVersion,
        buildOncePackageCount: Math.max(
          currentState.buildOncePackageCount,
          snapshot.buildOncePackageCount ?? 0,
        ),
        openclientPackageCount: Math.max(
          currentState.openclientPackageCount,
          snapshot.openclientPackageCount ?? 0,
        ),
        totalPublishedPackages: Math.max(
          currentState.totalPublishedPackages,
          snapshot.totalPublishedPackages ?? 0,
        ),
        packageVersions: nextVersions,
        discoveredPackages: nextDiscovered,
        isLiveHydrated: true,
      });
      notify();
      return currentState;
    },
    setReleaseManifest: (manifest: PortfolioVersionManifest | null): EcosystemState => {
      currentState = Object.freeze({
        ...currentState,
        releaseManifest: manifest ? Object.freeze({ ...manifest }) : null,
        releaseManifestLoaded: true,
      });
      notify();
      return currentState;
    },
    subscribe: (listener: EcosystemStoreListener): (() => void) => {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    reset: (): EcosystemState => {
      currentState = createInitialEcosystemState();
      notify();
      return currentState;
    },
  };
}

/** Shared singleton store read exclusively via selectors across portfolio views and live hydration. */
export const portfolioEcosystemStore: EcosystemStore = createEcosystemStore();

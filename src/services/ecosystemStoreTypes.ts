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

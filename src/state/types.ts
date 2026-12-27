import type {
  LiveDiscoveredPackage,
  LiveEcosystemSnapshot,
  PortfolioVersionManifest,
} from '../api/index.ts';

export type { ClientClass, DeviceContext, InputMode } from '../platform/index.ts';

/** Canonical display layout modes produced by the deterministic Display Matrix. */
export type DisplayLayoutMode =
  | 'tv-10ft'
  | 'tv-compact'
  | 'mobile-compact'
  | 'tablet-split'
  | 'desktop-standard'
  | 'desktop-wide';

/** Navigation chrome pattern mapped to each display layout mode. */
export type NavChromeMode = 'collapsed-rail' | 'bottom-bar' | 'top-bar-drawer' | 'top-bar';

/** Spacing density tier for cards, grids, and vertical rhythm. */
export type LayoutDensity = 'compact' | 'comfortable' | 'spacious';

/** Height-aware hero density tier preventing cramped short-landscape viewports. */
export type HeroDensity = 'compact' | 'standard';

/** Architecture diagram presentation mode adapted to container width. */
export type DiagramMode = 'stacked' | 'horizontal';

/** Source of an active layout override when strict automatic binding is unlocked. */
export type LayoutOverrideSource = 'api' | 'query' | 'none';

/** Observed container dimensions in CSS pixels. */
export interface ContainerDimensions {
  readonly width: number;
  readonly height: number;
}

/** Immutable preset values for a single Display Matrix row. */
export interface DisplayLayoutPreset {
  readonly mode: DisplayLayoutMode;
  readonly navChrome: NavChromeMode;
  readonly gridColumns: number;
  readonly density: LayoutDensity;
  readonly diagramMode: DiagramMode;
  readonly minHitTargetPx: number;
}

/** Complete resolved layout state stamped onto container data attributes and CSS vars. */
export interface ResolvedDisplayLayout extends DisplayLayoutPreset {
  readonly heroDensity: HeroDensity;
  readonly width: number;
  readonly height: number;
  readonly scale01: number;
  readonly strictBinding: boolean;
  readonly isOverridden: boolean;
  readonly overrideSource: LayoutOverrideSource;
}

/** Parsed URL query flags controlling strictBinding, explicit mode, or 0..1 scale. */
export interface LayoutQueryFlags {
  readonly strictBinding?: boolean;
  readonly overrideMode?: DisplayLayoutMode | null;
  readonly overrideScale?: number | null;
  readonly hasAutoReset: boolean;
}

/** Optional resolution overrides and feature-flag controls for `resolveDisplayLayout`. */
export interface ResolveDisplayLayoutOptions {
  readonly strictBinding?: boolean;
  readonly overrideMode?: DisplayLayoutMode | null;
  readonly overrideScale?: number | null;
  readonly overrideDimensions?: ContainerDimensions | null;
  readonly querySearch?: string;
}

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

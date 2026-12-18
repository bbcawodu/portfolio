/** Device class driving adaptive layout and 10-foot living-room ergonomics. */
export type ClientClass = 'tv' | 'console' | 'desktop' | 'tablet' | 'mobile';

/** Primary input modality for hit-target and navigation-chrome selection. */
export type InputMode = 'dpad' | 'pointer' | 'touch';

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

/** Device capability context fed into the deterministic Display Matrix. */
export interface DeviceContext {
  readonly clientClass: ClientClass;
  readonly inputMode: InputMode;
}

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

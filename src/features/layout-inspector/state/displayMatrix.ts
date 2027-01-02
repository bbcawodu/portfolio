import {
  DEFAULT_SCALE_RANGE, containerWidthToScale as chromeContainerWidthToScale,
  parseLayoutQueryOverride, parseLayoutScaleQuery,
  sampleContinuousScaleSteps as chromeSampleContinuousScaleSteps,
  scaleToContainerWidth as chromeScaleToContainerWidth,
} from '@openwebclient/ui-chrome/layout';
import { CLIENT_CLASS, INPUT_MODE, type DeviceContext } from '../../../shared/platform/index.ts';
import type {
  ContainerDimensions, DisplayLayoutMode, DisplayLayoutPreset, LayoutOverrideSource,
  LayoutQueryFlags, ResolvedDisplayLayout, ResolveDisplayLayoutOptions,
} from '../types.ts';
import { DISPLAY_LAYOUT_MODE, isDisplayLayoutMode } from './displayLayoutMode.ts';
import { LAYOUT_OVERRIDE_SOURCE } from './layoutOverrideSource.ts';
export { DISPLAY_LAYOUT_MODE, DISPLAY_LAYOUT_MODES, isDisplayLayoutMode } from './displayLayoutMode.ts';

/** Minimum container width (px) corresponding to continuous dogfood scale `t = 0.0`. */
export const DEFAULT_SCALE_MIN_WIDTH = DEFAULT_SCALE_RANGE.minWidth;

/** Maximum container width (px) corresponding to continuous dogfood scale `t = 1.0`. */
export const DEFAULT_SCALE_MAX_WIDTH = DEFAULT_SCALE_RANGE.maxWidth;

/** Deterministic Display Matrix mapping every mode to chrome, grid, density, diagram, and hit-target budgets. */
export const DISPLAY_LAYOUT_MATRIX: Readonly<Record<DisplayLayoutMode, DisplayLayoutPreset>> = Object.freeze({
  [DISPLAY_LAYOUT_MODE['tv-10ft']]: Object.freeze({ mode: DISPLAY_LAYOUT_MODE['tv-10ft'], navChrome: 'collapsed-rail', gridColumns: 4, density: 'spacious', diagramMode: 'horizontal', minHitTargetPx: 48 }),
  [DISPLAY_LAYOUT_MODE['tv-compact']]: Object.freeze({ mode: DISPLAY_LAYOUT_MODE['tv-compact'], navChrome: 'collapsed-rail', gridColumns: 3, density: 'comfortable', diagramMode: 'horizontal', minHitTargetPx: 48 }),
  [DISPLAY_LAYOUT_MODE['mobile-compact']]: Object.freeze({ mode: DISPLAY_LAYOUT_MODE['mobile-compact'], navChrome: 'bottom-bar', gridColumns: 1, density: 'compact', diagramMode: 'stacked', minHitTargetPx: 44 }),
  [DISPLAY_LAYOUT_MODE['tablet-split']]: Object.freeze({ mode: DISPLAY_LAYOUT_MODE['tablet-split'], navChrome: 'top-bar-drawer', gridColumns: 2, density: 'comfortable', diagramMode: 'horizontal', minHitTargetPx: 40 }),
  [DISPLAY_LAYOUT_MODE['desktop-standard']]: Object.freeze({ mode: DISPLAY_LAYOUT_MODE['desktop-standard'], navChrome: 'top-bar', gridColumns: 3, density: 'comfortable', diagramMode: 'horizontal', minHitTargetPx: 40 }),
  [DISPLAY_LAYOUT_MODE['desktop-wide']]: Object.freeze({ mode: DISPLAY_LAYOUT_MODE['desktop-wide'], navChrome: 'top-bar', gridColumns: 4, density: 'spacious', diagramMode: 'horizontal', minHitTargetPx: 40 }),
});

/** Clamps any numeric input into the normalized continuous `[0, 1]` scale range. */
export function clampScale01(value: number): number {
  return Number.isFinite(value) ? Math.min(1, Math.max(0, value)) : 0;
}

/** Maps a continuous `0..1` dogfooding scale value to a concrete integer container width in pixels. */
export function scaleToContainerWidth(scale01: number, min = DEFAULT_SCALE_MIN_WIDTH, max = DEFAULT_SCALE_MAX_WIDTH): number {
  return chromeScaleToContainerWidth(scale01, { minWidth: min, maxWidth: max });
}

/** Projects a container width in pixels into the normalized continuous `[0, 1]` scale. */
export function containerWidthToScale(width: number, min = DEFAULT_SCALE_MIN_WIDTH, max = DEFAULT_SCALE_MAX_WIDTH): number {
  return chromeContainerWidthToScale(width, { minWidth: min, maxWidth: max });
}

/** Generates evenly spaced sample points across the continuous `[0, 1]` range for dogfooding sweeps. */
export function sampleContinuousScaleSteps(steps = 9): ReadonlyArray<number> {
  if (steps <= 1) return Object.freeze([0]);

  return Object.freeze(chromeSampleContinuousScaleSteps(steps).map((sample) => sample.scale));
}

/** Parses `?strictLayout=`, `?layout=`, and `?layoutScale=` URL query flags deterministically. */
export function parseLayoutQueryFlags(search: string): LayoutQueryFlags {
  if (!search) return { hasAutoReset: false };

  const layoutOverride = parseLayoutQueryOverride(search);
  if (layoutOverride === 'auto') {
    return { strictBinding: true, overrideMode: null, overrideScale: null, hasAutoReset: true };
  }

  const params = new URLSearchParams(search.startsWith('?') ? search.slice(1) : search);
  const rawStrict = params.get('strictLayout')?.trim().toLowerCase() ?? '';
  const parsedStrict = rawStrict === 'false' || rawStrict === '0' ? false : rawStrict === 'true' || rawStrict === '1' ? true : undefined;
  const overrideMode = isDisplayLayoutMode(layoutOverride) ? layoutOverride : null;
  const overrideScale = parseLayoutScaleQuery(search);

  if (overrideMode !== null || overrideScale !== null) {
    return { strictBinding: parsedStrict ?? false, overrideMode, overrideScale, hasAutoReset: false };
  }

  return parsedStrict !== undefined ? { strictBinding: parsedStrict, hasAutoReset: false } : { hasAutoReset: false };
}

function resolveAutomaticMode(deviceContext: DeviceContext, width: number): DisplayLayoutMode {
  const isLivingRoom =
    deviceContext.clientClass === CLIENT_CLASS.tv ||
    deviceContext.clientClass === CLIENT_CLASS.console ||
    deviceContext.inputMode === INPUT_MODE.dpad;
  if (isLivingRoom) {
    return width >= 1280 ? DISPLAY_LAYOUT_MODE['tv-10ft'] : DISPLAY_LAYOUT_MODE['tv-compact'];
  }
  if (width < 640) return DISPLAY_LAYOUT_MODE['mobile-compact'];
  if (width < 1024) return DISPLAY_LAYOUT_MODE['tablet-split'];
  if (width < 1440) return DISPLAY_LAYOUT_MODE['desktop-standard'];

  return DISPLAY_LAYOUT_MODE['desktop-wide'];
}

function pickActiveOverride(
  strictBinding: boolean,
  opts: ResolveDisplayLayoutOptions,
  query: LayoutQueryFlags,
): { mode: DisplayLayoutMode | null; scale: number | null; dims: ContainerDimensions | null; source: LayoutOverrideSource } {
  if (strictBinding) return { mode: null, scale: null, dims: null, source: LAYOUT_OVERRIDE_SOURCE.none };
  if (opts.overrideMode != null) return { mode: opts.overrideMode, scale: null, dims: null, source: LAYOUT_OVERRIDE_SOURCE.api };
  if (opts.overrideDimensions != null) return { mode: null, scale: null, dims: opts.overrideDimensions, source: LAYOUT_OVERRIDE_SOURCE.api };
  if (opts.overrideScale != null) return { mode: null, scale: clampScale01(opts.overrideScale), dims: null, source: LAYOUT_OVERRIDE_SOURCE.api };
  if (!query.hasAutoReset && query.overrideMode != null) return { mode: query.overrideMode, scale: null, dims: null, source: LAYOUT_OVERRIDE_SOURCE.query };
  if (!query.hasAutoReset && query.overrideScale != null) return { mode: null, scale: clampScale01(query.overrideScale), dims: null, source: LAYOUT_OVERRIDE_SOURCE.query };

  return { mode: null, scale: null, dims: null, source: LAYOUT_OVERRIDE_SOURCE.none };
}

/** Deterministically resolves layout mode, chrome, grid columns, density, and diagram mode from `(DeviceContext, ContainerDimensions)`. */
export function resolveDisplayLayout(
  deviceContext: DeviceContext,
  dimensions: ContainerDimensions,
  overrideOrOptions?: DisplayLayoutMode | ResolveDisplayLayoutOptions | null,
): ResolvedDisplayLayout {
  const rawWidth = Math.max(0, Math.round(dimensions.width));
  const rawHeight = Math.max(0, Math.round(dimensions.height));
  const opts: ResolveDisplayLayoutOptions = typeof overrideOrOptions === 'string' ? { strictBinding: false, overrideMode: overrideOrOptions } : (overrideOrOptions ?? {});
  const query = opts.querySearch ? parseLayoutQueryFlags(opts.querySearch) : { hasAutoReset: false };

  const hasApiOverride = opts.overrideMode != null || opts.overrideScale != null || opts.overrideDimensions != null;
  const hasQueryOverride = !query.hasAutoReset && (query.overrideMode != null || query.overrideScale != null);
  const strictBinding = opts.strictBinding ?? (hasApiOverride ? false : (query.strictBinding ?? !hasQueryOverride));

  const picked = pickActiveOverride(strictBinding, opts, query);
  const effectiveWidth = picked.dims !== null ? Math.max(0, Math.round(picked.dims.width)) : picked.scale !== null ? scaleToContainerWidth(picked.scale) : rawWidth;
  const effectiveHeight = picked.dims !== null ? Math.max(0, Math.round(picked.dims.height)) : rawHeight;
  const preset = DISPLAY_LAYOUT_MATRIX[picked.mode ?? resolveAutomaticMode(deviceContext, effectiveWidth)];

  return {
    ...preset,
    heroDensity: effectiveHeight > 0 && effectiveHeight < 520 ? 'compact' : 'standard',
    width: effectiveWidth,
    height: effectiveHeight,
    scale01: picked.scale !== null ? picked.scale : containerWidthToScale(effectiveWidth),
    strictBinding,
    isOverridden: picked.source !== LAYOUT_OVERRIDE_SOURCE.none,
    overrideSource: picked.source,
  };
}

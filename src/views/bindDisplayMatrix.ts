import { clampScale01, parseLayoutQueryFlags, resolveDisplayLayout } from './displayMatrix.ts';
import type { DeviceContext, DisplayLayoutMode, ResolvedDisplayLayout } from './displayMatrixTypes.ts';

/** Options configuring live container observation and override precedence for `bindContainerDisplayMatrix`. */
export interface DisplayMatrixOptions {
  readonly strictBinding?: boolean;
  readonly overrideMode?: DisplayLayoutMode | null;
  readonly overrideScale?: number | null;
  readonly search?: string;
  readonly syncDocumentRoot?: boolean;
}

/** Live controller returned by `bindContainerDisplayMatrix` for dogfooding toggles and clean teardown. */
export interface DisplayMatrixController {
  getLayout(): ResolvedDisplayLayout;
  setStrictBinding(enabled: boolean): ResolvedDisplayLayout;
  setOverrideMode(mode: DisplayLayoutMode | null): ResolvedDisplayLayout;
  setOverrideScale(scale01: number | null): ResolvedDisplayLayout;
  refresh(): ResolvedDisplayLayout;
  dispose(): void;
}

/** Detects coarse-pointer vs fine-pointer `DeviceContext` using CSS media queries with zero `userAgent` leakage. */
export function detectDeviceContext(): DeviceContext {
  if (typeof window === 'undefined') return { clientClass: 'desktop', inputMode: 'pointer' };

  const isCoarse = Boolean(window.matchMedia?.('(pointer: coarse)').matches);
  const width = window.innerWidth || 1280;

  return isCoarse
    ? { clientClass: width < 640 ? 'mobile' : 'tablet', inputMode: 'touch' }
    : { clientClass: 'desktop', inputMode: 'pointer' };
}

/** Stamps resolved Display Matrix data attributes and CSS custom properties onto a target element. */
export function applyDisplayLayoutAttributes(target: HTMLElement, layout: ResolvedDisplayLayout): void {
  target.setAttribute('data-layout-mode', layout.mode);
  target.setAttribute('data-nav-chrome', layout.navChrome);
  target.setAttribute('data-density', layout.density);
  target.setAttribute('data-hero-density', layout.heroDensity);
  target.setAttribute('data-diagram-mode', layout.diagramMode);

  target.setAttribute('data-layout-strict', String(layout.strictBinding));
  target.setAttribute('data-layout-override', String(layout.isOverridden));
  target.setAttribute('data-layout-override-source', layout.overrideSource);
  target.setAttribute('data-layout-scale', layout.scale01.toFixed(4));

  target.style.setProperty('--layout-grid-cols', String(layout.gridColumns));
  target.style.setProperty('--container-width', `${layout.width}px`);
  target.style.setProperty('--min-hit-target', `${layout.minHitTargetPx}px`);
  target.style.setProperty('--layout-scale', layout.scale01.toFixed(4));
}

function measureContainer(containerEl: HTMLElement): { width: number; height: number } {
  const rect = containerEl.getBoundingClientRect();
  const winW = typeof window !== 'undefined' ? window.innerWidth : 1280;
  const winH = typeof window !== 'undefined' ? window.innerHeight : 720;
  const docW = typeof document !== 'undefined' ? document.documentElement.clientWidth : 0;
  const isFullRoot = docW > 0 && rect.width > 0 && Math.abs(rect.width - docW) <= 2;

  return { width: isFullRoot ? winW : rect.width > 0 ? rect.width : winW, height: winH > 0 ? winH : rect.height };
}

/** Binds a live `ResizeObserver` (with `window.resize` fallback) to stamp Display Matrix layout state in real time. */
export function bindContainerDisplayMatrix(
  containerEl: HTMLElement,
  deviceContext: DeviceContext,
  options: DisplayMatrixOptions = {},
): DisplayMatrixController {
  const querySearch = options.search ?? (typeof location !== 'undefined' ? location.search : '');
  const initialQuery = parseLayoutQueryFlags(querySearch);

  let strictBinding =
    options.strictBinding ??
    (options.overrideMode != null || options.overrideScale != null ? false : (initialQuery.strictBinding ?? true));
  let apiOverrideMode: DisplayLayoutMode | null = options.overrideMode ?? null;
  let apiOverrideScale: number | null = options.overrideScale != null ? clampScale01(options.overrideScale) : null;
  let activeQuerySearch = querySearch;

  const syncDocumentRoot = options.syncDocumentRoot !== false;
  let currentLayout: ResolvedDisplayLayout;

  const computeAndStamp = (): ResolvedDisplayLayout => {
    currentLayout = resolveDisplayLayout(deviceContext, measureContainer(containerEl), {
      strictBinding,
      overrideMode: apiOverrideMode,
      overrideScale: apiOverrideScale,
      querySearch: activeQuerySearch,
    });

    applyDisplayLayoutAttributes(containerEl, currentLayout);
    if (syncDocumentRoot && typeof document !== 'undefined' && document.documentElement) {
      applyDisplayLayoutAttributes(document.documentElement, currentLayout);
    }

    return currentLayout;
  };

  currentLayout = computeAndStamp();
  const onResize = (): void => { computeAndStamp(); };

  let observer: ResizeObserver | null = null;
  if (typeof ResizeObserver !== 'undefined') {
    observer = new ResizeObserver(onResize);
    observer.observe(containerEl);
  }
  if (typeof window !== 'undefined') window.addEventListener('resize', onResize);

  return {
    getLayout: () => currentLayout,
    setStrictBinding: (enabled: boolean) => {
      strictBinding = enabled;
      return computeAndStamp();
    },
    setOverrideMode: (mode: DisplayLayoutMode | null) => {
      apiOverrideMode = mode;
      apiOverrideScale = null;
      if (mode === null) activeQuerySearch = '';
      strictBinding = mode === null;
      return computeAndStamp();
    },
    setOverrideScale: (scale01: number | null) => {
      apiOverrideMode = null;
      apiOverrideScale = scale01 === null ? null : clampScale01(scale01);
      if (scale01 === null) activeQuerySearch = '';
      strictBinding = scale01 === null;
      return computeAndStamp();
    },
    refresh: () => computeAndStamp(),
    dispose: () => {
      observer?.disconnect();
      observer = null;
      if (typeof window !== 'undefined') window.removeEventListener('resize', onResize);
    },
  };
}

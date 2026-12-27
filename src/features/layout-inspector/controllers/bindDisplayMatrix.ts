import { clampScale01, parseLayoutQueryFlags, resolveDisplayLayout } from '../state/displayMatrix.ts';
import type { DeviceContext } from '../../../shared/platform/index.ts';
import type {
  ContainerDimensions,
  DisplayLayoutMode,
  ResolvedDisplayLayout,
} from '../types.ts';
import { applyDisplayLayoutAttributes, measureContainer } from './displayMatrixDom.ts';

export { applyDisplayLayoutAttributes };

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
  getDeviceContext(): DeviceContext;
  setStrictBinding(enabled: boolean): ResolvedDisplayLayout;
  setOverrideMode(mode: DisplayLayoutMode | null): ResolvedDisplayLayout;
  setOverrideScale(scale01: number | null): ResolvedDisplayLayout;
  setSimulatedViewport(dimensions: ContainerDimensions | null, deviceContext?: DeviceContext | null): ResolvedDisplayLayout;
  subscribe(listener: (layout: ResolvedDisplayLayout) => void): () => void;
  refresh(): ResolvedDisplayLayout;
  dispose(): void;
}

/** Binds a live `ResizeObserver` (with `window.resize` fallback) to stamp Display Matrix layout state in real time. */
export function bindContainerDisplayMatrix(
  containerEl: HTMLElement,
  deviceContext: DeviceContext,
  options: DisplayMatrixOptions = {},
): DisplayMatrixController {
  const querySearch = options.search ?? (typeof location !== 'undefined' ? location.search : '');
  const initialQuery = parseLayoutQueryFlags(querySearch);

  let strictBinding = options.strictBinding ?? (options.overrideMode != null || options.overrideScale != null ? false : (initialQuery.strictBinding ?? true));
  let apiOverrideMode: DisplayLayoutMode | null = options.overrideMode ?? null;
  let apiOverrideScale: number | null = options.overrideScale != null ? clampScale01(options.overrideScale) : null;
  let simulatedDimensions: ContainerDimensions | null = null;
  let simulatedDeviceContext: DeviceContext | null = null;

  let activeQuerySearch = querySearch;
  const syncDocumentRoot = options.syncDocumentRoot !== false;
  const listeners = new Set<(layout: ResolvedDisplayLayout) => void>();
  let currentLayout: ResolvedDisplayLayout;

  const resetOverrides = (): void => {
    apiOverrideMode = null;
    apiOverrideScale = null;
    simulatedDimensions = null;
    simulatedDeviceContext = null;
    activeQuerySearch = '';
  };

  const computeAndStamp = (): ResolvedDisplayLayout => {
    const activeContext = strictBinding ? deviceContext : (simulatedDeviceContext ?? deviceContext);
    currentLayout = resolveDisplayLayout(activeContext, measureContainer(containerEl), {
      strictBinding,
      overrideMode: apiOverrideMode,
      overrideScale: apiOverrideScale,
      overrideDimensions: simulatedDimensions,
      querySearch: activeQuerySearch,
    });

    applyDisplayLayoutAttributes(containerEl, currentLayout);
    if (syncDocumentRoot && typeof document !== 'undefined' && document.documentElement) {
      applyDisplayLayoutAttributes(document.documentElement, currentLayout);
    }

    listeners.forEach((fn) => fn(currentLayout));
    return currentLayout;
  };

  currentLayout = computeAndStamp();
  const onResize = (): void => { computeAndStamp(); };

  const observer = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(onResize) : null;
  observer?.observe(containerEl);
  if (typeof window !== 'undefined') window.addEventListener('resize', onResize);

  return {
    getLayout: () => currentLayout,
    getDeviceContext: () => (strictBinding ? deviceContext : (simulatedDeviceContext ?? deviceContext)),
    setStrictBinding: (enabled: boolean) => {
      strictBinding = enabled;
      if (enabled) resetOverrides();
      return computeAndStamp();
    },
    setOverrideMode: (mode: DisplayLayoutMode | null) => {
      apiOverrideMode = mode;
      apiOverrideScale = null;
      simulatedDimensions = null;
      if (mode === null) { simulatedDeviceContext = null; activeQuerySearch = ''; }
      strictBinding = mode === null;
      return computeAndStamp();
    },
    setOverrideScale: (scale01: number | null) => {
      apiOverrideMode = null;
      simulatedDimensions = null;
      simulatedDeviceContext = null;

      apiOverrideScale = scale01 === null ? null : clampScale01(scale01);
      if (scale01 === null) activeQuerySearch = '';
      strictBinding = scale01 === null;
      return computeAndStamp();
    },
    setSimulatedViewport: (dimensions: ContainerDimensions | null, nextContext?: DeviceContext | null) => {
      apiOverrideMode = null;
      apiOverrideScale = null;
      simulatedDimensions = dimensions;
      simulatedDeviceContext = nextContext === undefined ? simulatedDeviceContext : nextContext;

      if (dimensions === null && simulatedDeviceContext === null) activeQuerySearch = '';
      strictBinding = dimensions === null && simulatedDeviceContext === null;
      return computeAndStamp();
    },
    subscribe: (listener) => {
      listeners.add(listener);
      return () => { listeners.delete(listener); };
    },
    refresh: () => computeAndStamp(),
    dispose: () => {
      observer?.disconnect();
      listeners.clear();
      if (typeof window !== 'undefined') window.removeEventListener('resize', onResize);
    },
  };
}

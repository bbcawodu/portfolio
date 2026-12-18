import type { ContainerDimensions, DeviceContext, ResolvedDisplayLayout } from './displayMatrixTypes.ts';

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

/** Measures the effective width and height of a container element with full-root viewport fallback. */
export function measureContainer(containerEl: HTMLElement): ContainerDimensions {
  const rect = containerEl.getBoundingClientRect();
  const winW = typeof window !== 'undefined' ? window.innerWidth : 1280;
  const winH = typeof window !== 'undefined' ? window.innerHeight : 720;
  const docW = typeof document !== 'undefined' ? document.documentElement.clientWidth : 0;
  const isFullRoot = docW > 0 && rect.width > 0 && Math.abs(rect.width - docW) <= 2;

  return { width: isFullRoot ? winW : rect.width > 0 ? rect.width : winW, height: winH > 0 ? winH : rect.height };
}

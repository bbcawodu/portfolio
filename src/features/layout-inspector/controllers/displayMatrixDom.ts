import { SBC_UI_CONSTANTS } from '@openwebclient/ui-tokens/styles';
import type { ContainerDimensions, ResolvedDisplayLayout } from '../types.ts';

const { DATA_ATTRS } = SBC_UI_CONSTANTS;

/** Stamps resolved Display Matrix data attributes and CSS custom properties onto a target element. */
export function applyDisplayLayoutAttributes(target: HTMLElement, layout: ResolvedDisplayLayout): void {
  target.setAttribute(DATA_ATTRS.LAYOUT_MODE, layout.mode);
  target.setAttribute(DATA_ATTRS.NAV_CHROME, layout.navChrome);
  target.setAttribute(DATA_ATTRS.DENSITY, layout.density);
  target.setAttribute(DATA_ATTRS.HERO_DENSITY, layout.heroDensity);
  target.setAttribute('data-diagram-mode', layout.diagramMode);

  target.setAttribute(DATA_ATTRS.LAYOUT_STRICT, String(layout.strictBinding));
  target.setAttribute(DATA_ATTRS.LAYOUT_OVERRIDE, String(layout.isOverridden));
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

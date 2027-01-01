import {
  selectEcosystemStats,
  selectLatestManifestVersion,
  selectPackageVersion,
  selectPublishedPackages,
  selectReleaseProvenanceLabel,
  selectRfcRuleCount,
  selectTotalPublishedPackages,
} from '../selectors/index.ts';
import type { EcosystemState } from '../types.ts';
import { renderPackageCardHtml } from '../components/renderPackageCard.ts';

/** Custom event dispatched on `#portfolio-persona-lens` when `EcosystemState` syncs to the DOM. */
export const PORTFOLIO_ECOSYSTEM_SYNC_EVENT = 'portfolio:ecosystem-sync';

function syncStatNodes(rootEl: HTMLElement, key: string, value: string): void {
  rootEl.querySelectorAll(`[data-live-stat="${key}"]`).forEach((el) => {
    el.textContent = value;
  });
}

function syncDynamicPackageGrids(rootEl: HTMLElement, state: EcosystemState): void {
  for (const scope of ['build-once', 'openclient'] as const) {
    const grid = rootEl.querySelector<HTMLElement>(`[data-live-pkg-grid="${scope}"]`);
    if (!grid) continue;

    const existingNames = new Set(
      Array.from(grid.querySelectorAll<HTMLElement>('[data-live-pkg-card]')).map(
        (el) => el.dataset['livePkgCard'] ?? '',
      ),
    );

    for (const pkg of selectPublishedPackages(state, scope)) {
      if (existingNames.has(pkg.name)) continue;

      existingNames.add(pkg.name);
      grid.insertAdjacentHTML('beforeend', renderPackageCardHtml(pkg, false));
    }

    grid.querySelectorAll('.reveal:not(.in)').forEach((el) => el.classList.add('in'));
  }
}

/** Applies single-source `EcosystemState` values to mounted DOM telemetry, package grids, and release provenance. */
export function applyEcosystemStateToDom(rootEl: HTMLElement, state: EcosystemState): void {
  const ecoStats = selectEcosystemStats(state);
  const bosPkgs = selectPublishedPackages(state, 'build-once');
  const owcPkgs = selectPublishedPackages(state, 'openclient');

  syncStatNodes(rootEl, 'rfc-count', String(ecoStats.activeRfcCount));
  syncStatNodes(rootEl, 'rfc-rules', String(selectRfcRuleCount(state)));
  syncStatNodes(rootEl, 'rfc-version', selectLatestManifestVersion(state));
  syncStatNodes(rootEl, 'npm-total', String(selectTotalPublishedPackages(state)));

  syncStatNodes(rootEl, 'bos-pkg-count', String(bosPkgs.length));
  syncStatNodes(rootEl, 'owc-pkg-count', String(owcPkgs.length));
  syncStatNodes(rootEl, 'owc-wc-count', String(ecoStats.openclientCustomElementCount));

  const personaEl = rootEl.querySelector('#portfolio-persona-lens');
  if (personaEl && typeof CustomEvent === 'function' && typeof personaEl.dispatchEvent === 'function') {
    personaEl.dispatchEvent(new CustomEvent(PORTFOLIO_ECOSYSTEM_SYNC_EVENT, { detail: state }));
  }

  syncDynamicPackageGrids(rootEl, state);

  rootEl.querySelectorAll<HTMLElement>('[data-live-pkg-ver]').forEach((el) => {
    const pkgName = el.dataset['livePkgVer'];
    if (!pkgName) return;

    el.textContent = selectPackageVersion(state, pkgName);
  });

  const shaEl = rootEl.querySelector('#rt-sha');
  if (shaEl) {
    shaEl.textContent = selectReleaseProvenanceLabel(state);
  }
}

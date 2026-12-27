import {
  selectLatestManifestVersion,
  selectPackageVersion,
  selectReleaseProvenanceLabel,
  selectRfcRuleCount,
  selectTotalPublishedPackages,
} from '../selectors/index.ts';
import type { EcosystemState } from '../services/ecosystemStore.ts';

/** Applies single-source `EcosystemState` values to mounted DOM telemetry, release provenance, and package versions. */
export function applyEcosystemStateToDom(rootEl: HTMLElement, state: EcosystemState): void {
  const ruleCount = String(selectRfcRuleCount(state));
  const manifestVersion = selectLatestManifestVersion(state);
  const totalPackages = String(selectTotalPublishedPackages(state));

  rootEl.querySelectorAll('[data-live-stat="rfc-rules"]').forEach((el) => {
    el.textContent = ruleCount;
  });

  rootEl.querySelectorAll('[data-live-stat="rfc-version"]').forEach((el) => {
    el.textContent = manifestVersion;
  });

  rootEl.querySelectorAll('[data-live-stat="npm-total"]').forEach((el) => {
    el.textContent = totalPackages;
  });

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

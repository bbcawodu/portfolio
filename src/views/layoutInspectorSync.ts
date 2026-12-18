import type { DisplayMatrixController } from './bindDisplayMatrix.ts';
import { sampleContinuousScaleSteps } from './displayMatrix.ts';
import type { ResolvedDisplayLayout } from './displayMatrixTypes.ts';
import { auditLiveBoxContainment } from './liveBoxAudit.ts';

function setElText(rootEl: HTMLElement, selector: string, value: string): void {
  const el = rootEl.querySelector<HTMLElement>(selector);
  if (el) el.textContent = value;
}

/** Updates the live Box Leaks readout inside the Layout Inspector without mutating slider state. */
export function syncInspectorLeaksReadout(rootEl: HTMLElement): number {
  const leaksEl = rootEl.querySelector<HTMLElement>('#inspector-readout-leaks');
  const audit = auditLiveBoxContainment();
  if (leaksEl) {
    leaksEl.textContent = String(audit.totalLeaks);
    leaksEl.className = audit.totalLeaks === 0 ? 'inspector-leaks-ok' : 'inspector-leaks-warn';
  }

  return audit.totalLeaks;
}

/** Synchronizes all 4 Layout Inspector controls and live Box Leaks readout with the active Display Matrix state. */
export function syncInspectorUi(
  rootEl: HTMLElement,
  layout: ResolvedDisplayLayout,
  activePresetId: string | null,
  skipLiveAudit = false,
): void {
  const strictBtn = rootEl.querySelector<HTMLButtonElement>('#inspector-strict-toggle');
  if (strictBtn) {
    strictBtn.setAttribute('aria-checked', String(layout.strictBinding));
    strictBtn.classList.toggle('active', layout.strictBinding);
    strictBtn.textContent = layout.strictBinding ? 'Auto: ON' : 'Auto: OFF';
  }

  const widthInput = rootEl.querySelector<HTMLInputElement>('#inspector-width');
  const heightInput = rootEl.querySelector<HTMLInputElement>('#inspector-height');
  if (widthInput && document.activeElement !== widthInput) widthInput.value = String(layout.width);
  if (heightInput && document.activeElement !== heightInput) heightInput.value = String(layout.height);

  const range = rootEl.querySelector<HTMLInputElement>('#inspector-scale-range');
  if (range && document.activeElement !== range) range.value = layout.scale01.toFixed(2);
  setElText(rootEl, '#inspector-scale-value', `${layout.scale01.toFixed(2)} · ${layout.width}px`);

  setElText(rootEl, '#inspector-readout-mode', layout.mode);
  setElText(rootEl, '#inspector-readout-chrome', layout.navChrome);
  setElText(rootEl, '#inspector-readout-cols', String(layout.gridColumns));
  setElText(rootEl, '#inspector-readout-hero', layout.heroDensity);
  setElText(rootEl, '#inspector-readout-strict', String(layout.strictBinding));

  if (!skipLiveAudit) syncInspectorLeaksReadout(rootEl);

  rootEl.querySelectorAll<HTMLButtonElement>('button[data-layout-preset]').forEach((btn) => {
    btn.classList.toggle('active', !layout.strictBinding && btn.dataset['layoutPreset'] === activePresetId);
  });
}

/** Runs a 9-point continuous 0 -> 1 (320px..1920px) box-containment audit live in the browser and restores prior state. */
export function runContinuousContainmentSweep(
  controller: DisplayMatrixController,
  statusEl: HTMLElement | null,
): number {
  const prevLayout = controller.getLayout();
  const prevContext = controller.getDeviceContext();
  const steps = sampleContinuousScaleSteps(9);
  let totalLeaks = 0;

  for (const step of steps) {
    controller.setOverrideScale(step);
    totalLeaks += auditLiveBoxContainment().totalLeaks;
  }

  if (prevLayout.strictBinding) {
    controller.setStrictBinding(true);
  } else {
    controller.setSimulatedViewport({ width: prevLayout.width, height: prevLayout.height }, prevContext);
  }

  if (statusEl) {
    const verdict = totalLeaks === 0 ? 'PASS' : 'CHECK LEAKS';
    statusEl.textContent = `${steps.length}/${steps.length} scale points (320px–1920px) · Box Leaks: ${totalLeaks} · ${verdict}`;
    statusEl.className = `inspector-sweep-status ${totalLeaks === 0 ? 'ok' : 'warn'}`;
  }

  return totalLeaks;
}

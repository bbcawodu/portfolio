import { ARIA_ATTR } from '../../../shared/config/index.ts';
import type { DisplayMatrixController } from './bindDisplayMatrix.ts';
import { INSPECTOR_SELECTOR } from './layoutInspectorConstants.ts';
import { sampleContinuousScaleSteps } from '../state/displayMatrix.ts';
import type { ResolvedDisplayLayout } from '../types.ts';
import { auditLiveBoxContainment } from '../state/liveBoxAudit.ts';

function setElText(rootEl: HTMLElement, selector: string, value: string): void {
  const el = rootEl.querySelector<HTMLElement>(selector);
  if (el) el.textContent = value;
}

/** Updates the live Box Leaks readout inside the Layout Inspector without mutating slider state. */
export function syncInspectorLeaksReadout(rootEl: HTMLElement): number {
  const leaksEl = rootEl.querySelector<HTMLElement>(INSPECTOR_SELECTOR.readoutLeaks);
  const audit = auditLiveBoxContainment();
  if (leaksEl) {
    leaksEl.textContent = String(audit.totalLeaks);
    leaksEl.className = audit.totalLeaks === 0 ? 'inspector-leaks-ok' : 'inspector-leaks-warn';
  }

  return audit.totalLeaks;
}

function setControlInert(
  el: HTMLButtonElement | HTMLInputElement | null,
  inert: boolean,
): void {
  if (!el) return;
  el.disabled = inert;
  el.setAttribute(ARIA_ATTR.disabled, String(inert));
}

/** Synchronizes all 4 Layout Inspector controls and live Box Leaks readout with the active Display Matrix state. */
export function syncInspectorUi(
  rootEl: HTMLElement,
  layout: ResolvedDisplayLayout,
  activePresetId: string | null,
  skipLiveAudit = false,
): void {
  const locked = layout.strictBinding;
  const strictBtn = rootEl.querySelector<HTMLButtonElement>(INSPECTOR_SELECTOR.strictToggle);
  if (strictBtn) {
    strictBtn.setAttribute(ARIA_ATTR.checked, String(locked));
    strictBtn.classList.toggle('active', locked);
    strictBtn.textContent = locked ? 'Auto: ON' : 'Auto: OFF';
  }

  const reasonEl = rootEl.querySelector<HTMLElement>(INSPECTOR_SELECTOR.strictReason);
  if (reasonEl) reasonEl.hidden = !locked;

  const widthInput = rootEl.querySelector<HTMLInputElement>(INSPECTOR_SELECTOR.widthInput);
  const heightInput = rootEl.querySelector<HTMLInputElement>(INSPECTOR_SELECTOR.heightInput);
  const rotateBtn = rootEl.querySelector<HTMLButtonElement>(INSPECTOR_SELECTOR.rotateButton);
  if (widthInput && document.activeElement !== widthInput) widthInput.value = String(layout.width);
  if (heightInput && document.activeElement !== heightInput) heightInput.value = String(layout.height);

  setControlInert(widthInput, locked);
  setControlInert(heightInput, locked);
  setControlInert(rotateBtn, locked);

  const range = rootEl.querySelector<HTMLInputElement>(INSPECTOR_SELECTOR.scaleRange);
  if (range && document.activeElement !== range) range.value = layout.scale01.toFixed(2);
  setControlInert(range, locked);
  setElText(rootEl, INSPECTOR_SELECTOR.scaleValue, `${layout.scale01.toFixed(2)} · ${layout.width}px`);

  setElText(rootEl, INSPECTOR_SELECTOR.readoutMode, layout.mode);
  setElText(rootEl, INSPECTOR_SELECTOR.readoutChrome, layout.navChrome);
  setElText(rootEl, INSPECTOR_SELECTOR.readoutCols, String(layout.gridColumns));
  setElText(rootEl, INSPECTOR_SELECTOR.readoutHero, layout.heroDensity);
  setElText(rootEl, INSPECTOR_SELECTOR.readoutStrict, String(locked));

  if (!skipLiveAudit) syncInspectorLeaksReadout(rootEl);

  rootEl.querySelectorAll<HTMLButtonElement>(INSPECTOR_SELECTOR.layoutPresetButton).forEach((btn) => {
    setControlInert(btn, locked);
    btn.classList.toggle('active', !locked && btn.dataset['layoutPreset'] === activePresetId);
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

import { LAYOUT_DEVICE_PRESETS } from '../data/index.ts';
import { ARIA_ATTR, DEFAULT_VIEWPORT_WIDTH, KEYBOARD_KEY } from '../../../shared/config/index.ts';
import { isEditableEventTarget, resolveEventOrigin } from '../../../shared/utils/index.ts';
import type { DisplayMatrixController } from './bindDisplayMatrix.ts';
import { runContinuousContainmentSweep, syncInspectorLeaksReadout, syncInspectorUi } from './layoutInspectorSync.ts';

/** Wires Shift+D, Inspect Layout trigger, Escape dismissal, and all 4 Display Matrix dogfooding controls. */
export function bindLayoutInspector(rootEl: HTMLElement, controller?: DisplayMatrixController): () => void {
  const drawer = rootEl.querySelector<HTMLElement>('#layout-inspector-drawer');
  const toggleBtn = rootEl.querySelector<HTMLButtonElement>('#layout-inspector-toggle');
  const closeBtn = rootEl.querySelector<HTMLButtonElement>('#inspector-close-btn');
  if (!drawer || !controller) return () => {};

  let isOpen = false;
  let isScrubbingScale = false;
  let auditTimer: ReturnType<typeof setTimeout> | null = null;
  let activePresetId: string | null = null;
  let lastTrigger: HTMLElement | null = null;

  const setOpen = (open: boolean, restoreFocus: boolean): void => {
    if (open === isOpen) return;

    isOpen = open;
    drawer.hidden = !open;
    toggleBtn?.setAttribute(ARIA_ATTR.expanded, String(open));
    toggleBtn?.classList.toggle('active', open);

    if (open) {
      lastTrigger = (document.activeElement instanceof HTMLElement ? document.activeElement : null) ?? toggleBtn;
      syncInspectorUi(rootEl, controller.getLayout(), activePresetId);
      closeBtn?.focus();
      return;
    }

    if (restoreFocus) (lastTrigger ?? toggleBtn)?.focus();
  };

  const onToggle = (): void => setOpen(!isOpen, isOpen);
  const onClose = (): void => setOpen(false, true);

  const onKeyDown = (event: KeyboardEvent): void => {
    if (isOpen && event.key === KEYBOARD_KEY.escape) { event.preventDefault(); setOpen(false, true); return; }
    if (!event.shiftKey || event.ctrlKey || event.metaKey || event.altKey) return;
    if (event.key.toLowerCase() !== 'd') return;
    if (isEditableEventTarget(resolveEventOrigin(event))) return;

    event.preventDefault();
    setOpen(!isOpen, isOpen);
  };

  const strictBtn = rootEl.querySelector<HTMLButtonElement>('#inspector-strict-toggle');
  const widthInput = rootEl.querySelector<HTMLInputElement>('#inspector-width');
  const heightInput = rootEl.querySelector<HTMLInputElement>('#inspector-height');
  const rotateBtn = rootEl.querySelector<HTMLButtonElement>('#inspector-rotate-btn');

  const scaleRange = rootEl.querySelector<HTMLInputElement>('#inspector-scale-range');
  const sweepBtn = rootEl.querySelector<HTMLButtonElement>('#inspector-sweep-btn');
  const statusEl = rootEl.querySelector<HTMLElement>('#inspector-sweep-status');

  const onStrictClick = (): void => {
    const next = !controller.getLayout().strictBinding;
    if (next) activePresetId = null;
    controller.setStrictBinding(next);
  };

  const applyDims = (): void => {
    if (controller.getLayout().strictBinding) return;

    const w = Math.max(320, Math.min(2560, Number(widthInput?.value) || DEFAULT_VIEWPORT_WIDTH));
    const h = Math.max(320, Math.min(2160, Number(heightInput?.value) || 720));
    activePresetId = null;
    controller.setSimulatedViewport({ width: w, height: h }, controller.getDeviceContext());
  };

  const onRotate = (): void => {
    if (controller.getLayout().strictBinding) return;

    const cur = controller.getLayout();
    activePresetId = null;
    controller.setSimulatedViewport({ width: cur.height, height: cur.width }, controller.getDeviceContext());
  };

  const applyScaleScrub = (immediateAudit: boolean): void => {
    if (controller.getLayout().strictBinding) return;

    const parsed = Number(scaleRange?.value);
    activePresetId = null;
    isScrubbingScale = !immediateAudit;
    controller.setOverrideScale(Number.isFinite(parsed) ? parsed : 0.5);
    isScrubbingScale = false;

    if (auditTimer !== null) { clearTimeout(auditTimer); auditTimer = null; }
    if (immediateAudit) {
      if (isOpen) syncInspectorLeaksReadout(rootEl);
      return;
    }

    auditTimer = setTimeout(() => { auditTimer = null; if (isOpen) syncInspectorLeaksReadout(rootEl); }, 90);
  };

  const onSweep = (): void => { runContinuousContainmentSweep(controller, statusEl); };

  const cleanups: Array<() => void> = [];
  const bindEl = <T extends EventTarget>(el: T | null | undefined, type: string, fn: EventListener): void => {
    if (!el) return;
    el.addEventListener(type, fn);
    cleanups.push(() => el.removeEventListener(type, fn));
  };

  rootEl.querySelectorAll<HTMLButtonElement>('button[data-layout-preset]').forEach((btn) => {
    bindEl(btn, 'click', () => {
      if (controller.getLayout().strictBinding) return;

      const preset = LAYOUT_DEVICE_PRESETS.find((p) => p.id === btn.dataset['layoutPreset']);
      if (!preset) return;

      activePresetId = preset.id;
      controller.setSimulatedViewport({ width: preset.width, height: preset.height }, preset.deviceContext);
    });
  });

  bindEl(toggleBtn, 'click', onToggle);
  bindEl(closeBtn, 'click', onClose);
  bindEl(strictBtn, 'click', onStrictClick);
  bindEl(widthInput, 'change', applyDims);

  bindEl(heightInput, 'change', applyDims);
  bindEl(rotateBtn, 'click', onRotate);
  bindEl(scaleRange, 'input', () => applyScaleScrub(false));
  bindEl(scaleRange, 'change', () => applyScaleScrub(true));
  bindEl(sweepBtn, 'click', onSweep);
  bindEl(window, 'keydown', (event: Event) => {
    if (event instanceof KeyboardEvent) onKeyDown(event);
  });

  const unsubscribe = controller.subscribe((layout) => {
    if (isOpen) syncInspectorUi(rootEl, layout, activePresetId, isScrubbingScale);
  });

  return () => {
    if (auditTimer !== null) { clearTimeout(auditTimer); auditTimer = null; }
    unsubscribe();
    cleanups.forEach((fn) => fn());
  };
}

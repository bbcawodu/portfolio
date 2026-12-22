import type { PortfolioPageId } from '../router.ts';
import { GUIDED_TOUR_STEPS, type GuidedTourStepId } from './renderGuidedTour.ts';

const STORAGE_DONE_KEY = 'portfolio.guidedTour.done.v1';
const STORAGE_HIDDEN_KEY = 'portfolio.guidedTour.hidden.v1';

const memoryCompleted = new Set<GuidedTourStepId>();
let memoryDismissed = false;

function readStorage(key: string): string | null {
  try {
    return typeof sessionStorage !== 'undefined' ? sessionStorage.getItem(key) : null;
  } catch {
    return null;
  }
}

function writeStorage(key: string, value: string): boolean {
  try {
    if (typeof sessionStorage === 'undefined') return false;
    sessionStorage.setItem(key, value);
    return true;
  } catch {
    return false;
  }
}

function loadCompletedSteps(): Set<GuidedTourStepId> {
  const validIds = new Set<string>(GUIDED_TOUR_STEPS.map((s) => s.id));
  const raw = readStorage(STORAGE_DONE_KEY);
  if (raw) {
    raw
      .split(',')
      .filter((id): id is GuidedTourStepId => validIds.has(id))
      .forEach((id) => memoryCompleted.add(id));
  }

  return new Set(memoryCompleted);
}

function syncTourBarDom(bar: HTMLElement, completed: ReadonlySet<GuidedTourStepId>): void {
  const progress = bar.querySelector<HTMLElement>('#guided-tour-progress');
  const total = GUIDED_TOUR_STEPS.length;
  const doneCount = completed.size;

  if (progress) {
    progress.textContent = doneCount >= total ? `${doneCount}/${total} Complete` : `${doneCount}/${total} done`;
    progress.classList.toggle('complete', doneCount >= total);
  }

  bar.querySelectorAll<HTMLButtonElement>('button[data-tour-step]').forEach((btn) => {
    const id = btn.dataset['tourStep'] as GuidedTourStepId | undefined;
    const isDone = Boolean(id && completed.has(id));
    btn.dataset['tourDone'] = String(isDone);
    btn.classList.toggle('done', isDone);
    btn.setAttribute('aria-pressed', String(isDone));

    const checkEl = btn.querySelector<HTMLElement>('.tour-check');
    if (checkEl) checkEl.textContent = isDone ? '[✓]' : '[ ]';
  });
}

/** Wires auto-check quest progress and 1-click dismissal for the Guided Walkthrough bar. */
export function bindGuidedTour(
  rootEl: HTMLElement,
  onNavigate?: (pageId: PortfolioPageId) => void,
): () => void {
  const bar = rootEl.querySelector<HTMLElement>('#guided-tour-bar');
  if (!bar) return () => {};

  if (memoryDismissed || readStorage(STORAGE_HIDDEN_KEY) === '1') {
    bar.hidden = true;
    return () => {};
  }

  const completed = loadCompletedSteps();
  syncTourBarDom(bar, completed);
  const cleanups: Array<() => void> = [];

  const markDone = (stepId: GuidedTourStepId): void => {
    if (completed.has(stepId)) return;

    completed.add(stepId);
    memoryCompleted.clear();
    completed.forEach((id) => memoryCompleted.add(id));
    writeStorage(STORAGE_DONE_KEY, Array.from(completed).join(','));
    syncTourBarDom(bar, completed);
  };

  const bindEl = <T extends EventTarget>(el: T | null | undefined, type: string, fn: EventListener): void => {
    if (!el) return;
    el.addEventListener(type, fn);
    cleanups.push(() => el.removeEventListener(type, fn));
  };

  const openInspectorIfHidden = (): void => {
    const drawer = rootEl.querySelector<HTMLElement>('#layout-inspector-drawer');
    const toggle = rootEl.querySelector<HTMLButtonElement>('#layout-inspector-toggle');
    if (drawer?.hidden && toggle) toggle.click();
  };

  bindEl(bar.querySelector('#guided-tour-dismiss'), 'click', () => {
    memoryDismissed = true;
    writeStorage(STORAGE_HIDDEN_KEY, '1');
    bar.hidden = true;
  });

  bar.querySelectorAll<HTMLButtonElement>('button[data-tour-step]').forEach((btn) => {
    bindEl(btn, 'click', () => {
      const stepId = btn.dataset['tourStep'] as GuidedTourStepId | undefined;
      if (stepId === 'role' || stepId === 'jwks') {
        if (stepId === 'role') {
          const heroLens = rootEl.querySelector<HTMLButtonElement>('button[data-hero-lens]');
          if (heroLens) {
            heroLens.focus();
            return;
          }

          const disclosure = rootEl.querySelector<HTMLDetailsElement>('#role-perspectives');
          if (disclosure) disclosure.open = true;
          rootEl.querySelector<HTMLButtonElement>('button[data-perspective-tab]')?.focus();
          return;
        }

        const target = rootEl.querySelector<HTMLButtonElement>('#btn-verify-aws-jwks');
        if (target) target.focus();
        else onNavigate?.('systems');
        return;
      }

      if (stepId === 'inspector' || stepId === 'sweep') {
        openInspectorIfHidden();
        if (stepId === 'sweep') rootEl.querySelector<HTMLButtonElement>('#inspector-sweep-btn')?.focus();
      }
    });
  });

  rootEl.querySelectorAll<HTMLButtonElement>('button[data-perspective-tab], button[data-hero-lens]').forEach((tab) => {
    bindEl(tab, 'click', () => markDone('role'));
    bindEl(tab, 'keydown', (ev: Event) => {
      const key = (ev as KeyboardEvent).key;
      if (key === 'ArrowRight' || key === 'ArrowLeft' || key === 'Home' || key === 'End') markDone('role');
    });
  });

  bindEl(rootEl.querySelector('#btn-verify-aws-jwks'), 'click', () => markDone('jwks'));
  bindEl(rootEl.querySelector('#layout-inspector-toggle'), 'click', () => markDone('inspector'));
  bindEl(rootEl.querySelector('#inspector-sweep-btn'), 'click', () => {
    markDone('inspector');
    markDone('sweep');
  });

  bindEl(window, 'keydown', (ev: Event) => {
    const ke = ev as KeyboardEvent;
    if (ke.shiftKey && !ke.ctrlKey && !ke.metaKey && !ke.altKey && ke.key.toLowerCase() === 'd') {
      markDone('inspector');
    }
  });

  return () => cleanups.forEach((fn) => fn());
}

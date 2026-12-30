import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { bindShellChrome } from '#dist/app/controllers/bindShellChrome.js';
import { attachShellChromeEvents } from '#dist/app/controllers/shellChromeEvents.js';
import { hydrateShellElements } from '#dist/app/controllers/shellChromeHydrate.js';
import { bindContainerDisplayMatrix } from '#dist/features/layout-inspector/index.js';
import { detectDeviceContext } from '#dist/shared/platform/index.js';
import { FakeElement, installFakeBrowserGlobals } from '#src/__tests__/domTestHarness.js';

function createTourStub() {
  const completed = new Set<string>();
  const stub = new FakeElement('sbc-guided-tour', 'portfolio-guided-tour') as FakeElement & {
    storage: Storage | null;
    storageKey: string;
    eyebrow: string;
    heading: string;
    steps: ReadonlyArray<{ id: string }>;
    onStepAction?: (id: string) => void;
    completeStep: (id: string) => boolean;
    getState: () => { allDone: boolean; completedCount: number; totalCount: number };
  };
  stub.storage = null;
  stub.storageKey = '';
  stub.eyebrow = '';
  stub.heading = '';
  stub.steps = [];
  stub.completeStep = (id: string) => {
    if (completed.has(id)) return false;
    completed.add(id);
    return true;
  };
  stub.getState = () => ({
    allDone: stub.steps.length > 0 && completed.size === stub.steps.length,
    completedCount: completed.size,
    totalCount: stub.steps.length,
  });
  return { stub, completed };
}

describe('shellChrome guided tour wiring', () => {
  it('wires sessionStorage, sweep action without /systems routing, jwks focus+click, and all-done toast', () => {
    const { rootEl, restore } = installFakeBrowserGlobals();
    try {
      const store = new Map<string, string>();
      const sessionStorageMock = {
        getItem: (k: string) => store.get(k) ?? null,
        setItem: (k: string, v: string) => { store.set(k, v); },
        removeItem: (k: string) => { store.delete(k); },
      };
      Object.defineProperty(globalThis.window, 'sessionStorage', { value: sessionStorageMock, configurable: true });

      const { stub: tourEl, completed } = createTourStub();
      const navEl = rootEl.appendChild(new FakeElement('sbc-side-nav', 'portfolio-nav'));
      const personaEl = rootEl.appendChild(new FakeElement('sbc-persona-lens', 'portfolio-persona-lens'));
      const inspectorEl = rootEl.appendChild(new FakeElement('sbc-layout-inspector', 'portfolio-layout-inspector')) as FakeElement & {
        runSweep?: () => void;
      };
      const devToolsEl = rootEl.appendChild(new FakeElement('sbc-devtools-overlay', 'portfolio-devtools'));
      devToolsEl.open = true;

      let sweepCalls = 0;
      inspectorEl.runSweep = () => {
        sweepCalls += 1;
        inspectorEl.dispatchEvent(new CustomEvent('sbc-layout-inspector-sweep', {
          detail: { report: { totalSteps: 11, totalLeaks: 0, passed: true, steps: [] } },
        }));
      };

      const navigated: string[] = [];
      const toasts: string[] = [];
      let utilitySynced = 0;
      const completeTourStep = (stepId: string): void => {
        if (!tourEl.completeStep(stepId)) return;
        if (tourEl.getState().allDone) toasts.push('All 4 live proofs verified!');
      };

      const jwksBtn = rootEl.appendChild(new FakeElement('button', 'btn-verify-aws-jwks'));
      let jwksClicks = 0;
      jwksBtn.addEventListener('click', () => { jwksClicks += 1; });

      Reflect.apply(hydrateShellElements, undefined, [
        navEl, personaEl, tourEl, inspectorEl, devToolsEl,
        (pageId: string) => { navigated.push(pageId); },
        () => { utilitySynced += 1; },
        rootEl,
        completeTourStep,
      ]);

      const matrix = bindContainerDisplayMatrix(rootEl, detectDeviceContext());
      const detach = Reflect.apply(attachShellChromeEvents, undefined, [{
        rootEl, navEl, personaEl, inspectorEl, devToolsEl,
        sbcMatrix: {
          getLayout: () => matrix.getLayout(),
          setStrictBinding: () => matrix.getLayout(),
          setOverrideMode: () => matrix.getLayout(),
          setOverrideScale: () => matrix.getLayout(),
          setDeviceContext: () => matrix.getLayout(),
          setOverrideDimensions: () => matrix.getLayout(),
          disconnect: () => {},
        },
        onNavigate: (pageId: string) => { navigated.push(pageId); },
        syncLayout: () => {},
        syncUtilityState: () => { utilitySynced += 1; },
        syncDevTools: () => {},
        pushToast: (msg: string) => { toasts.push(msg); },
        completeTourStep,
        basePath: '/',
        isFile: false,
      }]) as () => void;

      assert.equal(tourEl.storage, sessionStorageMock);

      // Step 'sweep': opens inspector, closes devtools, runs sweep, does NOT route to /systems.
      tourEl.onStepAction?.('sweep');
      assert.equal(devToolsEl.open, false);
      assert.equal(inspectorEl.open, true);
      assert.ok(utilitySynced >= 1);
      assert.equal(sweepCalls, 1);
      assert.deepEqual(navigated, []);
      assert.equal(completed.has('sweep'), true);
      assert.ok(toasts.some((t) => t.includes('0→1 Sweep: 0 leak(s) across 11 sizes')));

      // Step 'jwks': navigates to systems, focuses & clicks #btn-verify-aws-jwks, does NOT blindly complete.
      tourEl.onStepAction?.('jwks');
      assert.deepEqual(navigated, ['systems']);
      assert.equal(jwksBtn.focusCount, 1);
      assert.equal(jwksClicks, 1);
      assert.equal(completed.has('jwks'), false);

      // Complete remaining steps -> triggers 'All 4 live proofs verified!' toast once.
      tourEl.onStepAction?.('role');
      tourEl.onStepAction?.('inspector');
      completeTourStep('jwks');
      assert.equal(tourEl.getState().allDone, true);
      assert.equal(toasts.filter((t) => t === 'All 4 live proofs verified!').length, 1);

      detach();
      matrix.dispose();
    } finally {
      restore();
    }
  });

  it('keeps #portfolio-tour-slot visible on home and systems, and hides it on other routes', () => {
    const { rootEl, restore } = installFakeBrowserGlobals();
    try {
      const tourSlot = rootEl.appendChild(new FakeElement('div', 'portfolio-tour-slot'));
      const matrix = bindContainerDisplayMatrix(rootEl, detectDeviceContext());
      const handle = bindShellChrome(rootEl, matrix, () => {});
      assert.equal(typeof handle.completeTourStep, 'function');

      handle.syncRoute('home');
      assert.equal(tourSlot.hidden, false);
      handle.syncRoute('systems');
      assert.equal(tourSlot.hidden, false);
      handle.syncRoute('impact');
      assert.equal(tourSlot.hidden, true);

      handle.completeTourStep('jwks');
      handle.teardown();
      matrix.dispose();
    } finally {
      restore();
    }
  });
});

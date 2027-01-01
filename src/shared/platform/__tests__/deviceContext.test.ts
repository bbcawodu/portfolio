import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import {
  CLIENT_CLASS,
  INPUT_MODE,
  detectDeviceContext,
  isClientClass,
  isInputMode,
  prefersReducedMotion,
} from '#dist/shared/platform/deviceContext.js';
import { installFakeBrowserGlobals } from '#src/__tests__/domTestHarness.js';

function setWindowMatchMedia(matchesFn: ((query: string) => { matches: boolean }) | undefined): void {
  Object.defineProperty(window, 'matchMedia', {
    value: matchesFn,
    configurable: true,
    writable: true,
  });
}

describe('deviceContext platform detection', () => {
  it('returns desktop pointer and false reduced motion during SSR when window is undefined', () => {
    const prevWindow = Object.getOwnPropertyDescriptor(globalThis, 'window');
    Reflect.deleteProperty(globalThis, 'window');
    try {
      assert.deepEqual(detectDeviceContext(), { clientClass: 'desktop', inputMode: 'pointer' });
      assert.equal(prefersReducedMotion(), false);
    } finally {
      if (prevWindow) Object.defineProperty(globalThis, 'window', prevWindow);
    }
  });

  it('detects desktop, tablet, and mobile contexts from pointer coarseness and viewport width', () => {
    const { restore } = installFakeBrowserGlobals();
    try {
      setWindowMatchMedia(() => ({ matches: false }));
      Object.defineProperty(window, 'innerWidth', { value: 1440, configurable: true });
      assert.deepEqual(detectDeviceContext(), { clientClass: 'desktop', inputMode: 'pointer' });

      setWindowMatchMedia((q) => ({ matches: q === '(pointer: coarse)' }));
      Object.defineProperty(window, 'innerWidth', { value: 800, configurable: true });
      assert.deepEqual(detectDeviceContext(), { clientClass: 'tablet', inputMode: 'touch' });

      Object.defineProperty(window, 'innerWidth', { value: 390, configurable: true });
      assert.deepEqual(detectDeviceContext(), { clientClass: 'mobile', inputMode: 'touch' });
    } finally {
      restore();
    }
  });

  it('evaluates prefersReducedMotion with and without window.matchMedia', () => {
    const { restore } = installFakeBrowserGlobals();
    try {
      setWindowMatchMedia((q) => ({ matches: q === '(prefers-reduced-motion: reduce)' }));
      assert.equal(prefersReducedMotion(), true);

      setWindowMatchMedia(undefined);
      assert.equal(prefersReducedMotion(), false);
    } finally {
      restore();
    }
  });

  it('freezes CLIENT_CLASS and INPUT_MODE and validates values with runtime guards', () => {
    assert.equal(Object.isFrozen(CLIENT_CLASS), true);
    assert.equal(Object.isFrozen(INPUT_MODE), true);
    assert.equal(isClientClass('tv'), true);
    assert.equal(isClientClass('desktop'), true);
    assert.equal(isClientClass('smartwatch'), false);
    assert.equal(isClientClass(null), false);
    assert.equal(isInputMode('dpad'), true);
    assert.equal(isInputMode('touch'), true);
    assert.equal(isInputMode('voice'), false);
    assert.equal(isInputMode(undefined), false);
  });
});

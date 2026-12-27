import assert from 'node:assert/strict';
import { afterEach, describe, it } from 'node:test';

import {
  detectDeviceContext,
  prefersReducedMotion,
  readStorageItem,
  removeStorageItem,
  writeStorageItem,
} from '../../../dist-lib/platform/index.js';

const originalWindow = globalThis.window;

afterEach(() => {
  Object.defineProperty(globalThis, 'window', {
    value: originalWindow,
    configurable: true,
    writable: true,
  });
});

describe('portfolio platform isolation & safeStorage', () => {
  it('defaults detectDeviceContext cleanly when window is unavailable', () => {
    Object.defineProperty(globalThis, 'window', { value: undefined, configurable: true, writable: true });
    assert.deepEqual(detectDeviceContext(), { clientClass: 'desktop', inputMode: 'pointer' });
    assert.equal(readStorageItem('local', 'theme'), null);
    assert.equal(writeStorageItem('session', 'lens', 'staff'), false);
    assert.equal(removeStorageItem('local', 'theme'), false);
  });

  it('reads, writes, and removes items when storage is available and fails soft on SecurityError', () => {
    const backing = new Map<string, string>();
    const workingStorage = {
      getItem: (k: string) => backing.get(k) ?? null,
      setItem: (k: string, v: string) => void backing.set(k, v),
      removeItem: (k: string) => void backing.delete(k),
    };
    Object.defineProperty(globalThis, 'window', {
      value: { localStorage: workingStorage, sessionStorage: workingStorage },
      configurable: true,
      writable: true,
    });

    assert.equal(writeStorageItem('local', 'portfolio-theme', 'light'), true);
    assert.equal(readStorageItem('local', 'portfolio-theme'), 'light');
    assert.equal(removeStorageItem('local', 'portfolio-theme'), true);
    assert.equal(readStorageItem('local', 'portfolio-theme'), null);

    Object.defineProperty(globalThis, 'window', {
      value: {
        get localStorage() {
          throw new Error('SecurityError');
        },
        sessionStorage: {
          getItem: () => {
            throw new Error('Blocked');
          },
          setItem: () => {
            throw new Error('QuotaExceeded');
          },
          removeItem: () => {
            throw new Error('Blocked');
          },
        },
      },
      configurable: true,
      writable: true,
    });

    assert.equal(readStorageItem('local', 'k'), null);
    assert.equal(writeStorageItem('session', 'k', 'v'), false);
    assert.equal(readStorageItem('session', 'k'), null);
    assert.equal(removeStorageItem('session', 'k'), false);
  });

  it('detects coarse mobile, tablet, fine desktop, and prefersReducedMotion via CSS media queries', () => {
    Object.defineProperty(globalThis, 'window', { value: undefined, configurable: true, writable: true });
    assert.equal(prefersReducedMotion(), false);

    Object.defineProperty(globalThis, 'window', {
      value: {
        innerWidth: 390,
        matchMedia: (query: string) => ({ matches: query.includes('coarse') || query.includes('reduce') }),
      },
      configurable: true,
      writable: true,
    });
    assert.deepEqual(detectDeviceContext(), { clientClass: 'mobile', inputMode: 'touch' });
    assert.equal(prefersReducedMotion(), true);

    Object.defineProperty(globalThis, 'window', {
      value: {
        innerWidth: 768,
        matchMedia: (query: string) => ({ matches: query.includes('coarse') }),
      },
      configurable: true,
      writable: true,
    });
    assert.deepEqual(detectDeviceContext(), { clientClass: 'tablet', inputMode: 'touch' });
    assert.equal(prefersReducedMotion(), false);
  });
});

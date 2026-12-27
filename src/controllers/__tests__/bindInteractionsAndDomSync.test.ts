import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  applyEcosystemStateToDom,
  bindAwsJwksProbe,
  bindDrawerDialog,
  bindMediaFallbackGuards,
  bindPortfolioInteractions,
  toggleThemeWithTransition,
} from '../../../dist-lib/controllers/index.js';
import { createInitialEcosystemState } from '../../../dist-lib/state/index.js';
import { FakeElement, installFakeBrowserGlobals } from './domTestHarness.ts';

describe('portfolio drawer, media guards, theme toggle, JWKS probe, and interactions orchestrator', () => {
  it('binds drawer open/close/Escape/Tab trap and media fallback guards', () => {
    const { rootEl, restore } = installFakeBrowserGlobals();
    try {
      const menuBtn = rootEl.appendChild(new FakeElement('button', 'mobile-menu-btn'));
      const drawer = rootEl.appendChild(new FakeElement('aside', 'mobile-drawer'));
      const closeBtn = drawer.appendChild(new FakeElement('button', 'mobile-close-btn'));
      const link = drawer.appendChild(new FakeElement('a', 'dl1', { href: '/systems' }));
      const backdrop = rootEl.appendChild(new FakeElement('div', 'mobile-backdrop'));

      const disposeDrawer = Reflect.apply(bindDrawerDialog, undefined, [{ menuBtn, closeBtn, drawer, backdrop }]) as () => void;
      menuBtn.click();
      assert.equal(drawer.classList.contains('open'), true);

      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab' }));
      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
      assert.equal(drawer.classList.contains('open'), false);

      menuBtn.click();
      link.click();
      assert.equal(drawer.classList.contains('open'), false);
      disposeDrawer();

      const previewBox = rootEl.appendChild(new FakeElement('div', 'box1', { class: 'sys-preview media-loading' }));
      const brokenImg = previewBox.appendChild(new FakeElement('img'));
      brokenImg.complete = true;
      brokenImg.naturalWidth = 0;
      brokenImg.alt = 'Offline preview';
      const disposeMedia = Reflect.apply(bindMediaFallbackGuards, undefined, [rootEl]) as () => void;
      assert.equal(previewBox.classList.contains('media-fallback'), true);
      disposeMedia();
    } finally {
      restore();
    }
  });

  it('wires AWS JWKS probe, theme toggle, ecosystem DOM sync, and bindPortfolioInteractions lifecycle', async () => {
    const { rootEl, docEl, restore } = installFakeBrowserGlobals();
    try {
      const themeBtn = rootEl.appendChild(new FakeElement('button', 'theme-toggle'));
      docEl.setAttribute('data-theme', 'dark');
      Reflect.apply(toggleThemeWithTransition, undefined, [themeBtn]);
      assert.equal(docEl.getAttribute('data-theme'), 'light');

      const jwksBtn = rootEl.appendChild(new FakeElement('button', 'btn-verify-aws-jwks'));
      const jwksStatus = rootEl.appendChild(new FakeElement('p', 'aws-jwks-status'));
      Reflect.apply(bindAwsJwksProbe, undefined, [
        rootEl,
        async () => ({ ok: true, latencyMs: 12, keyCount: 1, kid: 'k1', kty: 'EC', crv: 'P-256', alg: 'ES256', sourceUrl: 'https://x' }),
      ]);
      jwksBtn.click();
      await new Promise((r) => setTimeout(r, 10));
      assert.match(jwksStatus.textContent, /Live JWKS HTTP 200/);

      const shaEl = rootEl.appendChild(new FakeElement('span', 'rt-sha'));
      const rfcCountEl = rootEl.appendChild(new FakeElement('span', '', { 'data-live-stat': 'rfc-count' }));
      Reflect.apply(applyEcosystemStateToDom, undefined, [rootEl, createInitialEcosystemState()]);
      assert.ok(Number(rfcCountEl.textContent) > 0);
      assert.ok(shaEl.textContent.length > 0);

      const main = rootEl.appendChild(new FakeElement('main', 'main'));
      const navLink = main.appendChild(new FakeElement('a', 'go-sys', { href: '/systems', 'data-route-id': 'systems' }));
      const navigated: string[] = [];
      const disposeAll = Reflect.apply(bindPortfolioInteractions, undefined, [
        rootEl,
        async () => null,
        (pageId: string) => navigated.push(pageId),
      ]) as () => void;

      navLink.click();
      assert.deepEqual(navigated, ['systems']);
      disposeAll();
    } finally {
      restore();
    }
  });
});

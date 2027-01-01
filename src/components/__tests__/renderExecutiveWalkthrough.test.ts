import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import {
  OPENCLIENT_CUSTOM_ELEMENT_COUNT,
  OPENCLIENT_PACKAGE_COUNT,
} from '#dist/index.js';
import { renderExecutiveWalkthroughHtml } from '#dist/components/renderExecutiveWalkthrough.js';

describe('renderExecutiveWalkthrough', () => {
  it('renders the 90-Second Executive Walkthrough with Workbench and Media Composer leading', () => {
    const html = renderExecutiveWalkthroughHtml('/');
    assert.ok(html.includes('90-Second Executive Walkthrough'));
    assert.ok(html.includes('data-walkthrough-step='));
    assert.ok(html.includes('data-walkthrough-panel='));

    const workbenchTabIdx = html.indexOf('id="wt-tab-workbench"');
    const composerTabIdx = html.indexOf('id="wt-tab-composer"');
    const abacTabIdx = html.indexOf('id="wt-tab-abac"');
    const enclaveTabIdx = html.indexOf('id="wt-tab-enclave"');

    assert.ok(workbenchTabIdx > 0 && composerTabIdx > workbenchTabIdx);
    assert.ok(abacTabIdx > composerTabIdx && enclaveTabIdx > abacTabIdx);
    assert.ok(html.includes('01 · Smart TV LRUD &amp; Reader'));
    assert.ok(html.includes('02 · Multi-Target Media App'));
    assert.ok(html.includes('03 · HIPAA Row-Prefix ABAC'));
    assert.ok(html.includes('04 · Sovereign 4-Enclave SHA'));
    assert.ok(html.includes(`<span data-live-stat="owc-wc-count">${OPENCLIENT_CUSTOM_ELEMENT_COUNT}</span> Zero-Framework Web Components`));
    assert.ok(html.includes(`<span data-live-stat="owc-pkg-count">${OPENCLIENT_PACKAGE_COUNT}</span> published @openwebclient/* packages`));
    assert.ok(html.includes('625+ test files'));
  });
});

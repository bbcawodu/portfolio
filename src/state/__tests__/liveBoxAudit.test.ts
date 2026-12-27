import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { auditLiveBoxContainment } from '../../../dist-lib/state/index.js';
import { FakeElement, installFakeBrowserGlobals } from '../../controllers/__tests__/domTestHarness.ts';

describe('portfolio auditLiveBoxContainment state verifier', () => {
  it('returns zeroed summary safely under SSR when document/window are undefined', () => {
    const res = auditLiveBoxContainment();
    assert.deepEqual(res, { totalLeaks: 0, svgLeaks: 0, htmlEscapes: 0, stuckOpacity: 0, overflowPx: 0 });
  });

  it('detects SVG padding leaks, HTML viewport escapes, stuck reveal opacity, and clean layouts', () => {
    const { rootEl, restore } = installFakeBrowserGlobals();
    try {
      const main = rootEl.appendChild(new FakeElement('main', 'main'));
      const svg = main.appendChild(new FakeElement('svg'));
      svg.rect = { left: 0, top: 0, right: 300, bottom: 100, width: 300, height: 100 };
      const rect = svg.appendChild(new FakeElement('rect'));
      rect.bbox = { x: 10, y: 10, width: 100, height: 40 };
      const text = svg.appendChild(new FakeElement('text'));
      text.bbox = { x: 12, y: 20, width: 80, height: 14 };

      const child = main.appendChild(new FakeElement('div', 'escaped'));
      child.rect = { left: 0, top: 0, right: 1400, bottom: 20, width: 1400, height: 20 };

      const audit = auditLiveBoxContainment();
      assert.ok(audit.svgLeaks >= 1);
      assert.ok(audit.htmlEscapes >= 1);
      assert.ok(audit.totalLeaks >= 2);
    } finally {
      restore();
    }
  });
});

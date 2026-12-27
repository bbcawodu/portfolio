import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { renderLayoutInspectorHtml } from '#dist/features/layout-inspector/components/renderLayoutInspector.js';

describe('renderLayoutInspector', () => {
  it('renders Layout Inspector drawer with strict default lock controls', () => {
    const inspector = renderLayoutInspectorHtml();
    assert.ok(inspector.includes('id="layout-inspector-drawer"'));
    assert.ok(inspector.includes('id="inspector-strict-reason"'));
    assert.ok(inspector.includes('id="inspector-scale-range"'));
    assert.ok(inspector.includes('disabled aria-disabled="true"'));
  });
});

import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { renderBuildProvenanceDrawer } from '#dist/features/ecosystem-stats/components/renderProvenanceDrawer.js';

describe('renderProvenanceDrawer', () => {
  it('renders build provenance drawer with custom sbc-app-version element', () => {
    const drawer = renderBuildProvenanceDrawer('/');
    assert.ok(drawer.includes('<sbc-app-version'));
    assert.ok(drawer.includes('version.json'));
  });
});

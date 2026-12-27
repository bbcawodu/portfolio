import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import {
  renderEcosystemTopologyDiagramHtml,
  renderStreamingUnificationDiagramHtml,
} from '#dist/features/ecosystem-stats/components/renderArchitectureDiagrams.js';

describe('renderArchitectureDiagrams', () => {
  it('renders SVG unification and ecosystem topology diagrams with semantic theme tokens', () => {
    const unification = renderStreamingUnificationDiagramHtml();
    const topology = renderEcosystemTopologyDiagramHtml();

    assert.ok(unification.includes('fill="var(--diagram-gold)"'));
    assert.ok(unification.includes('<svg '));
    assert.ok(topology.includes('fill="var(--diagram-cyan)"'));
    assert.ok(topology.includes('<svg '));
  });
});

import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { PORTFOLIO_GLOSSARY_TERMS } from '../../../dist-lib/data/index.js';
import {
  GUIDED_TOUR_STEPS,
  PORTFOLIO_ICONS,
  renderBuildProvenanceDrawer,
  renderEcosystemTopologyDiagramHtml,
  renderExecutiveWalkthroughHtml,
  renderGuidedTourHtml,
  renderLayoutInspectorHtml,
  renderPortfolioGlossaryHtml,
  renderRolePerspectivesHtml,
  renderSkillIconSvg,
  renderStreamingUnificationDiagramHtml,
} from '../../../dist-lib/components/index.js';

describe('portfolio shared UI components, diagrams & overlays', () => {
  it('renders accessible aria-hidden monochrome SVG icons with zero emojis', () => {
    const keys = Object.keys(PORTFOLIO_ICONS);
    assert.ok(keys.length >= 10);
    for (const iconMarkup of Object.values(PORTFOLIO_ICONS)) {
      assert.ok(iconMarkup.startsWith('<svg '));
      assert.ok(iconMarkup.includes('aria-hidden="true"'));
      assert.ok(!/[\u{1F300}-\u{1FAFF}]/u.test(iconMarkup));
    }
    assert.equal(renderSkillIconSvg('shield'), PORTFOLIO_ICONS.shield);
  });

  it('renders collapsed glossary, provenance drawer, role perspectives, walkthrough, and SVG diagrams', () => {
    const glossary = renderPortfolioGlossaryHtml();
    assert.ok(glossary.includes('class="glossary-panel" data-glossary-skip="true"'));
    assert.ok(glossary.includes(`${PORTFOLIO_GLOSSARY_TERMS.length} terms:`));
    for (const item of PORTFOLIO_GLOSSARY_TERMS) {
      assert.ok(glossary.includes(item.term.replace(/&/g, '&amp;')));
    }

    const unification = renderStreamingUnificationDiagramHtml();
    const topology = renderEcosystemTopologyDiagramHtml();
    assert.ok(unification.includes('fill="var(--diagram-gold)"'));
    assert.ok(topology.includes('fill="var(--diagram-cyan)"'));
    assert.ok(renderExecutiveWalkthroughHtml().includes('90-Second Executive Walkthrough'));
    assert.ok(renderBuildProvenanceDrawer('/').includes('<sbc-app-version'));
    assert.ok(renderRolePerspectivesHtml().includes('Role-Perspective Deep Dive Switcher'));
  });

  it('renders Guided Tour quest bar and Layout Inspector drawer with strict default lock', () => {
    assert.equal(GUIDED_TOUR_STEPS.length, 4);
    assert.deepEqual(GUIDED_TOUR_STEPS.map((s) => s.id), ['role', 'jwks', 'inspector', 'sweep']);

    const homeTour = renderGuidedTourHtml('home');
    assert.ok(homeTour.includes('id="guided-tour-bar"'));
    assert.ok(homeTour.includes('id="guided-tour-dismiss"'));
    assert.ok(homeTour.includes('data-tour-step="role"'));
    assert.ok(homeTour.includes('data-tour-step="sweep"'));
    assert.ok(renderGuidedTourHtml('systems').includes('0/4 done'));

    const inspector = renderLayoutInspectorHtml();
    assert.ok(inspector.includes('id="layout-inspector-drawer"'));
    assert.ok(inspector.includes('id="inspector-strict-reason"'));
    assert.ok(inspector.includes('id="inspector-scale-range"'));
    assert.ok(inspector.includes('disabled aria-disabled="true"'));
  });
});

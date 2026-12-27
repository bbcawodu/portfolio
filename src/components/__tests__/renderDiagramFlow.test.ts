import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { renderStackedFlowHtml } from '../../../dist-lib/components/renderDiagramFlow.js';
import { STREAMING_UNIFICATION_STAGES } from '../../../dist-lib/data/index.js';

describe('renderDiagramFlow', () => {
  it('renders stacked HTML architecture flow nodes with escaping and connectors', () => {
    const html = renderStackedFlowHtml(STREAMING_UNIFICATION_STAGES);
    assert.ok(html.includes('class="arch-stacked-flow"'));
    assert.ok(html.includes('class="arch-stack-arrow"'));
    assert.ok(html.includes('class="arch-stack-node tone-'));

    const single = renderStackedFlowHtml([
      {
        kicker: 'Stage <1>',
        title: 'Build & Verify',
        subtitle: 'Sub & Title',
        bullets: ['Fast <check>'],
        footer: 'Zero lock-in',
        tone: 'gold',
      },
    ]);
    assert.ok(!single.includes('arch-stack-arrow'));
    assert.ok(single.includes('Stage &lt;1&gt;'));
    assert.ok(single.includes('Sub &amp; Title'));
    assert.ok(single.includes('Fast &lt;check&gt;'));
  });
});

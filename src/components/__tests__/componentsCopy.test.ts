import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import {
  DIAGRAM_FLOW_COPY,
  EXECUTIVE_WALKTHROUGH_STEPS,
  WALKTHROUGH_UI_COPY,
  formatWalkthroughStepMeta,
} from '#dist/components/componentsCopy.js';

describe('componentsCopy', () => {
  it('defines all four executive walkthrough steps with non-empty copy and proof points', () => {
    assert.equal(EXECUTIVE_WALKTHROUGH_STEPS.length, 4);
    for (const step of EXECUTIVE_WALKTHROUGH_STEPS) {
      assert.ok(step.tabLabel.length > 0);
      assert.ok(step.title.length > 0);
      assert.ok(step.summary.length > 0);
      assert.equal(step.proofPoints.length, 3);
      assert.ok(step.ctaLabel.length > 0);
    }
  });

  it('formats walkthrough step metadata and exposes diagram flow copy', () => {
    assert.equal(
      formatWalkthroughStepMeta('0:00–0:22', '01'),
      `0:00–0:22 · Step 01 of ${WALKTHROUGH_UI_COPY.stepCounterTotal}`,
    );
    assert.equal(DIAGRAM_FLOW_COPY.ariaLabel, 'Architecture Flow Stages');
  });
});

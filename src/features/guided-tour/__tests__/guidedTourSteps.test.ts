import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  GUIDED_TOUR_STEP_ID,
  GUIDED_TOUR_STEPS,
  isGuidedTourStepId,
} from '../components/guidedTourSteps.ts';

describe('guidedTourSteps', () => {
  it('exposes frozen GUIDED_TOUR_STEP_ID enum-object and runtime guard', () => {
    assert.equal(Object.isFrozen(GUIDED_TOUR_STEP_ID), true);
    for (const stepId of Object.values(GUIDED_TOUR_STEP_ID)) {
      assert.equal(isGuidedTourStepId(stepId), true);
    }

    assert.equal(isGuidedTourStepId('unknown'), false);
    assert.equal(isGuidedTourStepId(null), false);
    assert.equal(GUIDED_TOUR_STEPS.length, Object.values(GUIDED_TOUR_STEP_ID).length);
    for (const step of GUIDED_TOUR_STEPS) {
      assert.equal(isGuidedTourStepId(step.id), true);
    }
  });
});

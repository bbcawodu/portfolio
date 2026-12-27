import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import {
  GUIDED_TOUR_STEPS,
  renderGuidedTourHtml,
} from '#dist/features/guided-tour/components/renderGuidedTour.js';

describe('renderGuidedTour', () => {
  it('renders Guided Tour quest bar with 4 steps and progress readout', () => {
    assert.equal(GUIDED_TOUR_STEPS.length, 4);
    assert.deepEqual(
      GUIDED_TOUR_STEPS.map((s) => s.id),
      ['role', 'jwks', 'inspector', 'sweep'],
    );

    const homeTour = renderGuidedTourHtml('home');
    assert.ok(homeTour.includes('id="guided-tour-bar"'));
    assert.ok(homeTour.includes('id="guided-tour-dismiss"'));
    assert.ok(homeTour.includes('data-tour-step="role"'));
    assert.ok(homeTour.includes('data-tour-step="sweep"'));
    assert.ok(renderGuidedTourHtml('systems').includes('0/4 done'));
  });
});

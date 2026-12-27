import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { renderExecutiveWalkthroughHtml } from '../../../dist-lib/components/renderExecutiveWalkthrough.js';

describe('renderExecutiveWalkthrough', () => {
  it('renders the 90-Second Executive Walkthrough interactive section', () => {
    const html = renderExecutiveWalkthroughHtml('/');
    assert.ok(html.includes('90-Second Executive Walkthrough'));
    assert.ok(html.includes('data-walkthrough-step='));
    assert.ok(html.includes('data-walkthrough-panel='));
  });
});

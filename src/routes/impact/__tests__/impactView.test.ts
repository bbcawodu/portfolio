import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import {
  PRIOR_CAREER_ROLES,
  STREAMING_CAREER_DELIVERABLES,
} from '#dist/index.js';
import {
  renderCareerDeliverablesHtml,
  renderImpactPage,
} from '#dist/routes/impact/index.js';

describe('renderImpact', () => {
  it('renders Leading Anime Streaming Platforms deliverables and prior roles cleanly', () => {
    const impactHtml = renderImpactPage('/');
    assert.ok(impactHtml.includes('All Streaming (9)'));
    assert.ok(impactHtml.includes('Flagship Smart TV &amp; Multi-OEM (5)') && impactHtml.includes('Web &amp; Platform Core (4)'));
    assert.ok(!/95%\s+(?:crash-free|error-free)/i.test(impactHtml));

    const deliverablesHtml = renderCareerDeliverablesHtml();
    for (const deliv of STREAMING_CAREER_DELIVERABLES) {
      assert.ok(deliverablesHtml.includes(deliv.title.replace(/&/g, '&amp;')));
    }
    for (const role of PRIOR_CAREER_ROLES) {
      assert.ok(deliverablesHtml.includes(role.org.replace(/&/g, '&amp;')));
    }
    assert.ok(!/texas a&m/i.test(deliverablesHtml));
  });
});

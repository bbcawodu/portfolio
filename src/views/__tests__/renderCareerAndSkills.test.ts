import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import {
  PRIOR_CAREER_ROLES,
  SKILL_GROUPS,
  STREAMING_CAREER_DELIVERABLES,
} from '../../../dist-lib/data/index.js';
import { renderActivePageBody } from '../../../dist-lib/views/renderActivePage.js';
import {
  renderCareerDeliverablesHtml,
  renderSkillGroupsHtml,
} from '../../../dist-lib/views/renderCareerAndSkills.js';

describe('renderCareerAndSkills', () => {
  it('renders Funimation & Crunchyroll deliverables, prior roles, and skill matrix cleanly', () => {
    const impactHtml = renderActivePageBody('impact', '/', false);
    assert.ok(impactHtml.includes('All Sony Streaming (9)'));
    assert.ok(impactHtml.includes('Crunchyroll (5)') && impactHtml.includes('Funimation (4)'));
    assert.ok(!/95%\s+(?:crash-free|error-free)/i.test(impactHtml));

    const deliverablesHtml = renderCareerDeliverablesHtml();
    for (const deliv of STREAMING_CAREER_DELIVERABLES) {
      assert.ok(deliverablesHtml.includes(deliv.title.replace(/&/g, '&amp;')));
    }
    for (const role of PRIOR_CAREER_ROLES) {
      assert.ok(deliverablesHtml.includes(role.org.replace(/&/g, '&amp;')));
    }
    assert.ok(!/texas a&m/i.test(deliverablesHtml));

    const skillsHtml = renderSkillGroupsHtml();
    for (const group of SKILL_GROUPS) {
      assert.ok(skillsHtml.includes(group.title.replace(/&/g, '&amp;')));
    }
  });
});

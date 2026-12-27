import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { SKILL_GROUPS } from '#dist/index.js';
import { renderSkillGroupsHtml } from '#dist/routes/skills/index.js';

describe('renderSkills', () => {
  it('renders the skill matrix groups cleanly', () => {
    const skillsHtml = renderSkillGroupsHtml();
    for (const group of SKILL_GROUPS) {
      assert.ok(skillsHtml.includes(group.title.replace(/&/g, '&amp;')));
    }
  });
});

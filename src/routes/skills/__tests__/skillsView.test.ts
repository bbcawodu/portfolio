import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import {
  ENGAGEMENT_CONTACT_EMAIL,
  ENGAGEMENT_GOVERNANCE_PILLARS,
  ENGAGEMENT_OFFERINGS,
  SKILL_GROUPS,
} from '#dist/index.js';
import {
  renderEngagementsSectionHtml,
  renderSkillGroupsHtml,
  renderSkillsPage,
} from '#dist/routes/skills/index.js';

const PRIVATE_PLAYBOOK_TERMS = [
  'moonlighting',
  'overemployment',
  's-corp',
  '1099 math',
  'w-2 vs 1099',
];

describe('renderSkills', () => {
  it('renders the skill matrix groups cleanly', () => {
    const skillsHtml = renderSkillGroupsHtml();
    for (const group of SKILL_GROUPS) {
      assert.ok(skillsHtml.includes(group.title.replace(/&/g, '&amp;')));
    }
  });

  it('renders all 8 independent engagement models, governance pillars, and encoded mailto links without pricing or private playbook leaks', () => {
    const engagementsHtml = renderEngagementsSectionHtml();
    const pageHtml = renderSkillsPage('/');

    assert.ok(pageHtml.includes('id="engagements"'));
    assert.ok(pageHtml.includes(`Email Bradley (${ENGAGEMENT_CONTACT_EMAIL})`));

    for (const offering of ENGAGEMENT_OFFERINGS) {
      assert.ok(engagementsHtml.includes(offering.title.replace(/&/g, '&amp;')));
      assert.ok(engagementsHtml.includes(offering.cadence));
      const encodedSubject = encodeURIComponent(offering.mailtoSubject);
      assert.ok(engagementsHtml.includes(`mailto:${ENGAGEMENT_CONTACT_EMAIL}?subject=${encodedSubject}`));
    }

    for (const pillar of ENGAGEMENT_GOVERNANCE_PILLARS) {
      assert.ok(engagementsHtml.includes(pillar.label.replace(/&/g, '&amp;')));
    }

    const mailtoMatches = pageHtml.match(/href="mailto:[^"]+"/g) ?? [];
    assert.equal(mailtoMatches.length, ENGAGEMENT_OFFERINGS.length + 1);
    for (const hrefAttr of mailtoMatches) {
      assert.ok(hrefAttr.startsWith(`href="mailto:${ENGAGEMENT_CONTACT_EMAIL}?subject=`));
      assert.ok(!hrefAttr.includes(' '), `Mailto link must be URL-encoded: ${hrefAttr}`);
    }

    assert.ok(!engagementsHtml.includes('$'), 'Engagements HTML must not contain dollar figures');
    const lowerEngagements = engagementsHtml.toLowerCase();
    for (const term of PRIVATE_PLAYBOOK_TERMS) {
      assert.ok(!lowerEngagements.includes(term), `Leaked private playbook term: ${term}`);
    }
  });
});

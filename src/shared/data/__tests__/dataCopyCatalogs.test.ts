import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { DEFAULT_CAREER_LABELS, CAREER_LABEL_KEY, isCareerLabelKey, resolveCareerLabel } from '../copy/careerCopy.ts';
import { DEFAULT_ENGAGEMENTS_LABELS, ENGAGEMENTS_LABEL_KEY, isEngagementsLabelKey, resolveEngagementsLabel } from '../copy/engagementsCopy.ts';
import { DEFAULT_SKILLS_LABELS, SKILLS_LABEL_KEY, isSkillsLabelKey, resolveSkillsLabel } from '../copy/skillsCopy.ts';
import { DEFAULT_SYSTEMS_LABELS, SYSTEMS_LABEL_KEY, isSystemsLabelKey, resolveSystemsLabel } from '../copy/systemsCopy.ts';

describe('shared data copy catalogs', () => {
  it('validates keys and resolves fallback/translator labels', () => {
    const cases: ReadonlyArray<[boolean, boolean, string, string]> = [
      [isCareerLabelKey(CAREER_LABEL_KEY.companyCrunchyroll), isCareerLabelKey('x'), resolveCareerLabel(CAREER_LABEL_KEY.companyCrunchyroll), DEFAULT_CAREER_LABELS[CAREER_LABEL_KEY.companyCrunchyroll]],
      [isEngagementsLabelKey(ENGAGEMENTS_LABEL_KEY.filterAll), isEngagementsLabelKey('x'), resolveEngagementsLabel(ENGAGEMENTS_LABEL_KEY.filterAll), DEFAULT_ENGAGEMENTS_LABELS[ENGAGEMENTS_LABEL_KEY.filterAll]],
      [isSkillsLabelKey(SKILLS_LABEL_KEY.clientLivingRoom), isSkillsLabelKey('x'), resolveSkillsLabel(SKILLS_LABEL_KEY.clientLivingRoom), DEFAULT_SKILLS_LABELS[SKILLS_LABEL_KEY.clientLivingRoom]],
      [isSystemsLabelKey(SYSTEMS_LABEL_KEY.mediaComposerTitle), isSystemsLabelKey('x'), resolveSystemsLabel(SYSTEMS_LABEL_KEY.mediaComposerTitle), DEFAULT_SYSTEMS_LABELS[SYSTEMS_LABEL_KEY.mediaComposerTitle]],
    ];
    for (const [valid, invalid, resolved, expected] of cases) {
      assert.equal(valid, true);
      assert.equal(invalid, false);
      assert.equal(resolved, expected);
    }
    assert.equal(resolveCareerLabel(CAREER_LABEL_KEY.companyCrunchyroll, () => 'CR'), 'CR');
  });
});

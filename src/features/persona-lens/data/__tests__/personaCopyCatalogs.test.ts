import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { DEFAULT_PERSONA_LABELS, PERSONA_LABEL_KEY, isPersonaLabelKey, resolvePersonaLabel } from '../personaCopy.ts';
import { DEFAULT_PERSPECTIVES_LABELS, PERSPECTIVES_LABEL_KEY, isPerspectivesLabelKey, resolvePerspectivesLabel } from '../perspectivesCopy.ts';

describe('persona-lens copy catalogs', () => {
  it('validates keys and resolves fallback/translator labels', () => {
    assert.equal(isPersonaLabelKey(PERSONA_LABEL_KEY.defaultTab), true);
    assert.equal(isPersonaLabelKey('x'), false);
    assert.equal(resolvePersonaLabel(PERSONA_LABEL_KEY.defaultTab), DEFAULT_PERSONA_LABELS[PERSONA_LABEL_KEY.defaultTab]);
    assert.equal(resolvePersonaLabel(PERSONA_LABEL_KEY.defaultTab, () => 'Estándar'), 'Estándar');
    assert.equal(isPerspectivesLabelKey(PERSPECTIVES_LABEL_KEY.defaultTab), true);
    assert.equal(isPerspectivesLabelKey('x'), false);
    assert.equal(resolvePerspectivesLabel(PERSPECTIVES_LABEL_KEY.defaultTab), DEFAULT_PERSPECTIVES_LABELS[PERSPECTIVES_LABEL_KEY.defaultTab]);
  });
});

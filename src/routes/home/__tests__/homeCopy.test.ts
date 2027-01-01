import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  DEFAULT_HOME_LABELS,
  HOME_LABEL_KEY,
  isHomeLabelKey,
  resolveHomeLabel,
} from '../homeCopy.ts';

describe('homeCopy', () => {
  it('validates HomeLabelKey and resolves custom or default labels', () => {
    assert.equal(isHomeLabelKey(HOME_LABEL_KEY.heroHeadline), true);
    assert.equal(isHomeLabelKey('home.unknown'), false);
    assert.equal(
      resolveHomeLabel(HOME_LABEL_KEY.heroHeadline),
      DEFAULT_HOME_LABELS[HOME_LABEL_KEY.heroHeadline],
    );
    assert.equal(
      resolveHomeLabel(HOME_LABEL_KEY.heroHeadline, () => 'Translated headline'),
      'Translated headline',
    );
  });
});

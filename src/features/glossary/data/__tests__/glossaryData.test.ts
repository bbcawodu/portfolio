import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { normalizeGlossaryKey } from '@openwebclient/ui-chrome/glossary';

import {
  PORTFOLIO_GLOSSARY_DICTIONARY,
  PORTFOLIO_GLOSSARY_TERMS,
  buildPortfolioGlossaryDictionary,
} from '#dist/features/glossary/data/glossaryData.js';

describe('glossaryData', () => {
  it('builds a frozen GlossaryDictionary matching every PORTFOLIO_GLOSSARY_TERMS entry', () => {
    const rebuilt = buildPortfolioGlossaryDictionary();
    assert.equal(Object.isFrozen(rebuilt), true);
    assert.equal(Object.isFrozen(PORTFOLIO_GLOSSARY_DICTIONARY), true);
    assert.equal(Object.keys(rebuilt).length, PORTFOLIO_GLOSSARY_TERMS.length);
    assert.equal(Object.keys(PORTFOLIO_GLOSSARY_DICTIONARY).length, PORTFOLIO_GLOSSARY_TERMS.length);

    for (const item of PORTFOLIO_GLOSSARY_TERMS) {
      const key = normalizeGlossaryKey(item.term);
      assert.ok(key.length > 0);
      const entry = rebuilt[key];
      assert.ok(entry, `Missing dictionary entry for ${item.term}`);
      assert.equal(entry.term, item.term);
      assert.equal(entry.formalExpansion, item.formalExpansion);
      assert.equal(entry.definition, `${item.formalExpansion} — ${item.plainLanguage}`);
      if (item.aliases) assert.deepEqual(entry.aliases, item.aliases);
    }
  });
});

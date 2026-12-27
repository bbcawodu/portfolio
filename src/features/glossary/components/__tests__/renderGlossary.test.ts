import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { renderPortfolioGlossaryHtml } from '#dist/features/glossary/components/renderGlossary.js';
import { PORTFOLIO_GLOSSARY_TERMS } from '#dist/index.js';

describe('renderGlossary', () => {
  it('renders collapsed glossary panel containing every canonical term', () => {
    const glossary = renderPortfolioGlossaryHtml();
    assert.ok(glossary.includes('class="glossary-panel" data-glossary-skip="true"'));
    assert.ok(glossary.includes(`${PORTFOLIO_GLOSSARY_TERMS.length} terms:`));

    for (const item of PORTFOLIO_GLOSSARY_TERMS) {
      assert.ok(glossary.includes(item.term.replace(/&/g, '&amp;')));
    }
  });
});

import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { SELF_TOOLING_STACK } from '#dist/index.js';
import { renderToolingAndRoiHtml } from '#dist/routes/tooling/index.js';

describe('renderToolingAndRoi', () => {
  it('renders self-tooling stack and ROI rows with glossary-skip tags', () => {
    const toolingHtml = renderToolingAndRoiHtml();
    for (const tool of SELF_TOOLING_STACK) {
      assert.ok(toolingHtml.includes(tool.pkg) && toolingHtml.includes(`href="${tool.repoUrl}"`));
    }
    assert.ok(toolingHtml.includes('@build-once-spa/<wbr>governance'));
  });
});

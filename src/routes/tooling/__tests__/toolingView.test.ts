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
    assert.ok(SELF_TOOLING_STACK.some((t) => t.pkg === '@build-once-spa/app-boot'));
    assert.ok(SELF_TOOLING_STACK.some((t) => t.pkg === '@build-once-spa/client-router'));
    assert.ok(SELF_TOOLING_STACK.some((t) => t.pkg === '@openwebclient/ui-chrome'));
    assert.ok(!toolingHtml.includes('PM-0016'));
    assert.ok(toolingHtml.includes('https://github.com/bbcawodu/engineering-rfcs/tree/main/docs/post-mortems'));
    assert.ok(
      toolingHtml.includes(
        'https://github.com/bbcawodu/engineering-rfcs/blob/main/docs/case-studies/CS-001-parallel-agentic-dag-velocity-quality-inflection.pdf',
      ),
    );
    assert.ok(!toolingHtml.includes('/tree/main/docs/post-mortems/PM-010.md'));
    assert.ok(
      toolingHtml.includes(
        'https://github.com/bbcawodu/engineering-rfcs/blob/main/docs/post-mortems/PM-010-recurring-missing-visual-evidence-dependency-bumps.md',
      ),
    );
    assert.ok(
      toolingHtml.includes(
        'https://github.com/bbcawodu/engineering-rfcs/blob/main/docs/post-mortems/PM-014-intuition-to-mechanical-enforcement-loop.md',
      ),
    );
    assert.ok(
      toolingHtml.includes(
        'https://github.com/bbcawodu/engineering-rfcs/blob/main/docs/post-mortems/PM-016-abstraction-tangling-and-zombie-deprecations.md',
      ),
    );
    assert.ok(
      toolingHtml.includes(
        'https://github.com/bbcawodu/engineering-rfcs/blob/main/docs/post-mortems/PM-017-transitive-surface-impact-and-precommit-parity.md',
      ),
    );
    assert.ok(toolingHtml.includes('PM-010') && toolingHtml.includes('PM-014') && toolingHtml.includes('PM-016'));
  });
});

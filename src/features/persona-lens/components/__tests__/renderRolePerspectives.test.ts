import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { renderRolePerspectivesHtml } from '#dist/features/persona-lens/components/renderRolePerspectives.js';

describe('renderRolePerspectives', () => {
  it('renders Role-Perspective Deep Dive Switcher collapsed by default', () => {
    const html = renderRolePerspectivesHtml();
    assert.ok(html.includes('Role-Perspective Deep Dive Switcher'));
    assert.ok(html.includes('id="role-perspectives"'));
    assert.ok(!/<details[^>]*id="role-perspectives"[^>]*\bopen\b/.test(html));
  });
});

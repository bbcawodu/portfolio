import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import {
  EXECUTABLE_RFC_RULE_COUNT,
  OPENCLIENT_CUSTOM_ELEMENT_COUNT,
  TOTAL_PUBLISHED_PACKAGES,
} from '#dist/index.js';
import { renderRolePerspectivesHtml } from '#dist/features/persona-lens/components/renderRolePerspectives.js';

describe('renderRolePerspectives', () => {
  it('renders Role-Perspective Deep Dive Switcher collapsed by default with live-stat spans', () => {
    const html = renderRolePerspectivesHtml();
    assert.ok(html.includes('Role-Perspective Deep Dive Switcher'));
    assert.ok(html.includes('id="role-perspectives"'));
    assert.ok(!/<details[^>]*id="role-perspectives"[^>]*\bopen\b/.test(html));
    assert.ok(html.includes(`<span data-live-stat="npm-total">${TOTAL_PUBLISHED_PACKAGES}</span>`));
    assert.ok(html.includes(`<span data-live-stat="rfc-rules">${EXECUTABLE_RFC_RULE_COUNT}</span>`));
    assert.ok(html.includes(`<span data-live-stat="owc-wc-count">${OPENCLIENT_CUSTOM_ELEMENT_COUNT}</span>`));
  });
});

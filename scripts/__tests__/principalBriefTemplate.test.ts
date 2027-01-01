import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import {
  EXECUTABLE_RFC_RULE_COUNT,
  LATEST_RFC_MANIFEST_VERSION,
  OPENCLIENT_CUSTOM_ELEMENT_COUNT,
  TOTAL_PUBLISHED_PACKAGES,
} from '../../src/shared/data/index.ts';
import { renderPrincipalBriefHtml } from '../principalBriefTemplate.ts';

describe('principalBriefTemplate', () => {
  it('renders complete Principal Brief HTML with career impact, open-source ecosystem links, and single-source counts', () => {
    const briefHtml = renderPrincipalBriefHtml();
    assert.ok(briefHtml.includes('<!doctype html>') || briefHtml.includes('<html'));
    assert.ok(briefHtml.includes('Bradley Awodu'));
    assert.ok(briefHtml.includes('Build-Once-SPA-Platform'));
    assert.ok(briefHtml.includes('Crunchyroll'));
    assert.ok(briefHtml.includes('Funimation'));
    assert.ok(briefHtml.includes(`${TOTAL_PUBLISHED_PACKAGES} npm Pkgs`));
    assert.ok(briefHtml.includes(`${EXECUTABLE_RFC_RULE_COUNT} Rules`));
    assert.ok(briefHtml.includes(`${OPENCLIENT_CUSTOM_ELEMENT_COUNT} zero-framework Custom Elements`));
    assert.ok(briefHtml.includes(LATEST_RFC_MANIFEST_VERSION));
  });
});

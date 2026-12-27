import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { renderPrincipalBriefHtml } from '../principalBriefTemplate.ts';

describe('principalBriefTemplate', () => {
  it('renders complete Principal Brief HTML with career impact and open-source ecosystem links', () => {
    const briefHtml = renderPrincipalBriefHtml();
    assert.ok(briefHtml.includes('<!doctype html>') || briefHtml.includes('<html'));
    assert.ok(briefHtml.includes('Bradley Awodu'));
    assert.ok(briefHtml.includes('Build-Once-SPA-Platform'));
    assert.ok(briefHtml.includes('Crunchyroll'));
    assert.ok(briefHtml.includes('Funimation'));
  });
});

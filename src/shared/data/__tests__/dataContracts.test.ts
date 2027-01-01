import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';

import {
  ACTIVE_RFC_COUNT,
  BUILD_ONCE_PACKAGES,
  BUILD_ONCE_ROI_ROWS,
  ECOSYSTEM_RFC_STATS,
  ECOSYSTEM_TOPOLOGY_STAGES,
  ENGAGEMENT_CONTACT_EMAIL,
  ENGAGEMENT_FILTERS,
  ENGAGEMENT_GOVERNANCE_PILLARS,
  ENGAGEMENT_OFFERINGS,
  EXECUTABLE_RFC_RULE_COUNT,
  LATEST_RFC_MANIFEST_VERSION,
  OPENCLIENT_CUSTOM_ELEMENT_COUNT,
  OPENCLIENT_PACKAGES,
  PORTFOLIO_GLOSSARY_DICTIONARY,
  PORTFOLIO_GLOSSARY_TERMS,
  PORTFOLIO_SYSTEMS,
  POST_MORTEM_COUNT,
  PRIOR_CAREER_ROLES,
  SELF_TOOLING_STACK,
  SKILL_GROUPS,
  STREAMING_CAREER_DELIVERABLES,
  STREAMING_UNIFICATION_STAGES,
  TOTAL_PUBLISHED_PACKAGES,
  buildEngagementMailtoHref,
  buildPortfolioGlossaryDictionary,
  getPublishedPackageVersion,
} from '#dist/index.js';

const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../..');

describe('portfolio data contracts & RFC ecosystem invariants', () => {
  it('maintains valid package attribution, career history, skills, and architecture stages', () => {
    const allPackages = [...BUILD_ONCE_PACKAGES, ...OPENCLIENT_PACKAGES];
    assert.equal(allPackages.length, TOTAL_PUBLISHED_PACKAGES);
    assert.ok(TOTAL_PUBLISHED_PACKAGES >= 57);
    assert.ok(allPackages.some((p) => p.name === '@build-once-spa/agentic'));
    assert.ok(getPublishedPackageVersion('@build-once-spa/governance').startsWith('0.'));
    assert.equal(getPublishedPackageVersion('@missing/nonexistent-pkg'), 'latest');

    assert.equal(ACTIVE_RFC_COUNT, ECOSYSTEM_RFC_STATS.activeRfcCount);
    assert.equal(ACTIVE_RFC_COUNT, 7);
    assert.ok(EXECUTABLE_RFC_RULE_COUNT >= 98);
    assert.equal(LATEST_RFC_MANIFEST_VERSION, ECOSYSTEM_RFC_STATS.latestManifestVersion);
    assert.match(LATEST_RFC_MANIFEST_VERSION, /^v\d+\.\d+/);
    assert.ok(OPENCLIENT_CUSTOM_ELEMENT_COUNT >= 66);
    assert.ok(POST_MORTEM_COUNT >= 5);

    assert.equal(STREAMING_CAREER_DELIVERABLES.length, 9);
    assert.deepEqual(
      PRIOR_CAREER_ROLES.map((r) => r.org),
      ['JPMorgan Chase', 'The Home Depot (Global Custom Commerce / Blinds.com)', 'Care Advisors'],
    );
    assert.equal(BUILD_ONCE_ROI_ROWS.length, 7);
    assert.ok(SELF_TOOLING_STACK.every((t) => t.repoUrl.startsWith('https://github.com/')));
    assert.ok(PORTFOLIO_SYSTEMS.length >= 6);
    assert.ok(SKILL_GROUPS.length >= 4);
    assert.equal(STREAMING_UNIFICATION_STAGES.length, 3);
    assert.equal(ECOSYSTEM_TOPOLOGY_STAGES.length, 4);

    const rebuiltGlossary = buildPortfolioGlossaryDictionary();
    assert.equal(Object.keys(rebuiltGlossary).length, PORTFOLIO_GLOSSARY_TERMS.length);
    assert.equal(Object.keys(PORTFOLIO_GLOSSARY_DICTIONARY).length, PORTFOLIO_GLOSSARY_TERMS.length);

    assert.equal(ENGAGEMENT_FILTERS.length, 5);
    assert.equal(ENGAGEMENT_OFFERINGS.length, 8);
    assert.equal(ENGAGEMENT_GOVERNANCE_PILLARS.length, 4);
    assert.equal(ENGAGEMENT_CONTACT_EMAIL, 'awodubradley@gmail.com');
    assert.equal(
      buildEngagementMailtoHref('Scope & Retainer Inquiry'),
      'mailto:awodubradley@gmail.com?subject=Scope%20%26%20Retainer%20Inquiry',
    );
    const serializedEngagements = JSON.stringify({
      ENGAGEMENT_FILTERS,
      ENGAGEMENT_OFFERINGS,
      ENGAGEMENT_GOVERNANCE_PILLARS,
    });
    assert.ok(!serializedEngagements.includes('$'), 'Engagements data must not include dollar pricing');
    const lowerEngagements = serializedEngagements.toLowerCase();
    for (const forbidden of ['moonlighting', 'overemployment', 's-corp', '1099 math', 'w-2 vs 1099']) {
      assert.ok(!lowerEngagements.includes(forbidden), `Forbidden private playbook term: ${forbidden}`);
    }
  });

  it('guards against stale RFC version pins and verifies generated Principal Brief PDF', async () => {
    const guardedFiles = [
      'src/shared/data/ecosystemStats.ts',
      'src/features/ecosystem-stats/api/liveEcosystemClient.ts',
      'src/features/ecosystem-stats/state/ecosystemStore.ts',
      'scripts/generate-principal-brief.ts',
      'scripts/principalBriefTemplate.ts',
    ];
    for (const relPath of guardedFiles) {
      const content = await fs.readFile(path.join(REPO_ROOT, relPath), 'utf8');
      assert.ok(!/v2\.(?:38|41)\b/.test(content), `Found stale RFC version literal in ${relPath}`);
    }

    const pdfBytes = await fs.readFile(path.join(REPO_ROOT, 'public', 'bradley-awodu-principal-brief.pdf'));
    assert.ok(pdfBytes.subarray(0, 5).toString('ascii') === '%PDF-');
    assert.ok(pdfBytes.length > 50_000);
  });
});

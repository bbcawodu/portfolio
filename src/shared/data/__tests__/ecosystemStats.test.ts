import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import {
  ACTIVE_RFC_COUNT,
  ECOSYSTEM_RFC_STATS,
  EXECUTABLE_RFC_RULE_COUNT,
  LATEST_RFC_MANIFEST_VERSION,
  OPENCLIENT_CUSTOM_ELEMENT_COUNT,
  POST_MORTEM_COUNT,
} from '#dist/shared/data/ecosystemStats.js';

describe('ecosystemStats', () => {
  it('exposes frozen canonical RFC and ecosystem counters matching exported constants', () => {
    assert.equal(Object.isFrozen(ECOSYSTEM_RFC_STATS), true);
    assert.equal(ACTIVE_RFC_COUNT, ECOSYSTEM_RFC_STATS.activeRfcCount);
    assert.equal(EXECUTABLE_RFC_RULE_COUNT, ECOSYSTEM_RFC_STATS.executableRuleCount);
    assert.equal(LATEST_RFC_MANIFEST_VERSION, ECOSYSTEM_RFC_STATS.latestManifestVersion);
    assert.equal(OPENCLIENT_CUSTOM_ELEMENT_COUNT, ECOSYSTEM_RFC_STATS.openclientCustomElementCount);
    assert.equal(POST_MORTEM_COUNT, ECOSYSTEM_RFC_STATS.postMortemCount);

    assert.ok(ACTIVE_RFC_COUNT >= 7);
    assert.ok(EXECUTABLE_RFC_RULE_COUNT >= 98);
    assert.equal(LATEST_RFC_MANIFEST_VERSION, 'v2.62');
    assert.match(LATEST_RFC_MANIFEST_VERSION, /^v\d+\.\d+$/);
    assert.ok(OPENCLIENT_CUSTOM_ELEMENT_COUNT >= 66);
    assert.ok(POST_MORTEM_COUNT >= 5);
  });
});

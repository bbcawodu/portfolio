import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import {
  classifyLiveResponse,
  isSameOriginUrl,
} from '../liveOriginResponsePolicy.ts';

const TARGET_URL = 'https://bbcawodu.github.io/portfolio/';
const MANIFEST_URL =
  'https://raw.githubusercontent.com/bbcawodu/engineering-rfcs/main/rules/rfc-manifest.json';

describe('liveOriginResponsePolicy', () => {
  it('keeps same-origin 404/500 hard failures while classifying external metadata separately', () => {
    const sameOrigin404 = classifyLiveResponse({
      status: 404,
      url: 'https://bbcawodu.github.io/portfolio/assets/missing.js',
      resourceType: 'Script',
      targetUrl: TARGET_URL,
    });
    const sameOrigin500 = classifyLiveResponse({
      status: 500,
      url: 'https://bbcawodu.github.io/portfolio/version.json',
      resourceType: 'Fetch',
      targetUrl: TARGET_URL,
    });
    const external503 = classifyLiveResponse({
      status: 503,
      url: MANIFEST_URL,
      resourceType: 'Fetch',
      targetUrl: TARGET_URL,
    });

    assert.equal(sameOrigin404.disposition, 'same-origin-hard-fail');
    assert.equal(sameOrigin500.disposition, 'same-origin-hard-fail');
    assert.equal(external503.disposition, 'external-metadata');
    assert.equal(
      classifyLiveResponse({
        status: 404,
        url: 'https://bbcawodu.github.io/favicon.ico',
        resourceType: 'Other',
        targetUrl: TARGET_URL,
      }).disposition,
      'ignore-favicon',
    );
    assert.equal(
      classifyLiveResponse({
        status: 404,
        url: 'https://bbcawodu.github.io/portfolio/impact',
        resourceType: 'Document',
        targetUrl: TARGET_URL,
      }).disposition,
      'ignore-spa-fallback',
    );
    assert.equal(isSameOriginUrl('not a valid url', TARGET_URL), true);
  });
});

import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { collectGlobalSmokeFailures } from '../verify-live-origin.ts';

describe('verify-live-origin', () => {
  it('collects desktop nav-link, console, page, and HTTP >=400 failures cleanly', () => {
    const failures: string[] = [];
    collectGlobalSmokeFailures(
      failures,
      { len: 10, overflow: 0, navLinks: 2, svgLeaks: [], htmlEscapes: [], stuckOpacity: [] },
      ['console err'],
      ['page err'],
      ['https://bradleyawodu.com/missing.js -> 404'],
    );

    assert.equal(failures.length, 4);
    assert.match(failures[0] ?? '', /Expected >=3 nav links/);
    assert.match(failures[1] ?? '', /Console errors/);
    assert.match(failures[2] ?? '', /Page errors/);
    assert.match(failures[3] ?? '', /HTTP >=400 assets/);
  });

  it('records zero failures when desktop smoke telemetry is clean', () => {
    const failures: string[] = [];
    collectGlobalSmokeFailures(
      failures,
      { len: 20, overflow: 0, navLinks: 6, svgLeaks: [], htmlEscapes: [], stuckOpacity: [] },
      [],
      [],
      [],
    );

    assert.deepEqual(failures, []);
  });
});

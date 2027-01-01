import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { describe, it } from 'node:test';

import {
  discoverWorkspacePackages,
  pullOpenClientCustomElementCount,
  pullUpstreamRfcMetrics,
} from '../upstreamEcosystemSources.ts';

describe('upstreamEcosystemSources', () => {
  it('pulls upstream RFC metrics, custom element counts, and workspace packages from local directories', async () => {
    const tmp = await fs.mkdtemp(path.join(os.tmpdir(), 'port-upsrc-'));
    try {
      const rfcDir = path.join(tmp, 'rfc');
      await fs.mkdir(path.join(rfcDir, 'rules'), { recursive: true });
      await fs.mkdir(path.join(rfcDir, 'docs', 'post-mortems'), { recursive: true });
      await fs.writeFile(
        path.join(rfcDir, 'rules', 'rfc-manifest.json'),
        JSON.stringify({ version: 'v2.49', rules: [{ rfc: 'RFC-001' }, { rfc: 'RFC-004' }] }),
        'utf8',
      );
      await fs.writeFile(path.join(rfcDir, 'docs', 'post-mortems', 'PM-001.md'), '# PM', 'utf8');
      const metrics = await pullUpstreamRfcMetrics(rfcDir);
      assert.equal(metrics?.activeRfcCount, 2);
      assert.equal(metrics?.executableRuleCount, 2);
      assert.equal(metrics?.latestManifestVersion, 'v2.49');

      const owcDir = path.join(tmp, 'owc');
      await fs.mkdir(path.join(owcDir, 'packages', 'ui-tokens', 'src'), { recursive: true });
      await fs.mkdir(path.join(owcDir, 'packages', 'core'), { recursive: true });
      await fs.writeFile(
        path.join(owcDir, 'packages', 'ui-tokens', 'src', 'sbcTags.ts'),
        "export const SBC_TAGS = Object.freeze({ VIDEO_PLAYER: 'sbc-video-player', SIDE_NAV: 'sbc-side-nav', PERSONA_LENS: 'sbc-persona-lens' } as const);\n",
        'utf8',
      );
      await fs.writeFile(
        path.join(owcDir, 'package.json'),
        JSON.stringify({ name: 'shared-browser-client-components', version: '1.0.0', description: 'UI' }),
        'utf8',
      );
      await fs.writeFile(
        path.join(owcDir, 'packages', 'core', 'package.json'),
        JSON.stringify({ name: '@openwebclient/core', version: '0.1.0', description: 'Core' }),
        'utf8',
      );

      assert.equal(await pullOpenClientCustomElementCount(owcDir), 3);

      // Also verify object-key style inside SBC_TAGS is supported.
      await fs.writeFile(
        path.join(owcDir, 'packages', 'ui-tokens', 'src', 'sbcTags.ts'),
        "export const SBC_TAGS = Object.freeze({ 'sbc-video-player': 1, 'sbc-side-nav': 2 });\n",
        'utf8',
      );
      assert.equal(await pullOpenClientCustomElementCount(owcDir), 2);
      const pkgs = await discoverWorkspacePackages(owcDir, true);
      assert.equal(pkgs.length, 2);
      assert.deepEqual(await discoverWorkspacePackages('', false), []);
    } finally {
      await fs.rm(tmp, { recursive: true, force: true });
    }
  });
});

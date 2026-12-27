#!/usr/bin/env node
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { syncPackagesFile, syncStatsFile } from './syncEcosystemFiles.ts';

/** Runs ecosystem package and RFC stats synchronization or `--check` drift detection. */
export async function runSyncEcosystemManifest(argv: readonly string[] = process.argv.slice(2)): Promise<{
  checkOnly: boolean;
  drifted: string[];
}> {
  const checkOnly = argv.includes('--check');
  const drifted = [...(await syncPackagesFile(checkOnly)), ...(await syncStatsFile(checkOnly))];
  return { checkOnly, drifted };
}

const isDirectRun = Boolean(process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url));
if (isDirectRun) {
  runSyncEcosystemManifest()
    .then(({ checkOnly, drifted }) => {
      if (drifted.length === 0) {
        console.log('Ecosystem packages and RFC stats are up to date.');
        return;
      }

      if (checkOnly) {
        console.error(`Stale ecosystem metadata detected:\n${drifted.map((d) => `  - ${d}`).join('\n')}`);
        process.exit(1);
      }

      console.log(`Synchronized ${drifted.length} ecosystem metadata item(s):\n${drifted.join('\n')}`);
    })
    .catch((err: unknown) => {
      console.error(err instanceof Error ? err.message : String(err));
      process.exit(1);
    });
}

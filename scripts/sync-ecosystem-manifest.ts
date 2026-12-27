#!/usr/bin/env node
import { syncPackagesFile, syncStatsFile } from './syncEcosystemFiles.ts';

async function main(): Promise<void> {
  const checkOnly = process.argv.includes('--check');
  const drifted = [...(await syncPackagesFile(checkOnly)), ...(await syncStatsFile(checkOnly))];

  if (drifted.length === 0) {
    console.log('Ecosystem packages and RFC stats are up to date.');
    return;
  }

  if (checkOnly) {
    console.error(`Stale ecosystem metadata detected:\n${drifted.map((d) => `  - ${d}`).join('\n')}`);
    process.exit(1);
  }

  console.log(`Synchronized ${drifted.length} ecosystem metadata item(s):\n${drifted.join('\n')}`);
}

main().catch((err: unknown) => {
  console.error(err instanceof Error ? err.message : String(err));
  process.exit(1);
});

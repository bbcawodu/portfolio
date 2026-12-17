import { execFile } from 'node:child_process';
import { createHash } from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';

import { stampVersionManifest } from '@build-once-spa/deploy-cli';
import { createViteRuntimeBootstrapScript } from '@build-once-spa/vite';

const execFileAsync = promisify(execFile);
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, '..');
const DIST_DIR = path.join(REPO_ROOT, 'dist');
const ASSETS_DIR = path.join(DIST_DIR, 'assets');

async function buildPortfolioSite() {
  await fs.rm(DIST_DIR, { recursive: true, force: true });
  await fs.mkdir(ASSETS_DIR, { recursive: true });

  const rolldownBin = path.join(REPO_ROOT, 'node_modules', '.bin', 'rolldown');
  const tempBundle = path.join(ASSETS_DIR, 'portfolio.js');

  await execFileAsync(rolldownBin, [
    path.join(REPO_ROOT, 'dist-lib', 'main.js'),
    '-o', tempBundle,
    '-f', 'esm',
    '-p', 'browser',
    '-m',
  ]);

  const bytes = await fs.readFile(tempBundle);
  const hash = createHash('sha256').update(bytes).digest('hex').slice(0, 8);
  const hashedRelPath = `assets/portfolio.${hash}.js`;

  await fs.rename(tempBundle, path.join(DIST_DIR, hashedRelPath));

  const rawHtml = await fs.readFile(path.join(REPO_ROOT, 'public', 'index.html'), 'utf8');
  const bootstrapTag = `<script>${createViteRuntimeBootstrapScript()}</script>`;
  const html = rawHtml
    .replace('<!-- __BUILD_ONCE_BOOTSTRAP__ -->', bootstrapTag)
    .replace("'assets/portfolio.js'", `'${hashedRelPath}'`);

  await fs.writeFile(path.join(DIST_DIR, 'index.html'), html, 'utf8');
  await fs.writeFile(path.join(DIST_DIR, '.nojekyll'), '', 'utf8');

  await stampVersionManifest(DIST_DIR, {
    commitSha: process.env['GITHUB_SHA'] || 'local-dev-sha',
    ref: process.env['GITHUB_REF_NAME'] || 'main',
    appName: 'bbcawodu-portfolio',
  });

  console.log(`Built content-hashed portfolio (${hashedRelPath}) into ${DIST_DIR}`);
}

await buildPortfolioSite();

import { spawn } from 'node:child_process';
import fs from 'node:fs';
import fsp from 'node:fs/promises';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { DEFAULT_ROUTE_PATH, LEADING_SLASHES_RE, STATIC_ASSET_EXT_RE } from '#src/shared/config/index.js';

const MIME_TYPES: Readonly<Record<string, string>> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.pdf': 'application/pdf',
  '.txt': 'text/plain; charset=utf-8',
  '.woff2': 'font/woff2',
};

export const PORTFOLIO_QUALIFY_ROUTES = ['/', '/systems', '/skills', '/impact', '/tooling', '/packages'] as const;
export const PORTFOLIO_QUALIFY_VIEWPORTS = ['desktop-dark', 'desktop-light', 'mobile'] as const;

/** Resolves the deploy CLI binary from `DEPLOY_CLI_BIN`, local `node_modules`, or sibling platform checkout. */
export function resolveDeployCliBin(
  rootDir: string,
  env: NodeJS.ProcessEnv = process.env,
  existsSync: (p: string) => boolean = fs.existsSync,
): string {
  const fromEnv = env['DEPLOY_CLI_BIN']?.trim();
  if (fromEnv) {
    if (!existsSync(fromEnv)) throw new Error(`DEPLOY_CLI_BIN does not exist: ${fromEnv}`);
    return fromEnv;
  }

  const candidates = [
    path.join(rootDir, 'node_modules', '.bin', 'build-once-spa'),
    path.resolve(rootDir, '..', 'build-once-spa-platform', 'packages', 'deploy-cli', 'bin', 'cli.mjs'),
  ];
  const found = candidates.find((candidate) => existsSync(candidate));
  if (!found) throw new Error(`Unable to locate deploy CLI binary. Checked: ${candidates.join(', ')}.`);

  return found;
}

/** Builds CLI arguments for `build-once-deploy qualify`. */
export function buildQualifyArgs(url: string, distDir: string, extraArgs: ReadonlyArray<string> = []): string[] {
  return [
    'qualify', '--url', url, '--routes', PORTFOLIO_QUALIFY_ROUTES.join(','),
    '--viewports', PORTFOLIO_QUALIFY_VIEWPORTS.join(','), '--dist-dir', distDir, ...extraArgs,
  ];
}

function isStaticAssetRequest(relPath: string): boolean {
  return relPath.startsWith('assets/') || relPath.startsWith('previews/') || STATIC_ASSET_EXT_RE.test(relPath);
}

/** Serves a built `dist/` directory over HTTP with SPA `index.html` fallback for non-asset routes. */
export async function startSpaFallbackServer(distDir: string): Promise<{ url: string; close: () => Promise<void> }> {
  const resolvedDist = path.resolve(distDir);
  const server = http.createServer(async (req, res) => {
    const relPath = ((req.url || DEFAULT_ROUTE_PATH).split('?')[0] ?? DEFAULT_ROUTE_PATH).replace(LEADING_SLASHES_RE, '');
    const candidate = path.resolve(resolvedDist, relPath || 'index.html');

    if (!candidate.startsWith(resolvedDist)) {
      res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Forbidden');
      return;
    }

    if (fs.existsSync(candidate) && (await fsp.stat(candidate)).isFile()) {
      const ext = path.extname(candidate).toLowerCase();
      res.writeHead(200, { 'Content-Type': MIME_TYPES[ext] || 'application/octet-stream' });
      res.end(await fsp.readFile(candidate));
      return;
    }

    if (isStaticAssetRequest(relPath)) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Not found');
      return;
    }

    const indexPath = path.join(resolvedDist, 'index.html');
    if (!fs.existsSync(indexPath)) {
      res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Missing dist/index.html — run npm run build first.');
      return;
    }

    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end(await fsp.readFile(indexPath));
  });

  await new Promise<void>((resolve, reject) => {
    server.once('error', reject);
    server.listen(0, '127.0.0.1', () => resolve());
  });

  const addr = server.address();
  if (!addr || typeof addr === 'string') {
    server.close();
    throw new Error('Expected TCP address from local SPA fallback server.');
  }

  return {
    url: `http://127.0.0.1:${addr.port}`,
    close: () => new Promise<void>((resolve, reject) => server.close((err) => (err ? reject(err) : resolve()))),
  };
}

/** Runs `qualify` against a temporary local SPA-fallback server and forwards exit code. */
export async function runPortfolioQualify(rootDir: string, extraArgs: ReadonlyArray<string> = []): Promise<number> {
  const cliBin = resolveDeployCliBin(rootDir);
  const distDir = path.join(rootDir, 'dist');
  const server = await startSpaFallbackServer(distDir);

  try {
    const args = buildQualifyArgs(server.url, distDir, extraArgs);
    const isJsEntry = cliBin.endsWith('.mjs') || cliBin.endsWith('.js');

    return await new Promise<number>((resolve, reject) => {
      const child = spawn(isJsEntry ? process.execPath : cliBin, isJsEntry ? [cliBin, ...args] : args, {
        cwd: rootDir,
        stdio: 'inherit',
        env: process.env,
      });
      child.once('error', reject);
      child.once('close', (code) => resolve(code ?? 1));
    });
  } finally {
    await server.close();
  }
}

const isDirectExecution = process.argv[1] !== undefined && path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url));
if (isDirectExecution) {
  const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
  process.exitCode = await runPortfolioQualify(rootDir, process.argv.slice(2));
}

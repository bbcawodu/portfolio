import { spawn } from 'node:child_process';
import fs from 'node:fs';
import fsp from 'node:fs/promises';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { DEFAULT_ROUTE_PATH, LEADING_SLASHES_RE, PORTFOLIO_ROUTE_MAP, STATIC_ASSET_EXT_RE } from '#src/shared/config/index.js';

const TEXT_PLAIN_UTF8 = 'text/plain; charset=utf-8';
const TEXT_HTML_UTF8 = 'text/html; charset=utf-8';
const OCTET_STREAM = 'application/octet-stream';

const MIME_TYPES: Readonly<Record<string, string>> = Object.freeze({
  '.html': TEXT_HTML_UTF8, '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8', '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml',
  '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp',
  '.pdf': 'application/pdf', '.txt': TEXT_PLAIN_UTF8, '.woff2': 'font/woff2',
});

const QUALIFY_FLAG = Object.freeze({
  command: 'qualify', url: '--url', routes: '--routes', viewports: '--viewports', distDir: '--dist-dir',
} as const);

const ASSET_PREFIXES = Object.freeze(['assets/', 'previews/'] as const);
const SPA_INDEX_FILE = 'index.html';
const DEPLOY_CLI_BIN_ENV = 'DEPLOY_CLI_BIN';
const LOCALHOST_IP = '127.0.0.1';

export const PORTFOLIO_QUALIFY_ROUTES = Object.freeze([
  PORTFOLIO_ROUTE_MAP.home, PORTFOLIO_ROUTE_MAP.systems, PORTFOLIO_ROUTE_MAP.skills,
  PORTFOLIO_ROUTE_MAP.impact, PORTFOLIO_ROUTE_MAP.tooling, PORTFOLIO_ROUTE_MAP.packages,
] as const);

export const PORTFOLIO_QUALIFY_VIEWPORTS = Object.freeze(['desktop-dark', 'desktop-light', 'mobile'] as const);

/** Resolves the deploy CLI binary from `DEPLOY_CLI_BIN`, local `node_modules`, or sibling platform checkout. */
export function resolveDeployCliBin(
  rootDir: string,
  env: NodeJS.ProcessEnv = process.env,
  existsSync: (p: string) => boolean = fs.existsSync,
): string {
  const fromEnv = env[DEPLOY_CLI_BIN_ENV]?.trim();
  if (fromEnv) {
    if (!existsSync(fromEnv)) throw new Error(`${DEPLOY_CLI_BIN_ENV} does not exist: ${fromEnv}`);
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
    QUALIFY_FLAG.command,
    QUALIFY_FLAG.url, url,
    QUALIFY_FLAG.routes, PORTFOLIO_QUALIFY_ROUTES.join(','),
    QUALIFY_FLAG.viewports, PORTFOLIO_QUALIFY_VIEWPORTS.join(','),
    QUALIFY_FLAG.distDir, distDir,
    ...extraArgs,
  ];
}

function isStaticAssetRequest(relPath: string): boolean {
  return ASSET_PREFIXES.some((prefix) => relPath.startsWith(prefix)) || STATIC_ASSET_EXT_RE.test(relPath);
}

function sendResponse(res: http.ServerResponse, status: number, contentType: string, body: string | Buffer): void {
  res.writeHead(status, { 'Content-Type': contentType });
  res.end(body);
}

/** Serves a built `dist/` directory over HTTP with SPA `index.html` fallback for non-asset routes. */
export async function startSpaFallbackServer(distDir: string): Promise<{ url: string; close: () => Promise<void> }> {
  const resolvedDist = path.resolve(distDir);
  const server = http.createServer(async (req, res) => {
    const relPath = ((req.url || DEFAULT_ROUTE_PATH).split('?')[0] ?? DEFAULT_ROUTE_PATH).replace(LEADING_SLASHES_RE, '');
    const candidate = path.resolve(resolvedDist, relPath || SPA_INDEX_FILE);

    if (!candidate.startsWith(resolvedDist)) { sendResponse(res, 403, TEXT_PLAIN_UTF8, 'Forbidden'); return; }
    if (fs.existsSync(candidate) && (await fsp.stat(candidate)).isFile()) {
      const ext = path.extname(candidate).toLowerCase();
      sendResponse(res, 200, MIME_TYPES[ext] || OCTET_STREAM, await fsp.readFile(candidate));
      return;
    }
    if (isStaticAssetRequest(relPath)) { sendResponse(res, 404, TEXT_PLAIN_UTF8, 'Not found'); return; }

    const indexPath = path.join(resolvedDist, SPA_INDEX_FILE);
    if (!fs.existsSync(indexPath)) {
      sendResponse(res, 500, TEXT_PLAIN_UTF8, 'Missing dist/index.html — run npm run build first.');
      return;
    }
    sendResponse(res, 200, TEXT_HTML_UTF8, await fsp.readFile(indexPath));
  });

  await new Promise<void>((resolve, reject) => {
    server.once('error', reject);
    server.listen(0, LOCALHOST_IP, () => resolve());
  });

  const addr = server.address();
  if (!addr || typeof addr === 'string') {
    server.close();
    throw new Error('Expected TCP address from local SPA fallback server.');
  }
  return {
    url: `http://${LOCALHOST_IP}:${addr.port}`,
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

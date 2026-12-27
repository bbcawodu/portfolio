import fs from 'node:fs';

/** Live site build provenance manifest returned by `/version.json`. */
export interface LiveVersionManifest {
  releaseId?: string;
  commitSha?: string;
}

/** DOM layout & containment audit summary for a single rendered route. */
export interface RouteAuditResult {
  len: number;
  overflow: number;
  navLinks: number;
  svgLeaks: string[];
  htmlEscapes: string[];
  stuckOpacity: string[];
}

/** Subset of a Chrome DevTools Protocol WebSocket payload handled during verification. */
export interface ParsedCdpMessage {
  id?: number;
  method?: string;
  errorMessage?: string;
  resultValue?: unknown;
  consoleType?: string;
  consoleText?: string;
  exceptionText?: string;
  requestId?: string;
  requestMethod?: string;
  responseStatus?: number;
  responseUrl?: string;
  responseType?: string;
}

/** Reads a CLI `--flag value` argument with a deterministic fallback. */
export function argValue(flag: string, fallback = ''): string {
  const idx = process.argv.indexOf(flag);
  const val = idx >= 0 ? process.argv[idx + 1] : undefined;
  return val ? val : fallback;
}

/** Parses a bounded integer CLI argument with minimum enforcement. */
export function numericArg(flag: string, fallback: number, min: number): number {
  const parsed = Number(argValue(flag, String(fallback)));
  return Number.isFinite(parsed) && parsed >= min ? Math.floor(parsed) : fallback;
}

/** Narrows an unknown value to a non-null plain object record. */
export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/** Locates an available Chrome or Chromium binary on macOS or Linux CI runners. */
export function findChromeBinary(): string {
  const paths = [
    process.env['CHROME_PATH'],
    '/usr/bin/google-chrome',
    '/usr/bin/chromium',
    '/usr/bin/chromium-browser',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  ].filter((p): p is string => Boolean(p));

  for (const p of paths) if (fs.existsSync(p)) return p;
  throw new Error('No Chrome/Chromium binary found for post-deploy regression');
}

/** Parses the remote `/version.json` payload without unsafe type assertions. */
export function parseVersionManifest(raw: unknown): LiveVersionManifest {
  if (!isRecord(raw)) return {};
  const manifest: LiveVersionManifest = {};
  if (typeof raw['releaseId'] === 'string') manifest.releaseId = raw['releaseId'];
  if (typeof raw['commitSha'] === 'string') manifest.commitSha = raw['commitSha'];
  return manifest;
}

/** Parses the CDP `/json/new` response descriptor for its WebSocket debugger URL. */
export function parseTargetWsUrl(raw: unknown): string {
  if (isRecord(raw) && typeof raw['webSocketDebuggerUrl'] === 'string') {
    return raw['webSocketDebuggerUrl'];
  }
  throw new Error('CDP /json/new did not return a valid webSocketDebuggerUrl');
}

function toStringArray(value: unknown): string[] {
  return Array.isArray(value) ? value.map((item) => String(item)) : [];
}

/** Parses an evaluated `LIVE_BOX_AUDIT_EXPR` result using explicit runtime type checks. */
export function parseRouteAuditResult(raw: unknown): RouteAuditResult | undefined {
  if (!isRecord(raw)) return undefined;
  return {
    len: typeof raw['len'] === 'number' ? raw['len'] : 0,
    overflow: typeof raw['overflow'] === 'number' ? raw['overflow'] : 0,
    navLinks: typeof raw['navLinks'] === 'number' ? raw['navLinks'] : 0,
    svgLeaks: toStringArray(raw['svgLeaks']),
    htmlEscapes: toStringArray(raw['htmlEscapes']),
    stuckOpacity: toStringArray(raw['stuckOpacity']),
  };
}

/** Parses an incoming CDP message frame without unvalidated `as` casts. */
export function parseCdpMessage(rawText: string): ParsedCdpMessage {
  const parsed: unknown = JSON.parse(rawText);
  if (!isRecord(parsed)) return {};

  const msg: ParsedCdpMessage = {};
  if (typeof parsed['id'] === 'number') msg.id = parsed['id'];
  if (typeof parsed['method'] === 'string') msg.method = parsed['method'];

  const errObj = parsed['error'];
  if (isRecord(errObj) && typeof errObj['message'] === 'string') msg.errorMessage = errObj['message'];

  const resultObj = parsed['result'];
  if (isRecord(resultObj) && isRecord(resultObj['result'])) msg.resultValue = resultObj['result']['value'];

  const params = parsed['params'];
  if (!isRecord(params)) return msg;

  if (typeof params['type'] === 'string') {
    msg.consoleType = params['type'];
    msg.responseType = params['type'];
  }
  if (typeof params['requestId'] === 'string') msg.requestId = params['requestId'];

  if (Array.isArray(params['args'])) {
    msg.consoleText = params['args']
      .map((a) => (isRecord(a) ? String(a['value'] ?? a['description'] ?? '') : ''))
      .join(' ');
  }

  if (isRecord(params['exceptionDetails']) && typeof params['exceptionDetails']['text'] === 'string') {
    msg.exceptionText = params['exceptionDetails']['text'];
  }

  if (isRecord(params['request']) && typeof params['request']['method'] === 'string') {
    msg.requestMethod = params['request']['method'];
  }

  if (isRecord(params['response'])) {
    if (typeof params['response']['status'] === 'number') msg.responseStatus = params['response']['status'];
    if (typeof params['response']['url'] === 'string') msg.responseUrl = params['response']['url'];
  }

  return msg;
}

import {
  LIVE_ORIGIN_JSON_FIELD,
  type LiveVersionManifest,
  type ParsedCdpMessage,
  type RouteAuditResult,
} from './verifyLiveOriginSchema.ts';

export {
  LIVE_ORIGIN_JSON_FIELD,
  type LiveVersionManifest,
  type ParsedCdpMessage,
  type RouteAuditResult,
} from './verifyLiveOriginSchema.ts';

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

function strField(rec: Record<string, unknown>, key: string): string | undefined {
  const val = rec[key];
  return typeof val === 'string' ? val : undefined;
}

function numField(rec: Record<string, unknown>, key: string): number | undefined {
  const val = rec[key];
  return typeof val === 'number' ? val : undefined;
}

function toStringArray(value: unknown): string[] {
  return Array.isArray(value) ? value.map((item) => String(item)) : [];
}

/** Parses the remote `/version.json` payload without unsafe type assertions. */
export function parseVersionManifest(raw: unknown): LiveVersionManifest {
  if (!isRecord(raw)) return {};
  const releaseId = strField(raw, LIVE_ORIGIN_JSON_FIELD.releaseId);
  const commitSha = strField(raw, LIVE_ORIGIN_JSON_FIELD.commitSha);
  return {
    ...(releaseId !== undefined ? { releaseId } : {}),
    ...(commitSha !== undefined ? { commitSha } : {}),
  };
}

/** Parses the CDP `/json/new` response descriptor for its WebSocket debugger URL. */
export function parseTargetWsUrl(raw: unknown): string {
  const url = isRecord(raw) ? strField(raw, LIVE_ORIGIN_JSON_FIELD.webSocketDebuggerUrl) : undefined;
  if (url !== undefined) return url;
  throw new Error(`CDP /json/new did not return a valid ${LIVE_ORIGIN_JSON_FIELD.webSocketDebuggerUrl}`);
}

/** Parses an evaluated `LIVE_BOX_AUDIT_EXPR` result using explicit runtime type checks. */
export function parseRouteAuditResult(raw: unknown): RouteAuditResult | undefined {
  if (!isRecord(raw)) return undefined;
  return {
    len: numField(raw, LIVE_ORIGIN_JSON_FIELD.len) ?? 0,
    overflow: numField(raw, LIVE_ORIGIN_JSON_FIELD.overflow) ?? 0,
    navLinks: numField(raw, LIVE_ORIGIN_JSON_FIELD.navLinks) ?? 0,
    svgLeaks: toStringArray(raw[LIVE_ORIGIN_JSON_FIELD.svgLeaks]),
    htmlEscapes: toStringArray(raw[LIVE_ORIGIN_JSON_FIELD.htmlEscapes]),
    stuckOpacity: toStringArray(raw[LIVE_ORIGIN_JSON_FIELD.stuckOpacity]),
  };
}

/** Parses an incoming CDP message frame without unvalidated `as` casts. */
export function parseCdpMessage(rawText: string): ParsedCdpMessage {
  const parsed: unknown = JSON.parse(rawText);
  if (!isRecord(parsed)) return {};

  const msg: ParsedCdpMessage = {};
  const id = numField(parsed, LIVE_ORIGIN_JSON_FIELD.id);
  const method = strField(parsed, LIVE_ORIGIN_JSON_FIELD.method);
  if (id !== undefined) msg.id = id;
  if (method !== undefined) msg.method = method;

  const errObj = parsed[LIVE_ORIGIN_JSON_FIELD.error];
  const errMsg = isRecord(errObj) ? strField(errObj, LIVE_ORIGIN_JSON_FIELD.message) : undefined;
  if (errMsg !== undefined) msg.errorMessage = errMsg;

  const resultObj = parsed[LIVE_ORIGIN_JSON_FIELD.result];
  const innerResult = isRecord(resultObj) ? resultObj[LIVE_ORIGIN_JSON_FIELD.result] : undefined;
  if (isRecord(innerResult)) msg.resultValue = innerResult[LIVE_ORIGIN_JSON_FIELD.value];

  const params = parsed[LIVE_ORIGIN_JSON_FIELD.params];
  if (!isRecord(params)) return msg;

  const paramType = strField(params, LIVE_ORIGIN_JSON_FIELD.type);
  if (paramType !== undefined) {
    msg.consoleType = paramType;
    msg.responseType = paramType;
  }
  const requestId = strField(params, LIVE_ORIGIN_JSON_FIELD.requestId);
  if (requestId !== undefined) msg.requestId = requestId;

  const rawArgs = params[LIVE_ORIGIN_JSON_FIELD.args];
  if (Array.isArray(rawArgs)) {
    msg.consoleText = rawArgs
      .map((a) => (isRecord(a) ? String(a[LIVE_ORIGIN_JSON_FIELD.value] ?? a[LIVE_ORIGIN_JSON_FIELD.description] ?? '') : ''))
      .join(' ');
  }

  const ex = params[LIVE_ORIGIN_JSON_FIELD.exceptionDetails];
  const exText = isRecord(ex) ? strField(ex, LIVE_ORIGIN_JSON_FIELD.text) : undefined;
  if (exText !== undefined) msg.exceptionText = exText;

  const req = params[LIVE_ORIGIN_JSON_FIELD.request];
  const reqMethod = isRecord(req) ? strField(req, LIVE_ORIGIN_JSON_FIELD.method) : undefined;
  if (reqMethod !== undefined) msg.requestMethod = reqMethod;

  const res = params[LIVE_ORIGIN_JSON_FIELD.response];
  if (isRecord(res)) {
    const status = numField(res, LIVE_ORIGIN_JSON_FIELD.status);
    const url = strField(res, LIVE_ORIGIN_JSON_FIELD.url);
    if (status !== undefined) msg.responseStatus = status;
    if (url !== undefined) msg.responseUrl = url;
  }
  return msg;
}

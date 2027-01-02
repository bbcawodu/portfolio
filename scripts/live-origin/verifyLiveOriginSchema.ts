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

/** Frozen JSON field names for `/version.json`, route audits, and CDP WebSocket frames. */
export const LIVE_ORIGIN_JSON_FIELD = Object.freeze({
  releaseId: 'releaseId', commitSha: 'commitSha', webSocketDebuggerUrl: 'webSocketDebuggerUrl',
  len: 'len', overflow: 'overflow', navLinks: 'navLinks',
  svgLeaks: 'svgLeaks', htmlEscapes: 'htmlEscapes', stuckOpacity: 'stuckOpacity',
  id: 'id', method: 'method', error: 'error', message: 'message',
  result: 'result', value: 'value', params: 'params', type: 'type',
  requestId: 'requestId', args: 'args', description: 'description',
  exceptionDetails: 'exceptionDetails', text: 'text',
  request: 'request', response: 'response', status: 'status', url: 'url',
} as const);

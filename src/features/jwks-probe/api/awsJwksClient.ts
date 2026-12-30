import { createCorrelationId, toUserSafeError, UserSafeError } from '../../../shared/errors/index.ts';

/** Live verification snapshot returned by the deployed AWS Security Plane JWKS endpoint. */
export interface AwsJwksProbeResult {
  ok: boolean;
  endpoint: string;
  latencyMs: number;
  keyCount: number;
  kid?: string;
  alg?: string;
  crv?: string;
  kty?: string;
  errorMessage?: string;
  correlationId?: string;
  error?: UserSafeError;
}

/** Single JSON Web Key entry returned by an RFC 7517 JWKS endpoint or API Gateway envelope. */
export interface RawJwkEntry {
  kid?: string;
  alg?: string;
  crv?: string;
  kty?: string;
}

/** Supports both raw RFC 7517 `{ keys }` and API Gateway `{ code, type, data: { keys } }` envelopes. */
export interface RawJwksPayload {
  keys?: ReadonlyArray<RawJwkEntry>;
  data?: {
    keys?: ReadonlyArray<RawJwkEntry>;
  };
}

/** Default deployed Node.js 24 ARM64 AWS API Gateway JWKS endpoint (injectable for multi-cloud or local tests). */
export const DEFAULT_AWS_JWKS_URL =
  'https://dru0yryfj9.execute-api.us-east-1.amazonaws.com/.well-known/jwks.json';

/** Extracts active JWK entries from either raw RFC 7517 or `{ data: { keys } }` JSON envelopes. */
export function extractJwksKeys(body: RawJwksPayload | null | undefined): ReadonlyArray<RawJwkEntry> {
  if (!body) return [];
  const keys = body.keys ?? body.data?.keys;
  return Array.isArray(keys) ? keys : [];
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function toJwkEntry(value: unknown): RawJwkEntry | null {
  if (!isRecord(value)) return null;

  const entry: RawJwkEntry = {};
  if (typeof value['kid'] === 'string') entry.kid = value['kid'];
  if (typeof value['alg'] === 'string') entry.alg = value['alg'];
  if (typeof value['crv'] === 'string') entry.crv = value['crv'];
  if (typeof value['kty'] === 'string') entry.kty = value['kty'];

  return entry;
}

function parseRawJwksPayload(raw: unknown): RawJwksPayload {
  if (!isRecord(raw)) return {};

  const payload: RawJwksPayload = {};
  if (Array.isArray(raw['keys'])) {
    payload.keys = raw['keys'].map(toJwkEntry).filter((e): e is RawJwkEntry => e !== null);
  }

  const nested = raw['data'];
  if (isRecord(nested) && Array.isArray(nested['keys'])) {
    payload.data = {
      keys: nested['keys'].map(toJwkEntry).filter((e): e is RawJwkEntry => e !== null),
    };
  }

  return payload;
}

function jwksFail(
  endpoint: string,
  latencyMs: number,
  keyCount: number,
  error: UserSafeError,
): AwsJwksProbeResult {
  return {
    ok: false,
    endpoint,
    latencyMs,
    keyCount,
    errorMessage: error.userMessage,
    correlationId: error.correlationId,
    error,
  };
}

/** Queries the live AWS KMS-backed JWKS endpoint outside UI views (RFC-003 §2.6). */
export async function probeAwsJwksEndpoint(
  endpoint = DEFAULT_AWS_JWKS_URL,
): Promise<AwsJwksProbeResult> {
  const start = typeof performance !== 'undefined' ? performance.now() : Date.now();
  const elapsed = () => Math.max(1, Math.round((typeof performance !== 'undefined' ? performance.now() : Date.now()) - start));

  try {
    const res = await fetch(endpoint, { signal: AbortSignal.timeout(5000) });
    const latencyMs = elapsed();
    if (!res.ok) {
      return jwksFail(endpoint, latencyMs, 0, new UserSafeError({
        code: 'ERR-NET-HTTP',
        category: 'network',
        userMessage: `HTTP ${res.status}`,
        correlationId: createCorrelationId(),
        retryable: true,
      }));
    }

    const keys = extractJwksKeys(parseRawJwksPayload(await res.json()));
    const first = keys[0];
    if (!first?.kid) {
      return jwksFail(endpoint, latencyMs, keys.length, new UserSafeError({
        code: 'ERR-NET-001',
        category: 'network',
        userMessage: 'No active JWK returned',
        correlationId: createCorrelationId(),
        retryable: true,
      }));
    }

    return {
      ok: true,
      endpoint,
      latencyMs,
      keyCount: keys.length,
      kid: first.kid,
      ...(first.alg ? { alg: first.alg } : {}),
      ...(first.crv ? { crv: first.crv } : {}),
      ...(first.kty ? { kty: first.kty } : {}),
    };
  } catch (err: unknown) {
    return jwksFail(endpoint, elapsed(), 0, toUserSafeError(err));
  }
}

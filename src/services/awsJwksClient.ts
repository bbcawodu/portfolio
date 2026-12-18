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

/** Queries the live AWS KMS-backed JWKS endpoint outside UI views (RFC-003 §2.6). */
export async function probeAwsJwksEndpoint(
  endpoint = DEFAULT_AWS_JWKS_URL,
): Promise<AwsJwksProbeResult> {
  const start = typeof performance !== 'undefined' ? performance.now() : Date.now();

  try {
    const res = await fetch(endpoint, { signal: AbortSignal.timeout(5000) });
    const latencyMs = Math.max(
      1,
      Math.round((typeof performance !== 'undefined' ? performance.now() : Date.now()) - start),
    );

    if (!res.ok) {
      return { ok: false, endpoint, latencyMs, keyCount: 0, errorMessage: `HTTP ${res.status}` };
    }

    const body = (await res.json()) as RawJwksPayload;
    const keys = extractJwksKeys(body);
    const first = keys[0];

    return {
      ok: Boolean(first?.kid),
      endpoint,
      latencyMs,
      keyCount: keys.length,
      kid: first?.kid,
      alg: first?.alg,
      crv: first?.crv,
      kty: first?.kty,
      errorMessage: first?.kid ? undefined : 'No active JWK returned',
    };
  } catch (err: unknown) {
    const latencyMs = Math.max(
      1,
      Math.round((typeof performance !== 'undefined' ? performance.now() : Date.now()) - start),
    );
    const msg = err instanceof Error ? err.message : 'Network unavailable';

    return { ok: false, endpoint, latencyMs, keyCount: 0, errorMessage: msg };
  }
}

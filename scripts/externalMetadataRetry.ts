/**
 * Bounded GET-only retry policy for transient external metadata failures using capped
 * exponential backoff with jitter; retries never run unboundedly.
 */

/** Event emitted before each bounded retry probe. */
export interface ExternalMetadataRetryEvent {
  readonly url: string;
  readonly method: string;
  readonly attempt: number;
  readonly maxRetries: number;
  readonly delayMs: number;
  readonly previousStatus?: number;
  readonly previousError?: string;
}

/** Options for transient external metadata retry classification. */
export interface ExternalMetadataRetryOptions {
  readonly url: string;
  readonly method: string;
  readonly initialStatus: number;
  readonly maxRetries?: number;
  readonly baseDelayMs?: number;
  readonly maxDelayMs?: number;
  readonly jitterRatio?: number;
  readonly timeoutMs?: number;
  readonly fetchFn?: typeof fetch;
  readonly sleepFn?: (delayMs: number) => Promise<void>;
  readonly randomFn?: () => number;
  readonly onRetry?: (event: ExternalMetadataRetryEvent) => void;
}

/** Outcome of bounded retry handling for one external metadata failure. */
export interface ExternalMetadataRetryResult {
  readonly recovered: boolean;
  readonly retries: number;
  readonly lastStatus?: number;
  readonly failureReason?: string;
}

const MAX_RETRIES_CEILING = 5;
const DEFAULT_MAX_RETRIES = 3;
const DEFAULT_BASE_DELAY_MS = 500;
const DEFAULT_MAX_DELAY_MS = 4000;
const DEFAULT_JITTER_RATIO = 0.25;
const DEFAULT_TIMEOUT_MS = 5000;

const sleep = (ms: number): Promise<void> => new Promise((resolve) => setTimeout(resolve, ms));

function boundedInt(value: number | undefined, fallback: number, min: number, max: number): number {
  if (value === undefined || !Number.isFinite(value)) return fallback;
  return Math.min(max, Math.max(min, Math.floor(value)));
}

function jitteredDelay(baseDelayMs: number, maxDelayMs: number, attempt: number, jitterRatio: number, randomFn: () => number): number {
  const raw = Math.min(maxDelayMs, baseDelayMs * 2 ** (attempt - 1));
  const random = Math.min(1, Math.max(0, randomFn()));
  const jittered = Math.round(raw * (1 - jitterRatio + random * 2 * jitterRatio));
  return Math.min(maxDelayMs, Math.max(0, jittered));
}

async function probeOnce(fetchFn: typeof fetch, url: string, timeoutMs: number): Promise<{ status?: number; error?: string }> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetchFn(url, { method: 'GET', signal: controller.signal, cache: 'no-store' });
    await response.body?.cancel().catch(() => undefined);
    return { status: response.status };
  } catch (error: unknown) {
    return { error: error instanceof Error ? error.message : String(error) };
  } finally {
    clearTimeout(timer);
  }
}

/** Retries only transient 5xx GET failures with capped exponential backoff and jitter. */
export async function retryTransientExternalMetadata(options: ExternalMetadataRetryOptions): Promise<ExternalMetadataRetryResult> {
  const method = options.method.toUpperCase();
  if (method !== 'GET') {
    const reason = `external metadata ${method || 'UNKNOWN'} HTTP ${options.initialStatus} is not retried (GET only)`;
    return { recovered: false, retries: 0, failureReason: reason };
  }

  if (options.initialStatus < 500 || options.initialStatus > 599) {
    const reason = `external metadata HTTP ${options.initialStatus} is not a retryable 5xx response`;
    return { recovered: false, retries: 0, failureReason: reason };
  }

  const maxRetries = boundedInt(options.maxRetries, DEFAULT_MAX_RETRIES, 0, MAX_RETRIES_CEILING);
  const baseDelayMs = boundedInt(options.baseDelayMs, DEFAULT_BASE_DELAY_MS, 0, DEFAULT_MAX_DELAY_MS);
  const maxDelayMs = boundedInt(options.maxDelayMs, DEFAULT_MAX_DELAY_MS, baseDelayMs, DEFAULT_MAX_DELAY_MS);
  const jitterRatio = Math.min(1, Math.max(0, options.jitterRatio ?? DEFAULT_JITTER_RATIO));

  const timeoutMs = boundedInt(options.timeoutMs, DEFAULT_TIMEOUT_MS, 1, 30000);
  const fetchFn = options.fetchFn ?? fetch;
  const sleepFn = options.sleepFn ?? sleep;
  const randomFn = options.randomFn ?? Math.random;

  let previousStatus: number | undefined = options.initialStatus;
  let previousError: string | undefined;

  for (let attempt = 1; attempt <= maxRetries; attempt += 1) {
    const delayMs = jitteredDelay(baseDelayMs, maxDelayMs, attempt, jitterRatio, randomFn);
    options.onRetry?.({
      url: options.url,
      method,
      attempt,
      maxRetries,
      delayMs,
      ...(previousStatus !== undefined ? { previousStatus } : {}),
      ...(previousError !== undefined ? { previousError } : {}),
    });
    await sleepFn(delayMs);

    const probe = await probeOnce(fetchFn, options.url, timeoutMs);
    if (probe.status !== undefined) {
      if (probe.status >= 200 && probe.status < 300) {
        return { recovered: true, retries: attempt, lastStatus: probe.status };
      }

      previousStatus = probe.status;
      previousError = undefined;
      if (probe.status < 500 || probe.status > 599) {
        return {
          recovered: false,
          retries: attempt,
          lastStatus: probe.status,
          failureReason: `external metadata HTTP ${probe.status} is not a retryable 5xx response`,
        };
      }
      continue;
    }

    previousStatus = undefined;
    previousError = probe.error ?? 'fetch failed';
  }

  const lastDetail = previousError ?? `HTTP ${previousStatus ?? options.initialStatus}`;
  return {
    recovered: false,
    retries: maxRetries,
    ...(previousStatus !== undefined ? { lastStatus: previousStatus } : {}),
    failureReason: `persistent external metadata failure after ${maxRetries} GET retries: ${lastDetail}`,
  };
}

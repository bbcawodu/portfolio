/**
 * CDP network failure tracker for post-deploy live-origin verification.
 * Keeps same-origin product failures hard while external metadata gets bounded retries.
 */
import {
  retryTransientExternalMetadata,
  type ExternalMetadataRetryOptions,
  type ExternalMetadataRetryResult,
} from './externalMetadataRetry.ts';
import { classifyLiveResponse } from './liveOriginResponsePolicy.ts';

/** External metadata failure captured from a CDP network response. */
export interface ExternalMetadataFailure {
  readonly url: string;
  readonly method: string;
  readonly status: number;
}

/** Transparent retry outcome for one unique external metadata failure. */
export interface ExternalMetadataOutcome extends ExternalMetadataRetryResult {
  readonly url: string;
  readonly method: string;
  readonly initialStatus: number;
}

/** Options for resolving captured external metadata failures. */
export type ResolveExternalMetadataOptions = Omit<
  ExternalMetadataRetryOptions,
  'url' | 'method' | 'initialStatus'
>;

/** Tracks CDP network requests/responses and classifies failures without weakening product checks. */
export class LiveOriginNetworkTracker {
  private readonly targetUrl: string;
  private readonly requestMethods = new Map<string, string>();
  private readonly externalFailures = new Map<string, ExternalMetadataFailure>();

  /** Hard failures that must always fail the live-origin gate (same-origin assets and malformed URLs). */
  readonly hardFailures: string[] = [];

  constructor(targetUrl: string) {
    this.targetUrl = targetUrl;
  }

  /** Records the HTTP method for a CDP request so retries are strictly GET-only. */
  recordRequest(requestId: string | undefined, method: string | undefined): void {
    if (requestId && method) this.requestMethods.set(requestId, method.toUpperCase());
  }

  /** Classifies one CDP response; same-origin and malformed failures stay hard failures. */
  recordResponse(
    requestId: string | undefined,
    status: number | undefined,
    url: string | undefined,
    resourceType: string | undefined,
  ): void {
    if (!status || status < 400) return;

    const responseUrl = String(url ?? '');
    const classification = classifyLiveResponse({
      status,
      url: responseUrl,
      resourceType: String(resourceType ?? ''),
      targetUrl: this.targetUrl,
    });

    if (classification.disposition === 'same-origin-hard-fail') {
      this.hardFailures.push(`${status} ${responseUrl}`);
      return;
    }
    if (classification.disposition !== 'external-metadata') return;

    const method = this.requestMethods.get(requestId ?? '') ?? 'UNKNOWN';
    const key = `${method} ${responseUrl}`;
    if (!this.externalFailures.has(key)) {
      this.externalFailures.set(key, { url: responseUrl, method, status });
    }
  }

  /** Runs bounded GET-only retries for unique external metadata failures and returns transparent outcomes. */
  async resolveExternalMetadata(
    options: ResolveExternalMetadataOptions = {},
  ): Promise<ExternalMetadataOutcome[]> {
    const outcomes: ExternalMetadataOutcome[] = [];
    for (const failure of this.externalFailures.values()) {
      const result = await retryTransientExternalMetadata({
        url: failure.url,
        method: failure.method,
        initialStatus: failure.status,
        ...options,
      });
      outcomes.push({
        ...result,
        url: failure.url,
        method: failure.method,
        initialStatus: failure.status,
      });
    }
    return outcomes;
  }
}

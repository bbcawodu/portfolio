/**
 * Response classification for post-deploy live-origin verification.
 * Same-origin product failures stay hard failures; external metadata is handled separately.
 */

import {
  FAVICON_404_URL_RE,
  FILE_EXTENSION_SUFFIX_RE,
  HTTP_PROTOCOL_RE,
} from '#src/shared/config/index.js';

/** Classification of a live-origin HTTP response observed via CDP. */
export type LiveResponseDisposition =
  | 'ok'
  | 'ignore-favicon'
  | 'ignore-spa-fallback'
  | 'same-origin-hard-fail'
  | 'external-metadata';

/** Inputs used to classify a CDP Network.responseReceived status. */
export interface LiveResponseClassificationInput {
  readonly status: number;
  readonly url: string;
  readonly resourceType: string;
  readonly targetUrl: string;
}

/** Classification result retaining same-origin context for diagnostics. */
export interface LiveResponseClassification {
  readonly disposition: LiveResponseDisposition;
  readonly sameOrigin: boolean;
}

/** Returns true when `url` shares an HTTP(S) origin with `targetUrl`; invalid URLs fail closed. */
export function isSameOriginUrl(url: string, targetUrl: string): boolean {
  try {
    const target = new URL(targetUrl);
    const candidate = new URL(url);
    if (!HTTP_PROTOCOL_RE.test(target.protocol)) return true;
    return candidate.origin === target.origin;
  } catch {
    return true;
  }
}

function isGitHubPagesSpaFallbackDoc(
  status: number,
  resourceType: string,
  url: string,
  targetUrl: string,
): boolean {
  if (status !== 404 || resourceType !== 'Document') return false;

  const cleanUrl = url.split('?')[0]?.split('#')[0] ?? '';
  if (!cleanUrl || cleanUrl === targetUrl || `${cleanUrl}/` === targetUrl) return false;

  return !FILE_EXTENSION_SUFFIX_RE.test(cleanUrl);
}

/** Classifies HTTP responses so only external metadata may enter bounded retry handling. */
export function classifyLiveResponse(
  input: LiveResponseClassificationInput,
): LiveResponseClassification {
  const sameOrigin = isSameOriginUrl(input.url, input.targetUrl);
  if (input.status < 400) return { disposition: 'ok', sameOrigin };

  const isFavicon404 = input.status === 404 && FAVICON_404_URL_RE.test(input.url);
  if (isFavicon404) return { disposition: 'ignore-favicon', sameOrigin };

  if (isGitHubPagesSpaFallbackDoc(input.status, input.resourceType, input.url, input.targetUrl)) {
    return { disposition: 'ignore-spa-fallback', sameOrigin };
  }

  if (sameOrigin) return { disposition: 'same-origin-hard-fail', sameOrigin };

  return { disposition: 'external-metadata', sameOrigin };
}

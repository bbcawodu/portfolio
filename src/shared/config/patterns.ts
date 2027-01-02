/**
 * Stateless domain regex patterns shared across `src/` and `scripts/`.
 * None of these patterns use `/g` or `/y` flags, avoiding mutable `lastIndex` state.
 */

/** Matches HTTP or HTTPS URL protocols (`http:` or `https:`). */
export const HTTP_PROTOCOL_RE = /^https?:$/;

/** Matches one or more leading forward slashes on a URL pathname. */
export const LEADING_SLASHES_RE = /^\/+/;

/** Matches static asset file extensions served directly without SPA fallback. */
export const STATIC_ASSET_EXT_RE = /\.(js|mjs|json|css|svg|png|jpe?g|webp|pdf|txt|woff2|ico|map)$/i;

/** Matches timeout or abort keywords in raw error messages. */
export const TIMEOUT_OR_ABORT_RE = /\b(timeout|aborted)\b/i;

/** Matches `/favicon.ico` requests (with optional query string) for 404 ignore policy. */
export const FAVICON_404_URL_RE = /\/favicon\.ico(?:$|\?)/i;

/** Matches a 2-to-5 character alphanumeric file extension at the end of a URL path. */
export const FILE_EXTENSION_SUFFIX_RE = /\.[a-z0-9]{2,5}$/i;

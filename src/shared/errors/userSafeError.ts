import type { ErrorScreenInfo } from '@openwebclient/ui-chrome';

/** User-safe error codes surfaced by portfolio network probes and route-level error boundaries. */
export type UserSafeErrorCode =
  | 'ERR-NET-001'
  | 'ERR-NET-TIMEOUT'
  | 'ERR-NET-HTTP'
  | 'ERR-ROUTE-404'
  | 'ERR-GENERIC';

/** High-level error category aligned with `<sbc-error-screen>` recovery actions. */
export type UserSafeErrorCategory = 'network' | 'route' | 'unknown';

/** Options for constructing a `UserSafeError` with an explicit diagnostic correlation ID. */
export interface UserSafeErrorOptions {
  readonly code: UserSafeErrorCode;
  readonly category: UserSafeErrorCategory;
  readonly userMessage: string;
  readonly correlationId?: string;
  readonly retryable?: boolean;
  readonly cause?: unknown;
}

/** Generates a compact, log-safe diagnostic correlation ID (`pf-<time>-<rand>`). */
export function createCorrelationId(): string {
  const ts = Date.now().toString(36);
  const rand = Math.floor(Math.random() * 0xffff).toString(36).padStart(3, '0');
  return `pf-${ts}-${rand}`;
}

/** Contract-compatible user-safe error carrying a diagnostic correlation ID and `<sbc-error-screen>` adapter. */
export class UserSafeError extends Error {
  readonly code: UserSafeErrorCode;
  readonly category: UserSafeErrorCategory;
  readonly userMessage: string;
  readonly correlationId: string;
  readonly retryable: boolean;

  constructor(options: UserSafeErrorOptions) {
    super(options.userMessage, options.cause !== undefined ? { cause: options.cause } : undefined);

    this.name = 'UserSafeError';
    this.code = options.code;
    this.category = options.category;
    this.userMessage = options.userMessage;
    this.correlationId = options.correlationId ?? createCorrelationId();
    this.retryable = options.retryable ?? true;
  }

  /** Converts this error into `<sbc-error-screen>` `ErrorScreenInfo` including the correlation ID. */
  toErrorScreenInfo(): ErrorScreenInfo {
    return {
      code: this.code,
      category: this.category,
      message: `${this.userMessage} (Ref: ${this.correlationId})`,
      retryable: this.retryable,
    };
  }
}

/** Type guard for `UserSafeError` instances. */
export function isUserSafeError(value: unknown): value is UserSafeError {
  return value instanceof UserSafeError;
}

/** Normalizes any thrown value or network failure into a `UserSafeError` with correlation ID. */
export function toUserSafeError(
  err: unknown,
  fallback: Partial<Omit<UserSafeErrorOptions, 'cause'>> = {},
): UserSafeError {
  if (isUserSafeError(err)) return err;
  const rawMessage = err instanceof Error ? err.message : String(err ?? '');
  const isTimeout =
    (err instanceof Error && (err.name === 'TimeoutError' || err.name === 'AbortError')) ||
    /\b(timeout|aborted)\b/i.test(rawMessage);
  const code: UserSafeErrorCode = fallback.code ?? (isTimeout ? 'ERR-NET-TIMEOUT' : 'ERR-NET-001');
  const category: UserSafeErrorCategory = fallback.category ?? 'network';
  const userMessage =
    fallback.userMessage ??
    (isTimeout ? 'Request timed out while contacting the live endpoint.' : rawMessage || 'Network request failed.');

  return new UserSafeError({
    code,
    category,
    userMessage,
    ...(fallback.correlationId ? { correlationId: fallback.correlationId } : {}),
    retryable: fallback.retryable ?? true,
    cause: err,
  });
}

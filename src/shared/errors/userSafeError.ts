import type { ErrorScreenInfo } from '@openwebclient/ui-chrome';
import { TIMEOUT_OR_ABORT_RE } from '../config/patterns.ts';
import {
  USER_SAFE_ERROR_CODE,
  USER_SAFE_ERROR_REGISTRY,
  type UserSafeErrorCategory,
  type UserSafeErrorCode,
} from './userSafeErrorRegistry.ts';

/** Options for constructing a `UserSafeError` with an explicit diagnostic correlation ID. */
export interface UserSafeErrorOptions {
  readonly code: UserSafeErrorCode;
  readonly category?: UserSafeErrorCategory;
  readonly userMessage?: string;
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
    const descriptor = USER_SAFE_ERROR_REGISTRY[options.code];
    const resolvedMessage = options.userMessage ?? descriptor.defaultMessage;
    super(resolvedMessage, options.cause !== undefined ? { cause: options.cause } : undefined);

    this.name = 'UserSafeError';
    this.code = options.code;
    this.category = options.category ?? descriptor.category;
    this.userMessage = resolvedMessage;
    this.correlationId = options.correlationId ?? createCorrelationId();
    this.retryable = options.retryable ?? descriptor.retryable;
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
    TIMEOUT_OR_ABORT_RE.test(rawMessage);
  const code: UserSafeErrorCode =
    fallback.code ?? (isTimeout ? USER_SAFE_ERROR_CODE.netTimeout : USER_SAFE_ERROR_CODE.netUnreachable);
  const descriptor = USER_SAFE_ERROR_REGISTRY[code];
  const category: UserSafeErrorCategory = fallback.category ?? descriptor.category;
  const userMessage = fallback.userMessage ?? (isTimeout ? descriptor.defaultMessage : rawMessage || descriptor.defaultMessage);

  return new UserSafeError({
    code,
    category,
    userMessage,
    ...(fallback.correlationId ? { correlationId: fallback.correlationId } : {}),
    retryable: fallback.retryable ?? descriptor.retryable,
    cause: err,
  });
}

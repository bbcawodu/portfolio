/** Frozen enum-object of supported user-safe error categories aligned with `<sbc-error-screen>`. */
export const USER_SAFE_ERROR_CATEGORY = Object.freeze({
  network: 'network',
  route: 'route',
  unknown: 'unknown',
} as const);

/** High-level error category aligned with `<sbc-error-screen>` recovery actions. */
export type UserSafeErrorCategory =
  (typeof USER_SAFE_ERROR_CATEGORY)[keyof typeof USER_SAFE_ERROR_CATEGORY];

/** Runtime guard verifying whether an unknown value is a valid `UserSafeErrorCategory`. */
export function isUserSafeErrorCategory(value: unknown): value is UserSafeErrorCategory {
  return (
    value === USER_SAFE_ERROR_CATEGORY.network ||
    value === USER_SAFE_ERROR_CATEGORY.route ||
    value === USER_SAFE_ERROR_CATEGORY.unknown
  );
}

/** Frozen enum-object of user-safe error codes surfaced by portfolio probes and error boundaries. */
export const USER_SAFE_ERROR_CODE = Object.freeze({
  netUnreachable: 'ERR-NET-001',
  netTimeout: 'ERR-NET-TIMEOUT',
  netHttp: 'ERR-NET-HTTP',
  routeNotFound: 'ERR-ROUTE-404',
  generic: 'ERR-GENERIC',
} as const);

/** User-safe error codes surfaced by portfolio network probes and route-level error boundaries. */
export type UserSafeErrorCode =
  (typeof USER_SAFE_ERROR_CODE)[keyof typeof USER_SAFE_ERROR_CODE];

/** Runtime guard verifying whether an unknown value is a valid `UserSafeErrorCode`. */
export function isUserSafeErrorCode(value: unknown): value is UserSafeErrorCode {
  return (
    value === USER_SAFE_ERROR_CODE.netUnreachable ||
    value === USER_SAFE_ERROR_CODE.netTimeout ||
    value === USER_SAFE_ERROR_CODE.netHttp ||
    value === USER_SAFE_ERROR_CODE.routeNotFound ||
    value === USER_SAFE_ERROR_CODE.generic
  );
}

/** Canonical descriptor metadata coupled to each `UserSafeErrorCode`. */
export interface UserSafeErrorDescriptor {
  readonly code: UserSafeErrorCode;
  readonly category: UserSafeErrorCategory;
  readonly defaultMessage: string;
  readonly retryable: boolean;
}

/** Exhaustive frozen descriptor registry mapping every `UserSafeErrorCode` to its defaults. */
export const USER_SAFE_ERROR_REGISTRY: Readonly<Record<UserSafeErrorCode, UserSafeErrorDescriptor>> =
  Object.freeze({
    [USER_SAFE_ERROR_CODE.netUnreachable]: Object.freeze({
      code: USER_SAFE_ERROR_CODE.netUnreachable,
      category: USER_SAFE_ERROR_CATEGORY.network,
      defaultMessage: 'Network request failed.',
      retryable: true,
    }),
    [USER_SAFE_ERROR_CODE.netTimeout]: Object.freeze({
      code: USER_SAFE_ERROR_CODE.netTimeout,
      category: USER_SAFE_ERROR_CATEGORY.network,
      defaultMessage: 'Request timed out while contacting the live endpoint.',
      retryable: true,
    }),
    [USER_SAFE_ERROR_CODE.netHttp]: Object.freeze({
      code: USER_SAFE_ERROR_CODE.netHttp,
      category: USER_SAFE_ERROR_CATEGORY.network,
      defaultMessage: 'Live endpoint returned an HTTP error.',
      retryable: true,
    }),
    [USER_SAFE_ERROR_CODE.routeNotFound]: Object.freeze({
      code: USER_SAFE_ERROR_CODE.routeNotFound,
      category: USER_SAFE_ERROR_CATEGORY.route,
      defaultMessage: 'Route not found.',
      retryable: false,
    }),
    [USER_SAFE_ERROR_CODE.generic]: Object.freeze({
      code: USER_SAFE_ERROR_CODE.generic,
      category: USER_SAFE_ERROR_CATEGORY.unknown,
      defaultMessage: 'An unexpected error occurred.',
      retryable: true,
    }),
  });

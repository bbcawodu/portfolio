export {
  UserSafeError,
  createCorrelationId,
  isUserSafeError,
  toUserSafeError,
  type UserSafeErrorOptions,
} from './userSafeError.ts';
export {
  USER_SAFE_ERROR_CATEGORY,
  USER_SAFE_ERROR_CODE,
  USER_SAFE_ERROR_REGISTRY,
  isUserSafeErrorCategory,
  isUserSafeErrorCode,
  type UserSafeErrorCategory,
  type UserSafeErrorCode,
  type UserSafeErrorDescriptor,
} from './userSafeErrorRegistry.ts';

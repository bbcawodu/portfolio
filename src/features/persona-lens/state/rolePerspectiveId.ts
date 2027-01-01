/** Frozen enum of canonical stakeholder persona identifiers (including Default overview). */
export const ROLE_PERSPECTIVE_ID = Object.freeze({
  default: 'default',
  designer: 'designer',
  engineer: 'engineer',
  manager: 'manager',
  executive: 'executive',
  founder: 'founder',
  researcher: 'researcher',
} as const);

/** Canonical stakeholder persona identifier for the single-panel deep-dive switcher (including Default overview). */
export type RolePerspectiveId = (typeof ROLE_PERSPECTIVE_ID)[keyof typeof ROLE_PERSPECTIVE_ID];

/** Ordered tuple of valid stakeholder persona identifiers. */
export const ROLE_PERSPECTIVE_IDS: ReadonlyArray<RolePerspectiveId> = Object.freeze([
  ROLE_PERSPECTIVE_ID.default,
  ROLE_PERSPECTIVE_ID.designer,
  ROLE_PERSPECTIVE_ID.engineer,
  ROLE_PERSPECTIVE_ID.manager,
  ROLE_PERSPECTIVE_ID.executive,
  ROLE_PERSPECTIVE_ID.founder,
  ROLE_PERSPECTIVE_ID.researcher,
]);

/** Runtime guard verifying whether an unknown value is a valid `RolePerspectiveId`. */
export function isRolePerspectiveId(value: unknown): value is RolePerspectiveId {
  return typeof value === 'string' && ROLE_PERSPECTIVE_IDS.some((id) => id === value);
}

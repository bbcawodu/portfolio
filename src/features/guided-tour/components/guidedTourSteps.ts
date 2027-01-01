/** Frozen enum of step identifiers for the interactive 4-step portfolio walkthrough. */
export const GUIDED_TOUR_STEP_ID = Object.freeze({
  role: 'role',
  inspector: 'inspector',
  sweep: 'sweep',
  jwks: 'jwks',
} as const);

/** Step identifier for the interactive 4-step portfolio walkthrough. */
export type GuidedTourStepId = (typeof GUIDED_TOUR_STEP_ID)[keyof typeof GUIDED_TOUR_STEP_ID];

/** Runtime guard verifying whether an unknown value is a valid `GuidedTourStepId`. */
export function isGuidedTourStepId(value: unknown): value is GuidedTourStepId {
  return (
    value === GUIDED_TOUR_STEP_ID.role ||
    value === GUIDED_TOUR_STEP_ID.inspector ||
    value === GUIDED_TOUR_STEP_ID.sweep ||
    value === GUIDED_TOUR_STEP_ID.jwks
  );
}

/** Guided tour step definition consumed by `<sbc-guided-tour>`. */
export interface GuidedTourStep {
  readonly id: GuidedTourStepId;
  readonly label: string;
  readonly why: string;
}

/** Canonical 4-step guided walkthrough highlighting role lens, layout inspector, containment sweep, and live AWS JWKS verification. */
export const GUIDED_TOUR_STEPS: ReadonlyArray<GuidedTourStep> = Object.freeze([
  { id: GUIDED_TOUR_STEP_ID.role, label: 'Switch Role Lens', why: 'Tailor highlights to your role in 1 click' },
  { id: GUIDED_TOUR_STEP_ID.inspector, label: 'Open Layout Inspector', why: 'Test phone, tablet & TV modes live' },
  { id: GUIDED_TOUR_STEP_ID.sweep, label: 'Run Containment Sweep', why: 'Verify 0px overflow & >=40px targets' },
  { id: GUIDED_TOUR_STEP_ID.jwks, label: 'Verify Live ES256 JWKS Key', why: 'Probe real AWS KMS public signing key' },
]);

/** Step identifier for the interactive 4-step portfolio walkthrough. */
export type GuidedTourStepId = 'role' | 'inspector' | 'sweep' | 'jwks';

/** Guided tour step definition consumed by `<sbc-guided-tour>`. */
export interface GuidedTourStep {
  readonly id: GuidedTourStepId;
  readonly label: string;
  readonly why: string;
}

/** Canonical 4-step guided walkthrough highlighting role lens, layout inspector, containment sweep, and live AWS JWKS verification. */
export const GUIDED_TOUR_STEPS: ReadonlyArray<GuidedTourStep> = Object.freeze([
  { id: 'role', label: 'Switch Role Lens', why: 'Tailor highlights to your role in 1 click' },
  { id: 'inspector', label: 'Open Layout Inspector', why: 'Test phone, tablet & TV modes live' },
  { id: 'sweep', label: 'Run Containment Sweep', why: 'Verify 0px overflow & >=40px targets' },
  { id: 'jwks', label: 'Verify Live ES256 JWKS Key', why: 'Probe real AWS KMS public signing key' },
]);

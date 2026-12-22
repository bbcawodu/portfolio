import { escapeHtml } from '@openwebclient/ui-kit/dom-utils';

/** Unique identifier for each interactive Guided Walkthrough quest step (RFC-005 §2.5). */
export type GuidedTourStepId = 'role' | 'jwks' | 'inspector' | 'sweep';

/** Single middle-schooler-friendly interactive walkthrough step with plain-English rationale. */
export interface GuidedTourStep {
  readonly id: GuidedTourStepId;
  readonly label: string;
  readonly why: string;
}

/** Ordered 4-step Guided Walkthrough Quest Bar steps surfaced on Overview and Systems. */
export const GUIDED_TOUR_STEPS: ReadonlyArray<GuidedTourStep> = Object.freeze([
  {
    id: 'role',
    label: '1. Pick your role perspective',
    why: 'Switch between 6 role lenses in 1 click.',
  },
  {
    id: 'jwks',
    label: "2. Click 'Verify Live ES256 JWKS Key'",
    why: 'Fetch a live asymmetric cryptographic key.',
  },
  {
    id: 'inspector',
    label: "3. Open 'Inspect Layout' (Shift+D)",
    why: 'Test phone, tablet, desktop & TV live.',
  },
  {
    id: 'sweep',
    label: "4. Click 'Run 0→1 Sweep'",
    why: 'Prove 0 clipped boxes across 9 sizes.',
  },
]);

/** Renders a calm, compact, 1-click dismissible Set-Theory-Game Guided Walkthrough Quest Bar. */
export function renderGuidedTourHtml(surface: 'home' | 'systems'): string {
  const stepsHtml = GUIDED_TOUR_STEPS.map(
    (step) => `
      <button type="button" class="tour-step" data-tour-step="${escapeHtml(step.id)}" data-tour-done="false" aria-pressed="false">
        <span class="tour-check" aria-hidden="true">[ ]</span>
        <span class="tour-step-copy">
          <span class="tour-step-title">${escapeHtml(step.label)}</span>
          <span class="tour-step-why">${escapeHtml(step.why)}</span>
        </span>
      </button>
    `,
  ).join('');

  return `
    <section id="guided-tour-bar" class="guided-tour-bar" data-tour-surface="${escapeHtml(surface)}" aria-label="Interactive Guided Walkthrough">
      <div class="guided-tour-head">
        <div class="guided-tour-heading">
          <span class="sys-tag">Quick Guided Tour · Try 4 Live Proofs</span>
          <span id="guided-tour-progress" class="tour-progress" role="status" aria-live="polite">0/${GUIDED_TOUR_STEPS.length} done</span>
        </div>
        <button id="guided-tour-dismiss" class="tour-dismiss-btn" type="button" aria-label="Hide guided tour">Hide Tour</button>
      </div>
      <div class="guided-tour-steps">${stepsHtml}</div>
    </section>
  `;
}

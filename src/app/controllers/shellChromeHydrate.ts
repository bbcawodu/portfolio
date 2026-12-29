import {
  SbcDevToolsOverlay,
  SbcGuidedTour,
  SbcLayoutInspector,
  SbcPersonaLens,
} from '@openwebclient/ui-chrome';
import {
  SbcGlossaryPanel,
  SbcGlossaryTerm,
  bindGlossaryTooltips,
  registerGlossaryDictionary,
} from '@openwebclient/ui-chrome/glossary';
import { SbcAppVersion, SbcNotificationCenter, SbcSideNav } from '@openwebclient/ui-kit';
import { SBC_UI_CONSTANTS } from '@openwebclient/ui-tokens/styles';
import { PORTFOLIO_GLOSSARY_DICTIONARY } from '../../features/glossary/index.ts';
import { GUIDED_TOUR_STEPS } from '../../features/guided-tour/index.ts';
import { ROLE_PERSPECTIVES, resolveInitialPersonaLens } from '../../features/persona-lens/index.ts';
import type { PortfolioPageId } from '../../shared/types.ts';
import { PORTFOLIO_PAGES } from '../router/index.ts';

/** Registers all `@openwebclient/*` Custom Elements used by the portfolio shell. */
export function registerPortfolioCustomElements(): void {
  if (typeof customElements === 'undefined') return;

  const defs: ReadonlyArray<readonly [string, CustomElementConstructor]> = [
    ['sbc-app-version', SbcAppVersion],
    ['sbc-side-nav', SbcSideNav],
    ['sbc-notification-center', SbcNotificationCenter],
    ['sbc-glossary-term', SbcGlossaryTerm],
    ['sbc-glossary-panel', SbcGlossaryPanel],
    ['sbc-persona-lens', SbcPersonaLens],
    ['sbc-guided-tour', SbcGuidedTour],
    ['sbc-layout-inspector', SbcLayoutInspector],
    ['sbc-devtools-overlay', SbcDevToolsOverlay],
  ];

  for (const [tag, ctor] of defs) {
    if (!customElements.get(tag)) customElements.define(tag, ctor);
  }
}

/** Hydrates `<sbc-side-nav>`, `<sbc-persona-lens>`, and `<sbc-guided-tour>` with portfolio data. */
export function hydrateShellElements(
  navEl: SbcSideNav | null,
  personaEl: SbcPersonaLens | null,
  tourEl: SbcGuidedTour | null,
  inspectorEl: SbcLayoutInspector | null,
  devToolsEl: SbcDevToolsOverlay | null,
  onNavigate: (pageId: PortfolioPageId) => void,
  syncUtilityState: () => void,
): void {
  if (navEl) {
    navEl.items = PORTFOLIO_PAGES.map((p) => ({ path: p.path, label: p.navLabel }));
    navEl.profile = { label: 'Bradley Awodu', initials: 'BA', path: '/' };
  }

  if (personaEl) {
    personaEl.eyebrow = '6-Role Stakeholder Deep Dive';
    personaEl.heading = 'Evaluate Bradley Awodu By Role';
    personaEl.entries = ROLE_PERSPECTIVES.map((entry) => ({
      id: entry.id,
      label: entry.tabLabel,
      headline: entry.headline,
      summary: entry.assumptionNote || entry.roleTitle,
      metrics: entry.metrics,
      highlights: entry.bullets,
    }));
    personaEl.activeRole = resolveInitialPersonaLens();
  }

  if (!tourEl) return;

  tourEl.storageKey = 'ba-portfolio-tour-v1';
  tourEl.eyebrow = 'Interactive Guided Walkthrough';
  tourEl.heading = 'Try 4 Live Engineering Proofs';
  tourEl.steps = GUIDED_TOUR_STEPS.map((s, idx) => ({
    id: s.id,
    stepNumber: idx + 1,
    title: s.label,
    why: s.why,
    ctaLabel: 'Try Step',
  }));

  tourEl.onStepAction = (id: string) => {
    if (id === 'role' && personaEl) {
      personaEl.expanded = true;
      personaEl.scrollIntoView?.({ behavior: 'smooth', block: 'center' });
    } else if (id === 'inspector' && inspectorEl) {
      if (devToolsEl) devToolsEl.open = false;
      inspectorEl.open = true;
      syncUtilityState();
    } else if (id === 'jwks' || id === 'sweep') {
      onNavigate('systems');
    }

    tourEl.completeStep(id);
  };
}

/** Registers the portfolio glossary dictionary, hydrates `<sbc-glossary-panel>`, and binds tooltips. */
export function syncShellGlossary(rootEl: HTMLElement, mainEl: HTMLElement | null): void {
  registerGlossaryDictionary(PORTFOLIO_GLOSSARY_DICTIONARY);
  const glossaryEl = rootEl.querySelector<SbcGlossaryPanel>('#portfolio-glossary');
  if (glossaryEl) glossaryEl.dictionary = PORTFOLIO_GLOSSARY_DICTIONARY;

  if (!mainEl) return;

  bindGlossaryTooltips(mainEl, PORTFOLIO_GLOSSARY_DICTIONARY, {
    autoAnnotate: true,
    hoverOpenDelayMs: SBC_UI_CONSTANTS.HOVER_INTENT_OPEN_MS,
    hoverCloseDelayMs: SBC_UI_CONSTANTS.HOVER_INTENT_CLOSE_MS,
  });
}

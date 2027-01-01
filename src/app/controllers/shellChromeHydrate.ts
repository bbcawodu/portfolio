import {
  SbcDevToolsOverlay,
  SbcErrorScreen,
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
import { readPortfolioEcosystemState } from '../../features/ecosystem-stats/index.ts';
import { PORTFOLIO_GLOSSARY_DICTIONARY } from '../../features/glossary/index.ts';
import { GUIDED_TOUR_STEP_ID, GUIDED_TOUR_STEPS } from '../../features/guided-tour/index.ts';
import { resolveInitialPersonaLens } from '../../features/persona-lens/index.ts';
import { DEFAULT_ROUTE_PATH, DOM_SELECTOR } from '../../shared/config/index.ts';
import type { PortfolioPageId } from '../../shared/types.ts';
import { selectNavPages } from '../router/index.ts';
import { SHELL_LABEL_KEY, resolveShellLabel } from '../shellCopy.ts';
import { syncPersonaLensEntries } from './bindPersonaLens.ts';

/** Registers all `@openwebclient/*` Custom Elements used by the portfolio shell. */
export function registerPortfolioCustomElements(): void {
  if (typeof customElements === 'undefined') return;

  const defs: ReadonlyArray<readonly [string, CustomElementConstructor]> = [
    ['sbc-app-version', SbcAppVersion], ['sbc-side-nav', SbcSideNav],
    ['sbc-notification-center', SbcNotificationCenter], ['sbc-glossary-term', SbcGlossaryTerm],
    ['sbc-glossary-panel', SbcGlossaryPanel], ['sbc-persona-lens', SbcPersonaLens],
    ['sbc-guided-tour', SbcGuidedTour], ['sbc-layout-inspector', SbcLayoutInspector],
    ['sbc-devtools-overlay', SbcDevToolsOverlay], ['sbc-error-screen', SbcErrorScreen],
  ];

  for (const [tag, ctor] of defs) {
    if (!customElements.get(tag)) customElements.define(tag, ctor);
  }
}

function isClickableControl(
  el: unknown,
): el is { focus?: () => void; click: () => void; scrollIntoView?: (opts?: ScrollIntoViewOptions) => void } {
  return typeof el === 'object' && el !== null && 'click' in el && typeof el.click === 'function';
}

function triggerJwksVerifyButton(rootEl: HTMLElement | null, attemptsLeft = 10): void {
  const scope = rootEl ?? (typeof document !== 'undefined' ? document : null);
  const rawBtn = scope?.querySelector(DOM_SELECTOR.verifyAwsJwksBtn);
  if (isClickableControl(rawBtn)) {
    rawBtn.scrollIntoView?.({ behavior: 'smooth', block: 'center' });
    rawBtn.focus?.();
    rawBtn.click();
    return;
  }

  if (attemptsLeft <= 0) return;

  if (typeof requestAnimationFrame === 'function') {
    requestAnimationFrame(() => triggerJwksVerifyButton(rootEl, attemptsLeft - 1));
  } else if (typeof queueMicrotask === 'function') {
    queueMicrotask(() => triggerJwksVerifyButton(rootEl, 0));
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
  rootEl: HTMLElement | null = null,
  completeTourStep?: (stepId: string) => void,
): void {
  const ecoState = readPortfolioEcosystemState();
  if (navEl) {
    navEl.items = selectNavPages(ecoState).map(({ path, label }) => ({ path, label }));
    navEl.profile = {
      label: resolveShellLabel(SHELL_LABEL_KEY.profileName),
      initials: resolveShellLabel(SHELL_LABEL_KEY.profileInitials),
      path: DEFAULT_ROUTE_PATH,
    };
  }

  if (personaEl) {
    personaEl.eyebrow = resolveShellLabel(SHELL_LABEL_KEY.personaAria);
    personaEl.heading = resolveShellLabel(SHELL_LABEL_KEY.personaHeading);
    syncPersonaLensEntries(personaEl, ecoState);
    personaEl.activeRole = resolveInitialPersonaLens();
  }

  if (!tourEl) return;

  tourEl.storage = typeof window !== 'undefined' ? window.sessionStorage : null;
  tourEl.storageKey = 'ba-portfolio-tour-v1';
  tourEl.eyebrow = resolveShellLabel(SHELL_LABEL_KEY.tourAria);
  tourEl.heading = resolveShellLabel(SHELL_LABEL_KEY.tourHeading);
  tourEl.steps = GUIDED_TOUR_STEPS.map((s, idx) => ({
    id: s.id,
    stepNumber: idx + 1,
    title: s.label,
    why: s.why,
    ctaLabel: resolveShellLabel(SHELL_LABEL_KEY.tourStepCta),
  }));

  const markComplete = completeTourStep ?? ((stepId: string) => { tourEl.completeStep(stepId); });

  tourEl.onStepAction = (id: string) => {
    if (id === GUIDED_TOUR_STEP_ID.role && personaEl) {
      personaEl.expanded = true;
      personaEl.scrollIntoView?.({ behavior: 'smooth', block: 'center' });
      markComplete(GUIDED_TOUR_STEP_ID.role);
    } else if (id === GUIDED_TOUR_STEP_ID.inspector && inspectorEl) {
      if (devToolsEl) devToolsEl.open = false;
      inspectorEl.open = true;
      syncUtilityState();
      markComplete(GUIDED_TOUR_STEP_ID.inspector);
    } else if (id === GUIDED_TOUR_STEP_ID.sweep && inspectorEl) {
      if (devToolsEl) devToolsEl.open = false;
      inspectorEl.open = true;
      syncUtilityState();
      inspectorEl.runSweep?.();
    } else if (id === GUIDED_TOUR_STEP_ID.jwks) {
      onNavigate('systems');
      triggerJwksVerifyButton(rootEl);
    }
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

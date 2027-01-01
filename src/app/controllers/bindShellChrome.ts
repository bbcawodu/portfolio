import {
  syncShellDisplayLayout,
  type SbcDevToolsOverlay,
  type SbcGuidedTour,
  type SbcLayoutInspector,
  type SbcPersonaLens,
} from '@openwebclient/ui-chrome';
import type { NotificationItem, SbcNotificationCenter, SbcSideNav } from '@openwebclient/ui-kit';
import {
  PORTFOLIO_ECOSYSTEM_SYNC_EVENT,
  portfolioEcosystemStore,
  readPortfolioEcosystemState,
  type EcosystemState,
} from '../../features/ecosystem-stats/index.ts';
import type { DisplayMatrixController } from '../../features/layout-inspector/index.ts';
import { DEFAULT_ROUTE_PATH, THEME_ATTR, THEME_POLARITY, type ThemePolarity } from '../../shared/config/index.ts';
import type { PortfolioPageId } from '../../shared/types.ts';
import { selectNavPages, selectPageMeta } from '../router/index.ts';
import { SHELL_LABEL_KEY, resolveShellLabel } from '../shellCopy.ts';
import { syncPersonaLensEntries } from './bindPersonaLens.ts';
import { attachShellChromeEvents } from './shellChromeEvents.ts';
import { hydrateShellElements, syncShellGlossary } from './shellChromeHydrate.ts';
import { buildPortfolioDevToolsSnapshot, createShellMatrixAdapter } from './shellMatrixAdapter.ts';

/** Controller handle returned by `bindShellChrome` for route sync, toasts, and teardown. */
export interface ShellChromeHandle {
  syncRoute(pageId: PortfolioPageId): void;
  pushToast(message: string): void;
  completeTourStep(stepId: string): void;
  teardown(): void;
}

const readThemePolarity = (): ThemePolarity =>
  typeof document !== 'undefined' &&
  document.documentElement?.getAttribute(THEME_ATTR.polarity) === THEME_POLARITY.light
    ? THEME_POLARITY.light
    : THEME_POLARITY.dark;

/** Hydrates `<sbc-side-nav>`, `<sbc-persona-lens>`, `<sbc-guided-tour>`, `<sbc-glossary-panel>`, `<sbc-layout-inspector>`, and `<sbc-devtools-overlay>`. */
export function bindShellChrome(
  rootEl: HTMLElement,
  displayMatrix: DisplayMatrixController,
  onNavigate: (pageId: PortfolioPageId) => void,
  basePath = DEFAULT_ROUTE_PATH,
  isFile = false,
): ShellChromeHandle {
  const shellEl = rootEl.querySelector<HTMLElement>('#portfolio-shell') ?? rootEl;
  const navEl = rootEl.querySelector<SbcSideNav>('#portfolio-nav');
  const mainEl = rootEl.querySelector<HTMLElement>('main#main');
  const notifsEl = rootEl.querySelector<SbcNotificationCenter>('#portfolio-notifs');

  const personaEl = rootEl.querySelector<SbcPersonaLens>('#portfolio-persona-lens');
  const tourSlot = rootEl.querySelector<HTMLElement>('#portfolio-tour-slot');
  const tourEl = rootEl.querySelector<SbcGuidedTour>('#portfolio-guided-tour');
  const inspectorEl = rootEl.querySelector<SbcLayoutInspector>('#portfolio-layout-inspector');
  const devToolsEl = rootEl.querySelector<SbcDevToolsOverlay>('#portfolio-devtools');

  let activePageId: PortfolioPageId = 'home';
  let toastSeq = 0;
  let toasts: NotificationItem[] = [];

  const pushToast = (message: string): void => {
    if (!notifsEl) return;
    toastSeq += 1;
    toasts = [...toasts.slice(-3), { id: `portfolio-toast-${toastSeq}`, message }];
    notifsEl.notifications = toasts;
  };

  const sbcMatrix = createShellMatrixAdapter(displayMatrix, shellEl);
  inspectorEl?.attachController?.(sbcMatrix, shellEl);

  const safeShellEl = typeof shellEl.style?.removeProperty === 'function'
    ? shellEl
    : { style: { maxWidth: '', marginInline: '', removeProperty() {} }, setAttribute() {}, removeAttribute() {} };
  const syncLayout = (): void => syncShellDisplayLayout(safeShellEl, navEl, sbcMatrix.getLayout());
  const syncDevTools = (): void => {
    if (devToolsEl) devToolsEl.snapshot = buildPortfolioDevToolsSnapshot(sbcMatrix, activePageId, basePath);
  };

  const syncUtilityState = (): void => {
    if (!navEl) return;
    navEl.utilityState = {
      enabled: true,
      themeMode: readThemePolarity(),
      inspectorOpen: Boolean(inspectorEl?.open),
      devToolsOpen: Boolean(devToolsEl?.open),
    };
  };

  const completeTourStep = (stepId: string): void => {
    if (!tourEl?.completeStep?.(stepId)) return;
    if (tourEl.getState?.().allDone) pushToast(resolveShellLabel(SHELL_LABEL_KEY.tourAllDoneToast));
  };

  hydrateShellElements(
    navEl, personaEl, tourEl, inspectorEl, devToolsEl,
    onNavigate, syncUtilityState, rootEl, completeTourStep,
  );

  const detachEvents = attachShellChromeEvents({
    rootEl, navEl, personaEl, inspectorEl, devToolsEl, sbcMatrix,
    onNavigate, syncLayout, syncUtilityState, syncDevTools, pushToast, completeTourStep, basePath, isFile,
  });

  const unsubMatrix = displayMatrix.subscribe(() => { syncLayout(); syncDevTools(); });

  const isEcosystemState = (val: unknown): val is EcosystemState =>
    typeof val === 'object' && val !== null && 'stats' in val && 'packages' in val;

  const onPersonaEcoSync = (ev: Event): void => {
    const detailState = ev instanceof CustomEvent && isEcosystemState(ev.detail) ? ev.detail : readPortfolioEcosystemState();
    syncPersonaLensEntries(personaEl, detailState);
  };
  personaEl?.addEventListener(PORTFOLIO_ECOSYSTEM_SYNC_EVENT, onPersonaEcoSync);

  const unsubEco = portfolioEcosystemStore.subscribe((state) => {
    if (navEl) navEl.items = selectNavPages(state).map(({ path, label }) => ({ path, label }));
    syncPersonaLensEntries(personaEl, state);
  });

  syncLayout();
  syncShellGlossary(rootEl, mainEl);
  syncUtilityState();
  syncDevTools();

  return {
    syncRoute(pageId: PortfolioPageId): void {
      activePageId = pageId;
      const pageMeta = selectPageMeta(pageId, readPortfolioEcosystemState());
      if (navEl) navEl.activePath = pageMeta.path;
      if (mainEl) mainEl.setAttribute('data-active-page', pageId);
      if (tourSlot) tourSlot.hidden = pageId !== 'home' && pageId !== 'systems';

      syncLayout();
      syncShellGlossary(rootEl, mainEl);
      syncUtilityState();
      syncDevTools();
    },
    pushToast,
    completeTourStep,
    teardown(): void {
      unsubMatrix();
      unsubEco();
      personaEl?.removeEventListener(PORTFOLIO_ECOSYSTEM_SYNC_EVENT, onPersonaEcoSync);
      sbcMatrix.disconnect();
      detachEvents();
    },
  };
}

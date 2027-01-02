import {
  handleShellNavUtilityAction, type ContainerDisplayMatrixController, type LayoutSweepAuditReport,
  type SbcDevToolsOverlay, type SbcLayoutInspector, type SbcPersonaLens,
} from '@openwebclient/ui-chrome';
import type { SbcSideNav } from '@openwebclient/ui-kit';
import { GUIDED_TOUR_STEP_ID } from '../../features/guided-tour/index.ts';
import { parsePersonaLens, persistPersonaLens } from '../../features/persona-lens/index.ts';
import { applyPortfolioThemePreset, togglePortfolioThemePolarity } from '../../features/theme/index.ts';
import { EDITABLE_HTML_TAGS, KEYBOARD_KEY } from '../../shared/config/index.ts';
import type { PortfolioPageId } from '../../shared/types.ts';
import { PORTFOLIO_PAGES } from '../router/index.ts';
import { formatSweepToast, formatThemeToast } from '../shellCopy.ts';
import { applyPersonaLensToDom } from './bindPersonaLens.ts';
import { parseShellLayoutMode, readEventDetailField } from './shellMatrixAdapter.ts';
import { SHELL_CHROME_EVENT, SHELL_CHROME_KEY } from './shellChromeConstants.ts';

/** Dependencies injected into `attachShellChromeEvents`. */
export interface ShellChromeEventDeps {
  readonly rootEl: HTMLElement;
  readonly navEl: SbcSideNav | null;
  readonly personaEl: SbcPersonaLens | null;
  readonly inspectorEl: SbcLayoutInspector | null;
  readonly devToolsEl: SbcDevToolsOverlay | null;
  readonly sbcMatrix: ContainerDisplayMatrixController;
  readonly onNavigate: (pageId: PortfolioPageId) => void;
  readonly syncLayout: () => void;
  readonly syncUtilityState: () => void;
  readonly syncDevTools: () => void;
  readonly pushToast: (message: string) => void;
  readonly completeTourStep: (stepId: string) => void;
  readonly basePath: string;
  readonly isFile: boolean;
}

/** Attaches all navigation, persona, DevTools, and keyboard (`Shift+D` / `Escape`) listeners for the shell chrome. */
export function attachShellChromeEvents(deps: ShellChromeEventDeps): () => void {
  const {
    rootEl, navEl, personaEl, inspectorEl, devToolsEl, sbcMatrix,
    onNavigate, syncLayout, syncUtilityState, syncDevTools, pushToast, completeTourStep, basePath, isFile,
  } = deps;
  const syncMatrix = (): void => { syncLayout(); syncDevTools(); };

  const onNavSelect = (ev: Event): void => {
    const path = readEventDetailField<string>(ev, 'path');
    const matched = PORTFOLIO_PAGES.find((p) => p.path === path);
    if (matched) onNavigate(matched.id);
  };

  const onNavUtility = (ev: Event): void => {
    handleShellNavUtilityAction(readEventDetailField<string>(ev, 'action'), {
      toggleTheme: () => {
        void togglePortfolioThemePolarity().then((preset) => {
          syncUtilityState();
          syncDevTools();
          pushToast(formatThemeToast(preset.label ?? preset.id));
        });
      },
      layoutInspectorEl: inspectorEl,
      devTools: {
        isOpen: () => Boolean(devToolsEl?.open),
        close: () => { if (devToolsEl) devToolsEl.open = false; },
        toggle: () => { if (devToolsEl) devToolsEl.open = !devToolsEl.open; syncDevTools(); },
      },
      onInspectorOpen: () => completeTourStep(GUIDED_TOUR_STEP_ID.inspector),
      renderView: () => { syncUtilityState(); syncDevTools(); },
    });
  };

  const onPersonaChange = (ev: Event): void => {
    const roleId = parsePersonaLens(readEventDetailField<string>(ev, 'roleId') ?? '');
    if (!roleId) return;
    persistPersonaLens(roleId);
    applyPersonaLensToDom(rootEl, roleId, basePath, isFile);
    completeTourStep(GUIDED_TOUR_STEP_ID.role);
  };

  const onInspectorSweep = (ev: Event): void => {
    const report = readEventDetailField<LayoutSweepAuditReport>(ev, 'report');
    if (report) pushToast(formatSweepToast(report.totalLeaks, report.totalSteps));
    completeTourStep(GUIDED_TOUR_STEP_ID.sweep);
  };

  const onDevToolsTheme = (ev: Event): void => {
    const themeId = readEventDetailField<string>(ev, 'themeId');
    if (!themeId) return;
    void applyPortfolioThemePreset(themeId, true).then((preset) => {
      syncUtilityState();
      syncDevTools();
      pushToast(formatThemeToast(preset.label ?? themeId));
    });
  };

  const onDevToolsLayoutStrict = (ev: Event): void => {
    const enabled = readEventDetailField<boolean>(ev, 'strictBinding');
    if (typeof enabled !== 'boolean') return;
    sbcMatrix.setStrictBinding(enabled);
    syncMatrix();
  };

  const onDevToolsLayoutMode = (ev: Event): void => {
    const rawMode = readEventDetailField<string>(ev, 'mode');
    if (!rawMode) return;
    if (rawMode === 'auto') sbcMatrix.setStrictBinding(true);
    else { const parsed = parseShellLayoutMode(rawMode); if (parsed) sbcMatrix.setOverrideMode(parsed); }
    syncMatrix();
  };

  const onDevToolsLayoutScale = (ev: Event): void => {
    const scale01 = readEventDetailField<number>(ev, 'scale01');
    if (typeof scale01 !== 'number') return;
    sbcMatrix.setOverrideScale(scale01);
    syncMatrix();
  };

  const onDevToolsToggle = (): void => { syncUtilityState(); syncDevTools(); };

  const onKeyDown = (ev: KeyboardEvent): void => {
    const tag = ev.target instanceof Element ? ev.target.tagName : '';
    if (EDITABLE_HTML_TAGS.has(tag)) return;

    if (ev.shiftKey && (ev.key === SHELL_CHROME_KEY.inspectorUpper || ev.key === SHELL_CHROME_KEY.inspectorLower) && inspectorEl) {
      ev.preventDefault();
      if (devToolsEl?.open) devToolsEl.open = false;
      inspectorEl.open = !inspectorEl.open;
      if (inspectorEl.open) completeTourStep(GUIDED_TOUR_STEP_ID.inspector);
      syncUtilityState();
    } else if (ev.key === KEYBOARD_KEY.escape) {
      if (inspectorEl?.open) { inspectorEl.open = false; syncUtilityState(); }
      if (devToolsEl?.open) { devToolsEl.open = false; syncUtilityState(); }
    }
  };

  const listeners: ReadonlyArray<readonly [EventTarget | null, string, EventListener]> = [
    [navEl, SHELL_CHROME_EVENT.navigate, onNavSelect], [navEl, SHELL_CHROME_EVENT.navUtility, onNavUtility],
    [personaEl, SHELL_CHROME_EVENT.personaChange, onPersonaChange], [inspectorEl, SHELL_CHROME_EVENT.layoutInspectorSweep, onInspectorSweep],
    [rootEl, SHELL_CHROME_EVENT.devToolsThemeChange, onDevToolsTheme], [rootEl, SHELL_CHROME_EVENT.devToolsLayoutStrict, onDevToolsLayoutStrict],
    [rootEl, SHELL_CHROME_EVENT.devToolsLayoutMode, onDevToolsLayoutMode], [rootEl, SHELL_CHROME_EVENT.devToolsLayoutScale, onDevToolsLayoutScale],
    [rootEl, SHELL_CHROME_EVENT.devToolsToggle, onDevToolsToggle],
  ];

  for (const [el, name, fn] of listeners) el?.addEventListener(name, fn);
  if (typeof window !== 'undefined') window.addEventListener(SHELL_CHROME_EVENT.keydown, onKeyDown);

  return () => {
    for (const [el, name, fn] of listeners) el?.removeEventListener(name, fn);
    if (typeof window !== 'undefined') window.removeEventListener(SHELL_CHROME_EVENT.keydown, onKeyDown);
  };
}

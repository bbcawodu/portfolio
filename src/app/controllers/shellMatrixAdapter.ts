import {
  SHELL_LAYOUT_MODE_OPTIONS,
  bindContainerDisplayMatrix as sbcBindDisplayMatrix,
  type ContainerDisplayMatrixController,
  type DevToolsSnapshot,
  type DisplayDeviceInput,
  type DisplayLayoutMode,
} from '@openwebclient/ui-chrome';
import { DEVICE_TARGET_OPTIONS, THEME_CATALOG, getActiveTheme } from '@openwebclient/ui-tokens/theme';
import { readTotalPublishedPackages } from '../../features/ecosystem-stats/index.ts';
import {
  isDisplayLayoutMode,
  type DisplayMatrixController,
} from '../../features/layout-inspector/index.ts';
import { CLIENT_CLASS, INPUT_MODE, type DeviceContext } from '../../shared/platform/index.ts';
import type { PortfolioPageId } from '../../shared/types.ts';
import { PORTFOLIO_PAGES } from '../router/index.ts';
import { SHELL_LABEL_KEY, resolveShellLabel } from '../shellCopy.ts';

function toPortfolioDevice(device: DisplayDeviceInput): DeviceContext {
  const clientClass = device.clientClass === 'smart-tv'
    ? CLIENT_CLASS.tv
    : device.clientClass === CLIENT_CLASS.mobile
      ? CLIENT_CLASS.mobile
      : CLIENT_CLASS.desktop;
  const inputMode =
    device.inputMode === INPUT_MODE.dpad || device.inputMode === INPUT_MODE.touch
      ? device.inputMode
      : INPUT_MODE.pointer;

  return { clientClass, inputMode };
}

/** Parses a layout mode string into a valid `DisplayLayoutMode` or `null`. */
export function parseShellLayoutMode(raw: string): DisplayLayoutMode | null {
  if (isDisplayLayoutMode(raw) || raw === 'mobile-landscape') {
    return raw;
  }

  return null;
}

/** Adapts the portfolio Display Matrix controller to `@openwebclient/ui-chrome`'s `ContainerDisplayMatrixController`. */
export function createShellMatrixAdapter(
  ctrl: DisplayMatrixController,
  shellEl: HTMLElement,
): ContainerDisplayMatrixController {
  const sbcCtrl = sbcBindDisplayMatrix(shellEl, { targetId: 'desktop-web', clientClass: 'browser' });

  return {
    getLayout: () => sbcCtrl.getLayout(),
    setStrictBinding: (enabled) => {
      ctrl.setStrictBinding(enabled);
      return sbcCtrl.setStrictBinding(enabled);
    },
    setOverrideMode: (mode) => {
      if (mode && mode !== 'mobile-landscape') ctrl.setOverrideMode(mode);
      else ctrl.setOverrideMode(null);
      return sbcCtrl.setOverrideMode(mode);
    },
    setOverrideScale: (scale01) => {
      ctrl.setOverrideScale(scale01);
      return sbcCtrl.setOverrideScale(scale01);
    },
    setOverrideDimensions: (dims) => {
      ctrl.setSimulatedViewport(dims);
      return sbcCtrl.setOverrideDimensions(dims);
    },
    setDeviceContext: (device) => {
      ctrl.setSimulatedViewport(null, toPortfolioDevice(device));
      return sbcCtrl.setDeviceContext(device);
    },
    refresh: () => sbcCtrl.refresh(),
    disconnect: () => sbcCtrl.disconnect(),
  };
}

/** Builds the `<sbc-devtools-overlay>` snapshot for the active portfolio route and Display Matrix state. */
export function buildPortfolioDevToolsSnapshot(
  sbcMatrix: ContainerDisplayMatrixController,
  activePageId: PortfolioPageId,
  basePath: string,
): DevToolsSnapshot {
  const layout = sbcMatrix.getLayout();
  const pageMeta = PORTFOLIO_PAGES.find((p) => p.id === activePageId);
  if (!pageMeta) throw new Error(`Unknown portfolio view ID: "${String(activePageId)}"`);
  const themeId = getActiveTheme().id ?? 'midnight-cinema';

  return {
    targetId: 'desktop-web',
    targetOptions: DEVICE_TARGET_OPTIONS.map(({ id, label }) => ({ id, label })),
    themeId,
    themeOptions: THEME_CATALOG.map(({ id, label }) => ({ id, label })),
    capabilitySummary: resolveShellLabel(SHELL_LABEL_KEY.devtoolsCapabilitySummary),
    route: pageMeta.path,
    basePath,
    flags: { 'displayMatrix.strictBinding': layout.strictBinding },
    layoutControl: {
      activeMode: layout.mode,
      navChrome: layout.navChrome,
      strictBinding: layout.strictBinding,
      isOverridden: layout.isOverridden,
      overrideMode: layout.strictBinding ? 'auto' : layout.mode,
      scale01: layout.scale01,
      containerWidth: layout.containerWidth,
      containerHeight: layout.containerHeight,
      modeOptions: SHELL_LAYOUT_MODE_OPTIONS,
    },
    qos: {
      theme: themeId,
      strictBinding: layout.strictBinding,
      publishedPackages: readTotalPublishedPackages(),
    },
  };
}

/** Reads a typed string property from a `CustomEvent.detail` object without unsafe casts. */
export function readEventDetailField<T>(ev: Event, key: string): T | undefined {
  if (!(ev instanceof CustomEvent) || typeof ev.detail !== 'object' || ev.detail === null) {
    return undefined;
  }

  return Reflect.get(ev.detail, key);
}

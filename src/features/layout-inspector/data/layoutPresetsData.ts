import {
  LAYOUT_BREAKPOINT_TICKS,
  LAYOUT_INSPECTOR_PRESETS,
  type LayoutInspectorDevicePreset,
} from '@openwebclient/ui-chrome/inspector';
import { CLIENT_CLASS, INPUT_MODE, type DeviceContext } from '../../../shared/platform/index.ts';
import { DISPLAY_LAYOUT_MODE } from '../state/displayLayoutMode.ts';

/** Device preset used by the progressive-disclosure Layout & Device Dogfooding Inspector. */
export interface LayoutDevicePreset {
  readonly id: string;
  readonly label: string;
  readonly width: number;
  readonly height: number;
  readonly deviceContext: DeviceContext;
}

const PRESET_ID_MAP: Readonly<Record<string, string>> = Object.freeze({
  'mobile-portrait': 'mobile-touch',
  'tablet-split': 'tablet',
  'desktop-standard': 'desktop',
  'desktop-wide': 'wide',
});

function toPortfolioDeviceContext(preset: LayoutInspectorDevicePreset): DeviceContext {
  const clientClass =
    preset.device.clientClass === 'smart-tv'
      ? CLIENT_CLASS.tv
      : preset.device.targetId === 'mobile-web'
        ? preset.id === DISPLAY_LAYOUT_MODE['tablet-split']
          ? CLIENT_CLASS.tablet
          : CLIENT_CLASS.mobile
        : CLIENT_CLASS.desktop;
  const inputMode =
    preset.device.inputMode === INPUT_MODE.dpad || preset.device.inputMode === INPUT_MODE.touch
      ? preset.device.inputMode
      : INPUT_MODE.pointer;

  return Object.freeze({ clientClass, inputMode });
}

/** Real-world DeviceContext presets derived from `@openwebclient/ui-chrome/inspector`. */
export const LAYOUT_DEVICE_PRESETS: ReadonlyArray<LayoutDevicePreset> = Object.freeze(
  LAYOUT_INSPECTOR_PRESETS.map((preset) =>
    Object.freeze({
      id: PRESET_ID_MAP[preset.id] ?? preset.id,
      label: preset.label,
      width: preset.width,
      height: preset.height,
      deviceContext: toPortfolioDeviceContext(preset),
    }),
  ),
);

/** Canonical breakpoint ticks re-exported from `@openwebclient/ui-chrome/inspector`. */
export const SCALE_BREAKPOINT_TICKS: ReadonlyArray<number> = LAYOUT_BREAKPOINT_TICKS;

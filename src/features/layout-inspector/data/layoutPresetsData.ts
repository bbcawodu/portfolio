import type { DeviceContext } from '../../../shared/platform/index.ts';

/** Device preset used by the progressive-disclosure Layout & Device Dogfooding Inspector. */
export interface LayoutDevicePreset {
  readonly id: string;
  readonly label: string;
  readonly width: number;
  readonly height: number;
  readonly deviceContext: DeviceContext;
}

/** Real-world DeviceContext presets covering touch mobile, short-height landscape, tablet, desktop, wide, and 10ft TV. */
export const LAYOUT_DEVICE_PRESETS: ReadonlyArray<LayoutDevicePreset> = Object.freeze([
  {
    id: 'mobile-touch',
    label: 'Mobile 390×844 Touch',
    width: 390,
    height: 844,
    deviceContext: Object.freeze({ clientClass: 'mobile', inputMode: 'touch' }),
  },
  {
    id: 'mobile-landscape',
    label: 'Landscape 667×375 Short-H',
    width: 667,
    height: 375,
    deviceContext: Object.freeze({ clientClass: 'mobile', inputMode: 'touch' }),
  },
  {
    id: 'tablet',
    label: 'Tablet 768×1024',
    width: 768,
    height: 1024,
    deviceContext: Object.freeze({ clientClass: 'tablet', inputMode: 'touch' }),
  },
  {
    id: 'desktop',
    label: 'Desktop 1280×720',
    width: 1280,
    height: 720,
    deviceContext: Object.freeze({ clientClass: 'desktop', inputMode: 'pointer' }),
  },
  {
    id: 'wide',
    label: 'Wide 1600×900',
    width: 1600,
    height: 900,
    deviceContext: Object.freeze({ clientClass: 'desktop', inputMode: 'pointer' }),
  },
  {
    id: 'tv-720p',
    label: 'TV 720p D-Pad',
    width: 1280,
    height: 720,
    deviceContext: Object.freeze({ clientClass: 'tv', inputMode: 'dpad' }),
  },
  {
    id: 'tv-1080p',
    label: 'TV 1080p D-Pad',
    width: 1920,
    height: 1080,
    deviceContext: Object.freeze({ clientClass: 'tv', inputMode: 'dpad' }),
  },
]);

/** Canonical breakpoint ticks rendered beneath the 0 -> 1 continuous dogfooding scrub bar. */
export const SCALE_BREAKPOINT_TICKS: ReadonlyArray<number> = Object.freeze([320, 640, 1024, 1440, 1920]);

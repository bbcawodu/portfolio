import {
  applyDisplayTheme,
  applyTheme,
  getActiveTheme,
  getThemeCatalogEntry,
  loadThemePreset,
  type SbcThemeMode,
  type ThemeDefinition,
} from '@openwebclient/ui-tokens/theme';
import { prefersReducedMotion, readStorageItem, writeStorageItem } from '../../../shared/platform/index.ts';
import { THEME_ATTR, THEME_POLARITY } from '../../../shared/config/index.ts';
import { PORTFOLIO_ICONS } from '../../../components/icons.ts';
import { syncPresetFavicon, syncThemeFavicon } from '../utils/index.ts';

const THEME_KEY = 'ba-portfolio-theme';
export const THEME_PRESET_KEY = 'ba-portfolio-theme-preset-v1';

/** Resolves the explicitly saved theme preset ID from localStorage, or `null` to keep the editorial gold default. */
export function resolveInitialThemePresetId(): string | null {
  const saved = readStorageItem('local', THEME_PRESET_KEY);
  return saved && getThemeCatalogEntry(saved) ? saved : null;
}

/** Lazily loads and applies any of the 12 WCAG AA theme presets from `@openwebclient/ui-tokens`. */
export async function applyPortfolioThemePreset(
  presetId: string,
  persist = true,
): Promise<ThemeDefinition> {
  const preset = await loadThemePreset(presetId);
  const resolvedId = preset.id ?? presetId;
  const polarity = preset.polarity ?? THEME_POLARITY.dark;
  const docEl = typeof document !== 'undefined' ? document.documentElement : null;

  applyTheme(preset, undefined, docEl);

  if (docEl) {
    docEl.setAttribute(THEME_ATTR.polarity, polarity);
    docEl.setAttribute(THEME_ATTR.preset, resolvedId);
    if (docEl.style) docEl.style.colorScheme = polarity;
  }

  syncPresetFavicon(resolvedId, preset.palette);

  if (persist) {
    writeStorageItem('local', THEME_PRESET_KEY, resolvedId);
    writeStorageItem('local', THEME_KEY, polarity);
  }

  return preset;
}

/** Toggles between the active preset's paired dark/light WCAG AA preset. */
export async function togglePortfolioThemePolarity(): Promise<ThemeDefinition> {
  const active = getActiveTheme();
  const entry = getThemeCatalogEntry(active.id);
  const currentPolarity = typeof document !== 'undefined'
    ? document.documentElement?.getAttribute(THEME_ATTR.polarity)
    : active.polarity;
  const targetId = entry && entry.polarity === currentPolarity
    ? entry.pairedId
    : currentPolarity === THEME_POLARITY.light
      ? 'midnight-cinema'
      : 'daylight-cinema';
  return applyPortfolioThemePreset(targetId, true);
}

/** Applies light/dark theme attribute, `--sbc-*` polarity tokens, and storage persistence via `@openwebclient/ui-tokens/theme`. */
export function applyPortfolioTheme(mode: SbcThemeMode): SbcThemeMode {
  const applied = applyDisplayTheme(mode, THEME_KEY, {
    targetRoot: document.documentElement,
    storage: {
      getItem: (key) => readStorageItem('local', key),
      setItem: (key, value) => writeStorageItem('local', key, value),
    },
  });
  syncThemeFavicon(
    applied === THEME_POLARITY.light
      ? { id: 'editorial-gold-light', accent: '#b45309', accentStrong: '#92400e' }
      : { id: 'editorial-gold-dark', accent: '#e5a93c', accentStrong: '#f2be5c' },
  );
  return applied;
}

/** Switches light/dark theme with reduced-motion-safe View Transitions radial reveal. */
export function toggleThemeWithTransition(btn: HTMLButtonElement): void {
  const root = document.documentElement;
  const next: SbcThemeMode =
    root.getAttribute(THEME_ATTR.polarity) === THEME_POLARITY.light
      ? THEME_POLARITY.dark
      : THEME_POLARITY.light;

  const apply = (): void => {
    applyPortfolioTheme(next);
    btn.innerHTML = next === THEME_POLARITY.light ? PORTFOLIO_ICONS.moon : PORTFOLIO_ICONS.sun;
  };

  const vtDoc: {
    startViewTransition?: (cb: () => void) => { ready?: Promise<void>; finished?: Promise<void> };
  } = document;
  if (typeof vtDoc.startViewTransition !== 'function' || prefersReducedMotion()) {
    apply();
    return;
  }

  root.classList.add('vt-theme-radial');
  const rect = btn.getBoundingClientRect();
  const x = rect.left + rect.width / 2;
  const y = rect.top + rect.height / 2;
  const radius = Math.hypot(
    Math.max(x, window.innerWidth - x),
    Math.max(y, window.innerHeight - y),
  );

  const vt = vtDoc.startViewTransition(apply);

  if (vt?.finished instanceof Promise) {
    void vt.finished
      .catch(() => { /* ignore aborted rapid View Transitions */ })
      .finally(() => { root.classList.remove('vt-theme-radial'); });
  }

  const ready = vt?.ready;
  if (!(ready instanceof Promise)) return;

  void ready
    .then(() => {
      document.documentElement.animate(
        { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
        { duration: 480, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', pseudoElement: '::view-transition-new(root)' },
      );
    })
    .catch(() => { /* ignore aborted rapid View Transitions */ });
}

/** Marks every `.reveal` element visible immediately so below-the-fold or filtered cards never stall at opacity 0. */
export function revealAllElements(rootEl: HTMLElement): void {
  rootEl.querySelectorAll<HTMLElement>('.reveal').forEach((el) => {
    el.classList.add('in');
  });
}

/** Immediately reveals all cards on mount/navigation so no section ever stalls invisible on full-page or filter views. */
export function bindRevealObserver(rootEl: HTMLElement): () => void {
  revealAllElements(rootEl);
  return () => {};
}

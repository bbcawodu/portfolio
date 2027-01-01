/** Frozen enum of supported theme polarity values. */
export const THEME_POLARITY = Object.freeze({
  light: 'light',
  dark: 'dark',
} as const);

/** Theme polarity (`'light' | 'dark'`). */
export type ThemePolarity = (typeof THEME_POLARITY)[keyof typeof THEME_POLARITY];

/** Runtime guard verifying whether an unknown value is a valid `ThemePolarity`. */
export function isThemePolarity(value: unknown): value is ThemePolarity {
  return value === THEME_POLARITY.light || value === THEME_POLARITY.dark;
}

/** Frozen enum of root DOM attributes used to stamp active theme state. */
export const THEME_ATTR = Object.freeze({
  polarity: 'data-theme',
  preset: 'data-theme-preset',
} as const);

/** Root DOM attribute name for theme state. */
export type ThemeAttr = (typeof THEME_ATTR)[keyof typeof THEME_ATTR];

/** Runtime guard verifying whether an unknown value is a valid `ThemeAttr`. */
export function isThemeAttr(value: unknown): value is ThemeAttr {
  return value === THEME_ATTR.polarity || value === THEME_ATTR.preset;
}

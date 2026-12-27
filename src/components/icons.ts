import type { SkillIconKey } from '../shared/data/index.ts';

function svgIcon(body: string, size = 16): string {
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;
}

/** Monochrome 1.75px-stroke SVG icon set replacing raw emojis in product chrome (RFC-001 §10.8). */
export const PORTFOLIO_ICONS = Object.freeze({
  sun: svgIcon('<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/>'),
  moon: svgIcon('<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>'),
  menu: svgIcon('<path d="M4 7h16M4 12h16M4 17h16"/>'),
  close: svgIcon('<path d="M18 6 6 18M6 6l12 12"/>'),
  shield: svgIcon('<path d="M12 3 4 7v5c0 5 3.5 8.5 8 10 4.5-1.5 8-5 8-10V7l-8-4z"/><path d="m9 12 2 2 4-4"/>', 15),
  tv: svgIcon('<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M8 21h8"/>', 15),
  video: svgIcon('<rect x="2" y="6" width="14" height="12" rx="2"/><path d="m22 8-6 4 6 4V8z"/>', 15),
  cloud: svgIcon('<path d="M17.5 19H7a4 4 0 0 1-.4-7.98A6 6 0 0 1 18.2 9.5a3.5 3.5 0 0 1-.7 9.5z"/>', 15),
  terminal: svgIcon('<path d="m4 17 6-5-6-5M12 19h8"/>', 15),
  book: svgIcon('<path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20"/>', 15),
  layout: svgIcon('<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M9 3v18M9 12h12"/>', 15),
});

/** Resolves the monochrome SVG markup for a skill domain header. */
export function renderSkillIconSvg(key: SkillIconKey): string {
  return PORTFOLIO_ICONS[key];
}

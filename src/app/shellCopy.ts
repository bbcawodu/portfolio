/** Typed i18n key catalog for the portfolio shell, footer, and contact chrome. */
export const SHELL_LABEL_KEY = Object.freeze({
  skipToMain: 'shell.skipToMain',
  personaAria: 'shell.persona.aria',
  tourAria: 'shell.tour.aria',
  footerAria: 'shell.footer.aria',
  backToOverview: 'shell.footer.backToOverview',
  footerEndNote: 'shell.footer.endNote',
  glossaryHeading: 'shell.footer.glossaryHeading',
  contactAria: 'shell.contact.aria',
  contactLinkedIn: 'shell.contact.linkedIn',
  contactEmail: 'shell.contact.email',
  contactGitHub: 'shell.contact.gitHub',
  contactNpm: 'shell.contact.npm',
  cleanRoomLabel: 'shell.footer.cleanRoomLabel',
} as const);

export type ShellLabelKey = (typeof SHELL_LABEL_KEY)[keyof typeof SHELL_LABEL_KEY];

export type ShellLabelTranslator = (key: ShellLabelKey) => string | undefined;

export function isShellLabelKey(value: unknown): value is ShellLabelKey {
  return typeof value === 'string' && Object.values(SHELL_LABEL_KEY).some((key) => key === value);
}

/** Canonical English copy defaults for the portfolio shell, footer, and contact chrome. */
export const DEFAULT_SHELL_LABELS: Readonly<Record<ShellLabelKey, string>> = Object.freeze({
  [SHELL_LABEL_KEY.skipToMain]: 'Skip to main content',
  [SHELL_LABEL_KEY.personaAria]: '6-Role Stakeholder Deep Dive',
  [SHELL_LABEL_KEY.tourAria]: 'Interactive Guided Walkthrough',
  [SHELL_LABEL_KEY.footerAria]: 'Contact and Where to Go Next',
  [SHELL_LABEL_KEY.backToOverview]: 'Back to Overview →',
  [SHELL_LABEL_KEY.footerEndNote]:
    'You have reached the end of the portfolio — connect directly below or return to Overview.',
  [SHELL_LABEL_KEY.glossaryHeading]: 'Systems, Streaming & Platform Glossary',
  [SHELL_LABEL_KEY.contactAria]: 'Direct Contact Information',
  [SHELL_LABEL_KEY.contactLinkedIn]: 'LinkedIn ↗',
  [SHELL_LABEL_KEY.contactEmail]: 'awodubradley@gmail.com ↗',
  [SHELL_LABEL_KEY.contactGitHub]: 'GitHub (@bbcawodu) ↗',
  [SHELL_LABEL_KEY.contactNpm]: 'npm Packages ↗',
  [SHELL_LABEL_KEY.cleanRoomLabel]: 'Clean-Room Independence Notice:',
});

/** Resolves a shell chrome copy label via optional translator `t` with canonical English fallback. */
export function resolveShellLabel(key: ShellLabelKey, t?: ShellLabelTranslator): string {
  return t?.(key) ?? DEFAULT_SHELL_LABELS[key];
}

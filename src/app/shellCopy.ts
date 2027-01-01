/** Typed i18n key catalog for the portfolio shell, footer, contact chrome, and controllers. */
export const SHELL_LABEL_KEY = Object.freeze({
  skipToMain: 'shell.skipToMain',
  profileName: 'shell.profile.name',
  profileInitials: 'shell.profile.initials',
  personaAria: 'shell.persona.aria',
  personaHeading: 'shell.persona.heading',
  tourAria: 'shell.tour.aria',
  tourHeading: 'shell.tour.heading',
  tourStepCta: 'shell.tour.stepCta',
  tourAllDoneToast: 'shell.tour.allDoneToast',
  footerAria: 'shell.footer.aria',
  backToOverview: 'shell.footer.backToOverview',
  footerEndNote: 'shell.footer.endNote',
  glossaryHeading: 'shell.footer.glossaryHeading',
  contactAria: 'shell.contact.aria',
  contactRole: 'shell.contact.role',
  contactLocation: 'shell.contact.location',
  contactLinkedIn: 'shell.contact.linkedIn',
  contactEmail: 'shell.contact.email',
  contactGitHub: 'shell.contact.gitHub',
  contactNpm: 'shell.contact.npm',
  cleanRoomLabel: 'shell.footer.cleanRoomLabel',
  cleanRoomBody: 'shell.footer.cleanRoomBody',
  provenanceLink: 'shell.footer.provenanceLink',
  themeUpdatedFallback: 'shell.theme.updatedFallback',
  mediaFallbackLabel: 'shell.media.fallbackLabel',
  devtoolsCapabilitySummary: 'shell.devtools.capabilitySummary',
} as const);

export type ShellLabelKey = (typeof SHELL_LABEL_KEY)[keyof typeof SHELL_LABEL_KEY];

export type ShellLabelTranslator = (key: ShellLabelKey) => string | undefined;

export function isShellLabelKey(value: unknown): value is ShellLabelKey {
  return typeof value === 'string' && Object.values(SHELL_LABEL_KEY).some((key) => key === value);
}

/** Canonical English copy defaults for the portfolio shell, footer, contact chrome, and controllers. */
export const DEFAULT_SHELL_LABELS: Readonly<Record<ShellLabelKey, string>> = Object.freeze({
  [SHELL_LABEL_KEY.skipToMain]: 'Skip to main content',
  [SHELL_LABEL_KEY.profileName]: 'Bradley Awodu',
  [SHELL_LABEL_KEY.profileInitials]: 'BA',
  [SHELL_LABEL_KEY.personaAria]: '6-Role Stakeholder Deep Dive',
  [SHELL_LABEL_KEY.personaHeading]: 'Evaluate Bradley Awodu By Role',
  [SHELL_LABEL_KEY.tourAria]: 'Interactive Guided Walkthrough',
  [SHELL_LABEL_KEY.tourHeading]: 'Try 4 Live Engineering Proofs',
  [SHELL_LABEL_KEY.tourStepCta]: 'Try Step',
  [SHELL_LABEL_KEY.tourAllDoneToast]: 'All 4 live proofs verified!',
  [SHELL_LABEL_KEY.footerAria]: 'Contact and Where to Go Next',
  [SHELL_LABEL_KEY.backToOverview]: 'Back to Overview →',
  [SHELL_LABEL_KEY.footerEndNote]:
    'You have reached the end of the portfolio — connect directly below or return to Overview.',
  [SHELL_LABEL_KEY.glossaryHeading]: 'Systems, Streaming & Platform Glossary',
  [SHELL_LABEL_KEY.contactAria]: 'Direct Contact Information',
  [SHELL_LABEL_KEY.contactRole]: 'Staff / Principal Client Platform, Streaming & Systems Engineer',
  [SHELL_LABEL_KEY.contactLocation]: 'Remote US / Chicago / Global',
  [SHELL_LABEL_KEY.contactLinkedIn]: 'LinkedIn ↗',
  [SHELL_LABEL_KEY.contactEmail]: 'awodubradley@gmail.com ↗',
  [SHELL_LABEL_KEY.contactGitHub]: 'GitHub (@bbcawodu) ↗',
  [SHELL_LABEL_KEY.contactNpm]: 'npm Packages ↗',
  [SHELL_LABEL_KEY.cleanRoomLabel]: 'Clean-Room Independence Notice:',
  [SHELL_LABEL_KEY.cleanRoomBody]:
    'All open-source systems and npm packages showcased on this site are independent personal clean-room works authored on personal time and equipment using public specifications, unaffiliated with any current or former employer.',
  [SHELL_LABEL_KEY.provenanceLink]: 'PROVENANCE.md ↗',
  [SHELL_LABEL_KEY.themeUpdatedFallback]: 'Updated',
  [SHELL_LABEL_KEY.mediaFallbackLabel]: 'Live preview unavailable',
  [SHELL_LABEL_KEY.devtoolsCapabilitySummary]: 'Build-Once Multi-Cloud · 12 WCAG AA Themes',
});

/** Resolves a shell chrome copy label via optional translator `t` with canonical English fallback. */
export function resolveShellLabel(key: ShellLabelKey, t?: ShellLabelTranslator): string {
  return t?.(key) ?? DEFAULT_SHELL_LABELS[key];
}

/** Formats the footer page counter kicker. */
export function formatPageCounter(index: number, total: number, navLabel: string): string {
  return `Page ${index + 1} of ${total} · ${navLabel}`;
}

/** Formats the footer "Next up" summary line. */
export function formatNextUpSummary(summary: string): string {
  return `Next up: ${summary}`;
}

/** Formats the previous-page CTA button label. */
export function formatPrevPageLabel(navLabel: string): string {
  return `← ${navLabel}`;
}

/** Formats the next-page CTA button label. */
export function formatNextPageLabel(navLabel: string): string {
  return `Next: ${navLabel} →`;
}

/** Formats the live route announcement text for screen readers. */
export function formatRouteStatus(navLabel: string, title: string): string {
  return `Viewing ${navLabel} — ${title}`;
}

/** Formats the theme change toast notification. */
export function formatThemeToast(label?: string): string {
  return `Theme: ${label ?? DEFAULT_SHELL_LABELS[SHELL_LABEL_KEY.themeUpdatedFallback]}`;
}

/** Formats the 0→1 containment sweep toast notification. */
export function formatSweepToast(totalLeaks: number, totalSteps: number): string {
  return `0→1 Sweep: ${totalLeaks} leak(s) across ${totalSteps} sizes`;
}

/** Formats the live filter result count status announcement. */
export function formatFilterStatus(
  visibleCount: number,
  totalCount: number,
  noun: string,
  activeLabel: string,
): string {
  return `Showing ${visibleCount} of ${totalCount} ${noun} · ${activeLabel}`;
}

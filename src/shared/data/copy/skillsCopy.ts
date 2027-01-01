/** Typed i18n key catalog for skill domain group headings. */
export const SKILLS_LABEL_KEY = Object.freeze({
  clientLivingRoom: 'skills.group.clientLivingRoom',
  videoStreaming: 'skills.group.videoStreaming',
  cloudEdge: 'skills.group.cloudEdge',
  backendTooling: 'skills.group.backendTooling',
} as const);

export type SkillsLabelKey = (typeof SKILLS_LABEL_KEY)[keyof typeof SKILLS_LABEL_KEY];

export type SkillsLabelTranslator = (key: SkillsLabelKey) => string | undefined;

export function isSkillsLabelKey(value: unknown): value is SkillsLabelKey {
  return typeof value === 'string' && Object.values(SKILLS_LABEL_KEY).some((key) => key === value);
}

/** Canonical English copy defaults for skill domain group headings. */
export const DEFAULT_SKILLS_LABELS: Readonly<Record<SkillsLabelKey, string>> = Object.freeze({
  [SKILLS_LABEL_KEY.clientLivingRoom]: 'Client & Living Room',
  [SKILLS_LABEL_KEY.videoStreaming]: 'Video & Streaming',
  [SKILLS_LABEL_KEY.cloudEdge]: 'Cloud & Edge Delivery',
  [SKILLS_LABEL_KEY.backendTooling]: 'Backend & Tooling',
});

/** Resolves a skills group heading via optional translator `t` with canonical English fallback. */
export function resolveSkillsLabel(key: SkillsLabelKey, t?: SkillsLabelTranslator): string {
  return t?.(key) ?? DEFAULT_SKILLS_LABELS[key];
}

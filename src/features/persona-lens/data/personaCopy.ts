/** Typed i18n key catalog for persona hero lens tabs, CTAs, and panel headers. */
export const PERSONA_LABEL_KEY = Object.freeze({
  defaultTab: 'persona.default.tab',
  defaultCta: 'persona.default.cta',
  defaultPanelLeft: 'persona.default.panelLeft',
  defaultPanelRight: 'persona.default.panelRight',
  designerTab: 'persona.designer.tab',
  designerCta: 'persona.designer.cta',
  engineerTab: 'persona.engineer.tab',
  engineerCta: 'persona.engineer.cta',
  managerTab: 'persona.manager.tab',
  managerCta: 'persona.manager.cta',
  executiveTab: 'persona.executive.tab',
  executiveCta: 'persona.executive.cta',
  founderTab: 'persona.founder.tab',
  founderCta: 'persona.founder.cta',
  researcherTab: 'persona.researcher.tab',
  researcherCta: 'persona.researcher.cta',
} as const);

export type PersonaLabelKey = (typeof PERSONA_LABEL_KEY)[keyof typeof PERSONA_LABEL_KEY];

export type PersonaLabelTranslator = (key: PersonaLabelKey) => string | undefined;

export function isPersonaLabelKey(value: unknown): value is PersonaLabelKey {
  return typeof value === 'string' && Object.values(PERSONA_LABEL_KEY).some((key) => key === value);
}

/** Canonical English copy defaults for persona hero lens tabs, CTAs, and panel headers. */
export const DEFAULT_PERSONA_LABELS: Readonly<Record<PersonaLabelKey, string>> = Object.freeze({
  [PERSONA_LABEL_KEY.defaultTab]: 'Default',
  [PERSONA_LABEL_KEY.defaultCta]: 'Funimation & Crunchyroll Impact →',
  [PERSONA_LABEL_KEY.defaultPanelLeft]: 'Structural Impact & Leverage',
  [PERSONA_LABEL_KEY.defaultPanelRight]: 'Verified Record',
  [PERSONA_LABEL_KEY.designerTab]: 'Designer',
  [PERSONA_LABEL_KEY.designerCta]: 'Explore Live Cinema UI & Demos →',
  [PERSONA_LABEL_KEY.engineerTab]: 'Staff Eng',
  [PERSONA_LABEL_KEY.engineerCta]: 'Inspect Live Systems & Architecture →',
  [PERSONA_LABEL_KEY.managerTab]: 'EM / PM',
  [PERSONA_LABEL_KEY.managerCta]: 'Review Delivery Record & Impact →',
  [PERSONA_LABEL_KEY.executiveTab]: 'CTO',
  [PERSONA_LABEL_KEY.executiveCta]: 'Inspect Tooling & ROI Breakdown →',
  [PERSONA_LABEL_KEY.founderTab]: 'Founder / CEO',
  [PERSONA_LABEL_KEY.founderCta]: 'See Startup Cost & Velocity ROI →',
  [PERSONA_LABEL_KEY.researcherTab]: 'Researcher',
  [PERSONA_LABEL_KEY.researcherCta]: 'Run WebGL, 2-Bit DNA & PnL Labs →',
});

/** Resolves a persona hero copy label via optional translator `t` with canonical English fallback. */
export function resolvePersonaLabel(key: PersonaLabelKey, t?: PersonaLabelTranslator): string {
  return t?.(key) ?? DEFAULT_PERSONA_LABELS[key];
}

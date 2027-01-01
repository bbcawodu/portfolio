/** Typed i18n key catalog for stakeholder perspectives tab labels & role titles. */
export const PERSPECTIVES_LABEL_KEY = Object.freeze({
  defaultTab: 'perspectives.default.tab',
  defaultTitle: 'perspectives.default.title',
  designerTab: 'perspectives.designer.tab',
  designerTitle: 'perspectives.designer.title',
  engineerTab: 'perspectives.engineer.tab',
  engineerTitle: 'perspectives.engineer.title',
  managerTab: 'perspectives.manager.tab',
  managerTitle: 'perspectives.manager.title',
  executiveTab: 'perspectives.executive.tab',
  executiveTitle: 'perspectives.executive.title',
  founderTab: 'perspectives.founder.tab',
  founderTitle: 'perspectives.founder.title',
  researcherTab: 'perspectives.researcher.tab',
  researcherTitle: 'perspectives.researcher.title',
} as const);

export type PerspectivesLabelKey =
  (typeof PERSPECTIVES_LABEL_KEY)[keyof typeof PERSPECTIVES_LABEL_KEY];

export type PerspectivesLabelTranslator = (key: PerspectivesLabelKey) => string | undefined;

export function isPerspectivesLabelKey(value: unknown): value is PerspectivesLabelKey {
  return (
    typeof value === 'string' && Object.values(PERSPECTIVES_LABEL_KEY).some((key) => key === value)
  );
}

/** Canonical English copy defaults for stakeholder perspectives tab labels & role titles. */
export const DEFAULT_PERSPECTIVES_LABELS: Readonly<Record<PerspectivesLabelKey, string>> =
  Object.freeze({
    [PERSPECTIVES_LABEL_KEY.defaultTab]: 'Default',
    [PERSPECTIVES_LABEL_KEY.defaultTitle]:
      'Full-Spectrum Overview · Multi-OEM Streaming & Platform Systems',
    [PERSPECTIVES_LABEL_KEY.designerTab]: 'Product Designer',
    [PERSPECTIVES_LABEL_KEY.designerTitle]: 'Product & Design Systems Craft',
    [PERSPECTIVES_LABEL_KEY.engineerTab]: 'Staff Engineer',
    [PERSPECTIVES_LABEL_KEY.engineerTitle]: 'Staff / Principal Systems Architecture',
    [PERSPECTIVES_LABEL_KEY.managerTab]: 'EM / PM',
    [PERSPECTIVES_LABEL_KEY.managerTitle]: 'Engineering Manager & Product Delivery',
    [PERSPECTIVES_LABEL_KEY.executiveTab]: 'CTO',
    [PERSPECTIVES_LABEL_KEY.executiveTitle]: 'VP of Engineering & CTO Executive Rollup',
    [PERSPECTIVES_LABEL_KEY.founderTab]: 'Founder / CEO',
    [PERSPECTIVES_LABEL_KEY.founderTitle]: 'Founder & CEO · Capital Efficiency & Speed',
    [PERSPECTIVES_LABEL_KEY.researcherTab]: 'Academic / CS Researcher',
    [PERSPECTIVES_LABEL_KEY.researcherTitle]: 'Academic & CS Researcher · First-Principles Rigor',
  });

/** Resolves a stakeholder perspective copy label via optional translator `t` with canonical English fallback. */
export function resolvePerspectivesLabel(
  key: PerspectivesLabelKey,
  t?: PerspectivesLabelTranslator,
): string {
  return t?.(key) ?? DEFAULT_PERSPECTIVES_LABELS[key];
}

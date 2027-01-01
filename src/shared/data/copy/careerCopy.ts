/** Typed i18n key catalog for career contribution company headings & deliverables. */
export const CAREER_LABEL_KEY = Object.freeze({
  companyCrunchyroll: 'career.company.crunchyroll',
  companyFunimation: 'career.company.funimation',
  deliverableTizenWebos: 'career.deliverable.tizenWebos',
  deliverableMultiOem: 'career.deliverable.multiOem',
  deliverableAdaptiveVideo: 'career.deliverable.adaptiveVideo',
} as const);

export type CareerLabelKey = (typeof CAREER_LABEL_KEY)[keyof typeof CAREER_LABEL_KEY];

export type CareerLabelTranslator = (key: CareerLabelKey) => string | undefined;

export function isCareerLabelKey(value: unknown): value is CareerLabelKey {
  return typeof value === 'string' && Object.values(CAREER_LABEL_KEY).some((key) => key === value);
}

/** Canonical English copy defaults for career contribution company headings & deliverables. */
export const DEFAULT_CAREER_LABELS: Readonly<Record<CareerLabelKey, string>> = Object.freeze({
  [CAREER_LABEL_KEY.companyCrunchyroll]: 'Crunchyroll (Sony Pictures)',
  [CAREER_LABEL_KEY.companyFunimation]: 'Funimation (Sony Pictures)',
  [CAREER_LABEL_KEY.deliverableTizenWebos]:
    '0-to-1 Samsung Tizen & LG webOS Smart TV Apps & Production Launch Leadership',
  [CAREER_LABEL_KEY.deliverableMultiOem]:
    'Multi-OEM Smart TV Unification & Dependency Inversion (180+ Shared Packages)',
  [CAREER_LABEL_KEY.deliverableAdaptiveVideo]:
    'Adaptive Video Playback (dash.js MSE/ABR/DRM) & 2018 Legacy TV Hardening',
});

/** Resolves a career copy label via optional translator `t` with canonical English fallback. */
export function resolveCareerLabel(key: CareerLabelKey, t?: CareerLabelTranslator): string {
  return t?.(key) ?? DEFAULT_CAREER_LABELS[key];
}

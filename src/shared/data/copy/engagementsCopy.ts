/** Frozen enum of `/skills` engagement filter tab IDs. */
export const ENGAGEMENT_FILTER_ID = Object.freeze({
  all: 'all',
  delivery: 'delivery',
  advisory: 'advisory',
  audits: 'audits',
  oss: 'oss',
} as const);

/** Typed i18n key catalog for independent engineering engagement filters & category labels. */
export const ENGAGEMENTS_LABEL_KEY = Object.freeze({
  filterAll: 'engagements.filter.all',
  filterDelivery: 'engagements.filter.delivery',
  filterAdvisory: 'engagements.filter.advisory',
  filterAudits: 'engagements.filter.audits',
  filterOss: 'engagements.filter.oss',
} as const);

export type EngagementsLabelKey = (typeof ENGAGEMENTS_LABEL_KEY)[keyof typeof ENGAGEMENTS_LABEL_KEY];

export type EngagementsLabelTranslator = (key: EngagementsLabelKey) => string | undefined;

export function isEngagementsLabelKey(value: unknown): value is EngagementsLabelKey {
  return (
    typeof value === 'string' && Object.values(ENGAGEMENTS_LABEL_KEY).some((key) => key === value)
  );
}

/** Canonical English copy defaults for engagement filters & category labels. */
export const DEFAULT_ENGAGEMENTS_LABELS: Readonly<Record<EngagementsLabelKey, string>> =
  Object.freeze({
    [ENGAGEMENTS_LABEL_KEY.filterAll]: 'All Models',
    [ENGAGEMENTS_LABEL_KEY.filterDelivery]: 'Delivery & SOW',
    [ENGAGEMENTS_LABEL_KEY.filterAdvisory]: 'Advisory & Retainers',
    [ENGAGEMENTS_LABEL_KEY.filterAudits]: 'Audits & Workshops',
    [ENGAGEMENTS_LABEL_KEY.filterOss]: 'OSS & Products',
  });

/** Resolves an engagements copy label via optional translator `t` with canonical English fallback. */
export function resolveEngagementsLabel(
  key: EngagementsLabelKey,
  t?: EngagementsLabelTranslator,
): string {
  return t?.(key) ?? DEFAULT_ENGAGEMENTS_LABELS[key];
}

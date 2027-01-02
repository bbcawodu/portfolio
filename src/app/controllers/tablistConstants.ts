interface FilterGroupSpec {
  readonly prefix: string;
  readonly tabAttr: `data-${string}`;
  readonly cardClass: `.${string}`;
  readonly cardAttr: `data-${string}`;
}

/** Coupled selectors and dataset keys for a filter tablist group. */
export interface CoupledFilterGroupDom {
  readonly tabSelector: string;
  readonly targetKey: string;
  readonly cardSelector: string;
  readonly cardDatasetKey: string;
  readonly statusSelector: string;
  readonly emptySelector: string;
  readonly panelSelector: string;
}

/** Coupled data-attribute selector and corresponding `HTMLElement.dataset` key. */
export interface CoupledDataTarget {
  readonly attr: `data-${string}`;
  readonly selector: string;
  readonly datasetKey: string;
}

function toDatasetKey(attr: `data-${string}`): string {
  const parts = attr.slice(5).split('-');
  return parts
    .map((part, idx) => (idx === 0 ? part : `${part.charAt(0).toUpperCase()}${part.slice(1)}`))
    .join('');
}

function defineFilterGroupDom(spec: FilterGroupSpec): CoupledFilterGroupDom {
  return Object.freeze({
    tabSelector: `button[${spec.tabAttr}]`,
    targetKey: toDatasetKey(spec.tabAttr),
    cardSelector: `${spec.cardClass}[${spec.cardAttr}]`,
    cardDatasetKey: toDatasetKey(spec.cardAttr),
    statusSelector: `#${spec.prefix}-filter-status`,
    emptySelector: `#${spec.prefix}-filter-empty`,
    panelSelector: `#${spec.prefix}-filter-panel`,
  });
}

function defineDataTarget(attr: `data-${string}`, tagPrefix = ''): CoupledDataTarget {
  return Object.freeze({
    attr,
    selector: `${tagPrefix}[${attr}]`,
    datasetKey: toDatasetKey(attr),
  });
}

/** Coupled filter-group DOM definitions deriving selectors and dataset keys from canonical `data-*` attributes. */
export const FILTER_GROUP_DOM = Object.freeze({
  systems: defineFilterGroupDom({
    prefix: 'systems',
    tabAttr: 'data-filter',
    cardClass: '.sys-card',
    cardAttr: 'data-categories',
  }),
  impact: defineFilterGroupDom({
    prefix: 'impact',
    tabAttr: 'data-company-filter',
    cardClass: '.deliv-card',
    cardAttr: 'data-company',
  }),
  engagements: defineFilterGroupDom({
    prefix: 'engagements',
    tabAttr: 'data-engagement-filter',
    cardClass: '.sys-card',
    cardAttr: 'data-engagement-category',
  }),
} as const);

/** Coupled data-attribute targets for walkthrough step tabs and panels. */
export const WALKTHROUGH_DOM = Object.freeze({
  tab: defineDataTarget('data-walkthrough-step', 'button'),
  panel: defineDataTarget('data-walkthrough-panel'),
} as const);

/** Frozen bare element IDs updated by perspective tab selection. */
export const PERSPECTIVE_ELEMENT_ID = Object.freeze({
  activeRole: 'perspective-active-role',
  summaryHeadline: 'perspective-summary-headline',
} as const);

/** Bare element ID union updated by perspective tab selection. */
export type PerspectiveElementId =
  (typeof PERSPECTIVE_ELEMENT_ID)[keyof typeof PERSPECTIVE_ELEMENT_ID];

/** Runtime guard verifying whether an unknown value is a valid `PerspectiveElementId`. */
export function isPerspectiveElementId(value: unknown): value is PerspectiveElementId {
  return (
    value === PERSPECTIVE_ELEMENT_ID.activeRole ||
    value === PERSPECTIVE_ELEMENT_ID.summaryHeadline
  );
}

/** Coupled data-attribute targets for perspective tabs. */
export const PERSPECTIVE_DATA_TARGET = Object.freeze({
  tab: defineDataTarget('data-perspective-tab', 'button'),
} as const);

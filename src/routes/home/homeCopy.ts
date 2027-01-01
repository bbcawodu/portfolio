/** Typed i18n key catalog for the Overview (`homeView`) route copy. */
export const HOME_LABEL_KEY = Object.freeze({
  lensSelectorAria: 'home.lens.selectorAria',
  lensViewingAs: 'home.lens.viewingAs',
  lensTablistAria: 'home.lens.tablistAria',
  heroKicker: 'home.hero.kicker',
  heroHeadline: 'home.hero.headline',
  heroPrimaryCta: 'home.hero.primaryCta',
  heroSystemsCta: 'home.hero.systemsCta',
  heroBriefCta: 'home.hero.briefCta',
  panelAria: 'home.panel.aria',
  panelLeft: 'home.panel.left',
  panelRight: 'home.panel.right',
  panelFootnote: 'home.panel.footnote',
  orgsAria: 'home.orgs.aria',
  orgsLabel: 'home.orgs.label',
  guideKicker: 'home.guide.kicker',
  guideHeading: 'home.guide.heading',
  guideImpactTag: 'home.guide.impactTag',
  guideImpactTitle: 'home.guide.impactTitle',
  guideSystemsTag: 'home.guide.systemsTag',
  guideSystemsTitle: 'home.guide.systemsTitle',
  guideToolingTag: 'home.guide.toolingTag',
} as const);

export type HomeLabelKey = (typeof HOME_LABEL_KEY)[keyof typeof HOME_LABEL_KEY];

export type HomeLabelTranslator = (key: HomeLabelKey) => string | undefined;

export function isHomeLabelKey(value: unknown): value is HomeLabelKey {
  return typeof value === 'string' && Object.values(HOME_LABEL_KEY).some((key) => key === value);
}

/** Canonical English copy defaults for the Overview (`homeView`) route. */
export const DEFAULT_HOME_LABELS: Readonly<Record<HomeLabelKey, string>> = Object.freeze({
  [HOME_LABEL_KEY.lensSelectorAria]: 'Role framing selector',
  [HOME_LABEL_KEY.lensViewingAs]: 'Viewing as:',
  [HOME_LABEL_KEY.lensTablistAria]: 'Tailor portfolio highlights by role',
  [HOME_LABEL_KEY.heroKicker]: 'Staff Software Engineer · Client Platforms & Streaming',
  [HOME_LABEL_KEY.heroHeadline]: 'I build the client platforms behind the screen.',
  [HOME_LABEL_KEY.heroPrimaryCta]: 'Funimation & Crunchyroll Impact →',
  [HOME_LABEL_KEY.heroSystemsCta]: 'Live Systems & Demos →',
  [HOME_LABEL_KEY.heroBriefCta]: '1-Page Principal Brief (PDF) ↗',
  [HOME_LABEL_KEY.panelAria]: 'Structural Engineering Impact Summary',
  [HOME_LABEL_KEY.panelLeft]: 'Structural Impact & Leverage',
  [HOME_LABEL_KEY.panelRight]: 'Verified Record',
  [HOME_LABEL_KEY.panelFootnote]:
    'Audit footnote: corroborated by multi-year multi-repo production delivery across Smart TV, web, and platform systems (Funimation & Crunchyroll).',
  [HOME_LABEL_KEY.orgsAria]: 'Organizations and Platforms',
  [HOME_LABEL_KEY.orgsLabel]: 'Organizations & Platforms Shipped Across',
  [HOME_LABEL_KEY.guideKicker]: '30-Second Guided Walk-In · Pick Your Path',
  [HOME_LABEL_KEY.guideHeading]: 'Explore by what matters most to you.',
  [HOME_LABEL_KEY.guideImpactTag]: 'For Hiring Managers & Engineering Leaders',
  [HOME_LABEL_KEY.guideImpactTitle]: 'Funimation & Crunchyroll Impact →',
  [HOME_LABEL_KEY.guideSystemsTag]: 'For Architects & Technical Reviewers',
  [HOME_LABEL_KEY.guideSystemsTitle]: 'Live Interactive Systems & Demos →',
  [HOME_LABEL_KEY.guideToolingTag]: 'For Platform & Infra Engineers',
});

/** Resolves an Overview copy label via optional translator `t` with canonical English fallback. */
export function resolveHomeLabel(key: HomeLabelKey, t?: HomeLabelTranslator): string {
  return t?.(key) ?? DEFAULT_HOME_LABELS[key];
}

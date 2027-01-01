/** Typed i18n key catalog for portfolio systems cards & secondary CTAs. */
export const SYSTEMS_LABEL_KEY = Object.freeze({
  mediaComposerTitle: 'systems.mediaComposer.title',
  healthcareTitle: 'systems.healthcare.title',
  healthcareSecondaryCta: 'systems.healthcare.secondaryCta',
  defenseTitle: 'systems.defense.title',
  buildOnceTitle: 'systems.buildOnce.title',
  securityPlaneTitle: 'systems.securityPlane.title',
  bioImagingTitle: 'systems.bioImaging.title',
  financePnlTitle: 'systems.financePnl.title',
} as const);

export type SystemsLabelKey = (typeof SYSTEMS_LABEL_KEY)[keyof typeof SYSTEMS_LABEL_KEY];

export type SystemsLabelTranslator = (key: SystemsLabelKey) => string | undefined;

export function isSystemsLabelKey(value: unknown): value is SystemsLabelKey {
  return typeof value === 'string' && Object.values(SYSTEMS_LABEL_KEY).some((key) => key === value);
}

/** Canonical English copy defaults for portfolio systems cards & secondary CTAs. */
export const DEFAULT_SYSTEMS_LABELS: Readonly<Record<SystemsLabelKey, string>> = Object.freeze({
  [SYSTEMS_LABEL_KEY.mediaComposerTitle]: 'OpenClient Media Composer',
  [SYSTEMS_LABEL_KEY.healthcareTitle]: 'Healthcare / HIPAA Multi-Tenant Clinical Portal',
  [SYSTEMS_LABEL_KEY.healthcareSecondaryCta]: 'Zero-Trust Security Plane ↗',
  [SYSTEMS_LABEL_KEY.defenseTitle]:
    'Defense / Sovereign Air-Gapped Enclave & Flight-Test FMV Console',
  [SYSTEMS_LABEL_KEY.buildOnceTitle]: 'Build-Once-SPA-Platform (Core Open-Source Platform)',
  [SYSTEMS_LABEL_KEY.securityPlaneTitle]: 'OpenClient Security Plane',
  [SYSTEMS_LABEL_KEY.bioImagingTitle]: 'WebGL Bio-Imaging & 2-Bit Genetic Codec Workbench',
  [SYSTEMS_LABEL_KEY.financePnlTitle]: 'Global Financial PnL & Forecast Time-Series Explorer',
});

/** Resolves a systems catalog copy label via optional translator `t` with canonical English fallback. */
export function resolveSystemsLabel(key: SystemsLabelKey, t?: SystemsLabelTranslator): string {
  return t?.(key) ?? DEFAULT_SYSTEMS_LABELS[key];
}

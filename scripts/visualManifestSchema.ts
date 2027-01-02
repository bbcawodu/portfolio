/** Frozen enum of provenance statuses for tracked portfolio visual assets. */
export const VISUAL_ASSET_STATUS = Object.freeze({
  capturedLocalPreview: 'captured-local-preview',
  verifiedExternalBaseline: 'verified-external-baseline',
} as const);

/** Provenance status for a tracked portfolio visual asset. */
export type VisualAssetStatus = (typeof VISUAL_ASSET_STATUS)[keyof typeof VISUAL_ASSET_STATUS];

/** Frozen JSON schema field names for `public/previews/visual-manifest.json`. */
export const VISUAL_MANIFEST_FIELD = Object.freeze({
  schemaVersion: 'schemaVersion', generatedBy: 'generatedBy', entries: 'entries',
  asset: 'asset', surface: 'surface', route: 'route', liveOrigin: 'liveOrigin',
  viewport: 'viewport', dimensions: 'dimensions', owner: 'owner',
  capturedAt: 'capturedAt', sourceCommit: 'sourceCommit', status: 'status', sizeBytes: 'sizeBytes',
} as const);

export const VISUAL_MANIFEST_SCHEMA_VERSION = '1.0';

/** Provenance record describing one image asset under `public/`. */
export interface VisualManifestEntry {
  readonly asset: string;
  readonly surface: string;
  readonly route: string;
  readonly liveOrigin: string;
  readonly viewport: string;
  readonly dimensions: string;
  readonly owner: string;
  readonly capturedAt: string;
  readonly sourceCommit: string;
  readonly status: VisualAssetStatus;
  readonly sizeBytes: number;
}

/** Root schema for `public/previews/visual-manifest.json`. */
export interface VisualManifest {
  readonly schemaVersion: string;
  readonly generatedBy: string;
  readonly entries: ReadonlyArray<VisualManifestEntry>;
}

const VALID_STATUSES: ReadonlySet<string> = new Set(Object.values(VISUAL_ASSET_STATUS));

/** Runtime guard verifying whether an unknown value is a valid `VisualAssetStatus`. */
export function isVisualAssetStatus(value: unknown): value is VisualAssetStatus {
  return typeof value === 'string' && VALID_STATUSES.has(value);
}

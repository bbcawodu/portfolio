import fs from 'node:fs/promises';
import path from 'node:path';
import {
  VISUAL_ASSET_STATUS,
  VISUAL_MANIFEST_FIELD,
  VISUAL_MANIFEST_SCHEMA_VERSION,
  isVisualAssetStatus,
  type VisualManifest,
  type VisualManifestEntry,
} from './visualManifestSchema.ts';

export {
  VISUAL_ASSET_STATUS,
  VISUAL_MANIFEST_FIELD,
  VISUAL_MANIFEST_SCHEMA_VERSION,
  isVisualAssetStatus,
  type VisualAssetStatus,
  type VisualManifest,
  type VisualManifestEntry,
} from './visualManifestSchema.ts';

const isRecord = (value: unknown): value is Record<string, unknown> =>
  Boolean(value) && typeof value === 'object' && !Array.isArray(value);

const strOrEmpty = (rec: Record<string, unknown>, key: string): string => String(rec[key] ?? '');

const REQUIRED_PROVENANCE_FIELDS = Object.freeze([
  VISUAL_MANIFEST_FIELD.capturedAt, VISUAL_MANIFEST_FIELD.sourceCommit,
  VISUAL_MANIFEST_FIELD.owner, VISUAL_MANIFEST_FIELD.route,
] as const);

/** Extracts `{ width, height }` from JPEG SOF0..SOF11 frame headers. */
export function parseJpegDimensions(buf: Buffer): { width: number; height: number } {
  if (buf.length < 4 || buf[0] !== 0xff || buf[1] !== 0xd8) {
    throw new Error('Invalid JPEG header (missing SOI 0xFFD8)');
  }

  let offset = 2;
  while (offset + 4 < buf.length) {
    if (buf[offset] !== 0xff) { offset += 1; continue; }
    const marker = buf[offset + 1] ?? 0;
    if (marker === 0xff || marker === 0x00 || marker === 0xd9) { offset += 1; continue; }
    const segLen = buf.readUInt16BE(offset + 2);
    const isSof = (marker >= 0xc0 && marker <= 0xc3) || (marker >= 0xc5 && marker <= 0xc7) || (marker >= 0xc9 && marker <= 0xcb) || (marker >= 0xcd && marker <= 0xcf);

    if (isSof && offset + 9 <= buf.length) {
      const height = buf.readUInt16BE(offset + 5);
      const width = buf.readUInt16BE(offset + 7);
      if (width > 0 && height > 0) return { width, height };
    }
    if (segLen < 2) break;
    offset += 2 + segLen;
  }

  throw new Error('JPEG SOF dimensions marker not found');
}

/** Upserts an asset entry by `asset` path while preserving order for other entries. */
export function upsertVisualManifestEntry(manifest: VisualManifest, entry: VisualManifestEntry): VisualManifest {
  const idx = manifest.entries.findIndex((item) => item.asset === entry.asset);
  const nextEntries = idx >= 0 ? manifest.entries.map((item, i) => (i === idx ? entry : item)) : [...manifest.entries, entry];
  return { ...manifest, entries: nextEntries };
}

function parseManifestEntry(item: unknown): VisualManifestEntry {
  if (!isRecord(item)) throw new Error('Invalid entry in visual-manifest.json');
  const rawStatus = item[VISUAL_MANIFEST_FIELD.status];
  const rawSize = item[VISUAL_MANIFEST_FIELD.sizeBytes];
  const status = rawStatus === VISUAL_ASSET_STATUS.capturedLocalPreview
    ? VISUAL_ASSET_STATUS.capturedLocalPreview
    : VISUAL_ASSET_STATUS.verifiedExternalBaseline;

  return {
    asset: strOrEmpty(item, VISUAL_MANIFEST_FIELD.asset),
    surface: strOrEmpty(item, VISUAL_MANIFEST_FIELD.surface),
    route: strOrEmpty(item, VISUAL_MANIFEST_FIELD.route),
    liveOrigin: strOrEmpty(item, VISUAL_MANIFEST_FIELD.liveOrigin),
    viewport: strOrEmpty(item, VISUAL_MANIFEST_FIELD.viewport),
    dimensions: strOrEmpty(item, VISUAL_MANIFEST_FIELD.dimensions),
    owner: strOrEmpty(item, VISUAL_MANIFEST_FIELD.owner),
    capturedAt: strOrEmpty(item, VISUAL_MANIFEST_FIELD.capturedAt),
    sourceCommit: strOrEmpty(item, VISUAL_MANIFEST_FIELD.sourceCommit),
    status,
    sizeBytes: typeof rawSize === 'number' ? rawSize : 0,
  };
}

/** Parses raw JSON text into a typed `VisualManifest`. */
export function parseVisualManifestJson(raw: string): VisualManifest {
  const parsed: unknown = JSON.parse(raw);
  const schemaVersion = isRecord(parsed) ? parsed[VISUAL_MANIFEST_FIELD.schemaVersion] : undefined;
  const rawEntries = isRecord(parsed) ? parsed[VISUAL_MANIFEST_FIELD.entries] : undefined;
  if (!isRecord(parsed) || typeof schemaVersion !== 'string' || !Array.isArray(rawEntries)) {
    throw new Error('Invalid visual-manifest.json structure');
  }

  const generatedBy = parsed[VISUAL_MANIFEST_FIELD.generatedBy];
  return {
    schemaVersion,
    generatedBy: typeof generatedBy === 'string' ? generatedBy : '',
    entries: rawEntries.map(parseManifestEntry),
  };
}

async function verifyEntryAsset(entry: Record<string, unknown>, publicDir: string): Promise<string | null> {
  const rawAsset = entry[VISUAL_MANIFEST_FIELD.asset];
  const asset = typeof rawAsset === 'string' ? rawAsset : '';
  const status = entry[VISUAL_MANIFEST_FIELD.status];

  const rawSize = entry[VISUAL_MANIFEST_FIELD.sizeBytes];
  const sizeBytes = typeof rawSize === 'number' ? rawSize : -1;
  const rawDims = entry[VISUAL_MANIFEST_FIELD.dimensions];
  const dimensions = typeof rawDims === 'string' ? rawDims : '';

  if (!isVisualAssetStatus(status)) return `Invalid status "${String(status)}" for ${asset}`;
  if (REQUIRED_PROVENANCE_FIELDS.some((field) => !entry[field])) return `Missing provenance fields on ${asset}`;

  try {
    const buf = await fs.readFile(path.resolve(publicDir, asset));
    if (buf.length === 0) return `${asset} is empty (0 bytes)`;
    if (buf.length !== sizeBytes) return `${asset} sizeBytes=${sizeBytes} != actual ${buf.length}`;
    const dims = parseJpegDimensions(buf);
    const actualDims = `${dims.width}x${dims.height}`;
    return actualDims === dimensions ? null : `${asset} dimensions=${dimensions} != actual ${actualDims}`;
  } catch (err: unknown) {
    return `${asset} verification failed: ${err instanceof Error ? err.message : String(err)}`;
  }
}

/** Validates a parsed `visual-manifest.json` against real files in `publicDir`. */
export async function validateVisualManifest(manifest: unknown, publicDir: string): Promise<string[]> {
  if (!isRecord(manifest)) return ['Manifest root must be a JSON object'];
  const errors: string[] = [];
  const version = manifest[VISUAL_MANIFEST_FIELD.schemaVersion];
  if (version !== VISUAL_MANIFEST_SCHEMA_VERSION) errors.push(`Expected schemaVersion "${VISUAL_MANIFEST_SCHEMA_VERSION}", got ${String(version)}`);
  const entries = manifest[VISUAL_MANIFEST_FIELD.entries];
  if (!Array.isArray(entries) || entries.length === 0) return [...errors, 'Manifest entries must be a non-empty array'];

  const seen = new Set<string>();
  for (const entry of entries) {
    const asset = isRecord(entry) ? entry[VISUAL_MANIFEST_FIELD.asset] : undefined;
    if (!isRecord(entry) || typeof asset !== 'string' || !asset) { errors.push('Manifest entry must include a non-empty asset string'); continue; }
    if (seen.has(asset)) { errors.push(`Duplicate asset key: ${asset}`); continue; }
    seen.add(asset);
    const err = await verifyEntryAsset(entry, publicDir);
    if (err) errors.push(err);
  }
  return errors;
}

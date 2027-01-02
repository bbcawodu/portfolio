import fs from 'node:fs/promises';
import path from 'node:path';

/** Frozen enum of provenance statuses for tracked portfolio visual assets. */
export const VISUAL_ASSET_STATUS = Object.freeze({
  capturedLocalPreview: 'captured-local-preview',
  verifiedExternalBaseline: 'verified-external-baseline',
} as const);

/** Provenance status for a tracked portfolio visual asset. */
export type VisualAssetStatus = (typeof VISUAL_ASSET_STATUS)[keyof typeof VISUAL_ASSET_STATUS];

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

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}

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

/** Parses raw JSON text into a typed `VisualManifest`. */
export function parseVisualManifestJson(raw: string): VisualManifest {
  const parsed: unknown = JSON.parse(raw);
  if (!isRecord(parsed) || typeof parsed['schemaVersion'] !== 'string' || !Array.isArray(parsed['entries'])) {
    throw new Error('Invalid visual-manifest.json structure');
  }

  const entries: VisualManifestEntry[] = parsed['entries'].map((item) => {
    if (!isRecord(item)) throw new Error('Invalid entry in visual-manifest.json');
    const status: VisualAssetStatus = item['status'] === VISUAL_ASSET_STATUS.capturedLocalPreview
      ? VISUAL_ASSET_STATUS.capturedLocalPreview
      : VISUAL_ASSET_STATUS.verifiedExternalBaseline;
    return {
      asset: String(item['asset'] ?? ''),
      surface: String(item['surface'] ?? ''),
      route: String(item['route'] ?? ''),
      liveOrigin: String(item['liveOrigin'] ?? ''),
      viewport: String(item['viewport'] ?? ''),
      dimensions: String(item['dimensions'] ?? ''),
      owner: String(item['owner'] ?? ''),
      capturedAt: String(item['capturedAt'] ?? ''),
      sourceCommit: String(item['sourceCommit'] ?? ''),
      status,
      sizeBytes: typeof item['sizeBytes'] === 'number' ? item['sizeBytes'] : 0,
    };
  });

  return {
    schemaVersion: parsed['schemaVersion'],
    generatedBy: typeof parsed['generatedBy'] === 'string' ? parsed['generatedBy'] : '',
    entries,
  };
}

async function verifyEntryAsset(entry: Record<string, unknown>, publicDir: string): Promise<string | null> {
  const asset = typeof entry['asset'] === 'string' ? entry['asset'] : '';
  const status = typeof entry['status'] === 'string' ? entry['status'] : '';
  const sizeBytes = typeof entry['sizeBytes'] === 'number' ? entry['sizeBytes'] : -1;
  const dimensions = typeof entry['dimensions'] === 'string' ? entry['dimensions'] : '';
  if (!VALID_STATUSES.has(status)) return `Invalid status "${status}" for ${asset}`;
  if (!entry['capturedAt'] || !entry['sourceCommit'] || !entry['owner'] || !entry['route']) return `Missing provenance fields on ${asset}`;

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
  if (manifest['schemaVersion'] !== '1.0') errors.push(`Expected schemaVersion "1.0", got ${String(manifest['schemaVersion'])}`);
  const entries = manifest['entries'];
  if (!Array.isArray(entries) || entries.length === 0) return [...errors, 'Manifest entries must be a non-empty array'];

  const seen = new Set<string>();
  for (const entry of entries) {
    if (!isRecord(entry) || typeof entry['asset'] !== 'string' || !entry['asset']) {
      errors.push('Manifest entry must include a non-empty asset string');
      continue;
    }
    if (seen.has(entry['asset'])) { errors.push(`Duplicate asset key: ${entry['asset']}`); continue; }
    seen.add(entry['asset']);
    const err = await verifyEntryAsset(entry, publicDir);
    if (err) errors.push(err);
  }
  return errors;
}

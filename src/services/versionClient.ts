/** Version metadata stamped at build time by `@build-once-spa/deploy-cli`. */
export interface PortfolioVersionManifest {
  commitSha?: string;
  releaseId?: string;
}

/** Fetches the stamped `version.json` manifest cleanly outside UI views (RFC-003 §2.6). */
export async function fetchVersionManifest(url: string): Promise<PortfolioVersionManifest | null> {
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(4000) });
    if (!res.ok) return null;

    const raw: unknown = await res.json();
    if (typeof raw !== 'object' || raw === null) return null;

    const manifest: PortfolioVersionManifest = {};
    const commitSha = Reflect.get(raw, 'commitSha');
    const releaseId = Reflect.get(raw, 'releaseId');
    if (typeof commitSha === 'string') manifest.commitSha = commitSha;
    if (typeof releaseId === 'string') manifest.releaseId = releaseId;
    return manifest;
  } catch {
    return null;
  }
}

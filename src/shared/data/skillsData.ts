import { SKILLS_LABEL_KEY, resolveSkillsLabel } from './copy/skillsCopy.ts';

/** Monochrome SVG icon key for skill domain headers (RFC-001 §10.8 zero raw emojis). */
export type SkillIconKey = 'tv' | 'video' | 'cloud' | 'terminal';

/** Grouped skill category matching the high-scannability core-vs-breadth layout. */
export interface SkillGroup {
  title: string;
  icon: SkillIconKey;
  items: ReadonlyArray<{ label: string; core?: boolean }>;
}

export const SKILL_GROUPS: ReadonlyArray<SkillGroup> = Object.freeze([
  {
    title: resolveSkillsLabel(SKILLS_LABEL_KEY.clientLivingRoom),
    icon: 'tv',
    items: [
      { label: 'TypeScript (Strict)', core: true },
      { label: 'Web Components', core: true },
      { label: 'React & Redux', core: true },
      { label: 'Samsung Tizen' },
      { label: 'LG webOS' },
      { label: 'Hisense VIDAA' },
      { label: 'Spatial LRUD' },
      { label: 'Legacy ES2017 TVs' },
    ],
  },
  {
    title: resolveSkillsLabel(SKILLS_LABEL_KEY.videoStreaming),
    icon: 'video',
    items: [
      { label: 'Shaka Player', core: true },
      { label: 'dash.js / MSE', core: true },
      { label: 'HLS / DASH / ABR', core: true },
      { label: 'Widevine / PlayReady DRM' },
      { label: 'WebVTT / ASS Subtitles' },
      { label: 'Live IPTV / M3U' },
      { label: 'QoS Telemetry' },
    ],
  },
  {
    title: resolveSkillsLabel(SKILLS_LABEL_KEY.cloudEdge),
    icon: 'cloud',
    items: [
      { label: 'Cloud-Agnostic IaC Ports', core: true },
      { label: 'Edge CDN & Origin Gates', core: true },
      { label: 'Build-Once SPAs', core: true },
      { label: 'Multi-Cloud OIDC / WIF' },
      { label: 'Hardware KMS & Row-Prefix ABAC' },
      { label: 'Serverless KV & SQL RLS' },
      { label: 'GCP / AWS / Cloudflare Adapters' },
      { label: 'Terraform & CDK' },
      { label: 'CI/CD (GitHub / GitLab)' },
    ],
  },
  {
    title: resolveSkillsLabel(SKILLS_LABEL_KEY.backendTooling),
    icon: 'terminal',
    items: [
      { label: 'Node.js', core: true },
      { label: 'Python', core: true },
      { label: 'OpenAPI / REST', core: true },
      { label: 'OAuth 2.1 / RFC 8628' },
      { label: 'Monorepo Architecture' },
      { label: 'AST & DAG CI Gates' },
      { label: 'Headless Chromium E2E' },
    ],
  },
]);

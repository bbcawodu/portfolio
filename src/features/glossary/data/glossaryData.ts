import { normalizeGlossaryKey, type GlossaryDictionary, type GlossaryEntry } from '@openwebclient/ui-chrome/glossary';

/** Formal expansion and plain-English explanation for an engineering or domain term. */
export interface PortfolioGlossaryEntry {
  term: string;
  formalExpansion: string;
  plainLanguage: string;
  aliases?: ReadonlyArray<string>;
}

/** Authoritative client-platform, cloud, streaming, and regulated-domain glossary. */
export const PORTFOLIO_GLOSSARY_TERMS: ReadonlyArray<PortfolioGlossaryEntry> = Object.freeze([
  {
    term: 'Build-Once SPA',
    formalExpansion: 'Runtime Base-Path Single-Page Application',
    plainLanguage: 'A web app compiled once whose asset paths resolve at runtime, so one verified bundle runs at /, /previews/pr-42/, hospital subpaths, or local file:// with zero rebuilds.',
  },
  {
    term: 'Private Origin Gate',
    formalExpansion: 'Origin Access Control / Signed Edge Ingress',
    plainLanguage: 'Keeps static web files in private object storage that only an authenticated CDN edge can read — never exposed publicly, portable across cloud storage and edge providers.',
    aliases: ['OAC'],
  },
  {
    term: 'NAT Gateway',
    formalExpansion: 'Network Address Translation Gateway',
    plainLanguage: 'A fixed-cost cloud network router (~$32–$45/mo per zone before data charges) that serverless object storage, CDN edge, and managed KV architectures eliminate completely.',
  },
  {
    term: 'Row-Prefix ABAC',
    formalExpansion: 'Infrastructure-Enforced Tenant Partition Isolation',
    plainLanguage: 'Locks each caller session at the storage-policy layer to one tenant prefix (e.g. TENANT#hospital-north), blocking cross-tenant reads even if application code has a bug — portable across cloud KV partition policies, Firestore rules, and SQL RLS.',
    aliases: ['ABAC', 'LeadingKeys'],
  },
  {
    term: 'JWKS & Hardware KMS ES256',
    formalExpansion: 'JSON Web Key Set & Hardware-Backed Elliptic-Curve Signing',
    plainLanguage: 'Public verification keys paired with hardware-backed asymmetric private keys that never leave KMS, letting edge services verify tokens without storing secrets in app servers.',
    aliases: ['JWKS', 'KMS'],
  },
  {
    term: 'OAuth 2.1 + PKCE & RFC 8628',
    formalExpansion: 'Proof Key for Code Exchange & Device Authorization Grant',
    plainLanguage: 'Modern passwordless sign-in flows: PKCE prevents token interception in browsers, and RFC 8628 lets Smart TVs sign in via a QR code or short code on your phone.',
    aliases: ['PKCE', 'RFC 8628'],
  },
  {
    term: 'LRUD Spatial Focus',
    formalExpansion: 'Left / Right / Up / Down Directional Navigation',
    plainLanguage: 'Geometry-based remote-control focus engine so living-room TV remotes and gamepads move smoothly across cards and carousels without getting trapped.',
    aliases: ['LRUD'],
  },
  {
    term: '0.00 CLS & Viewport Reclamation',
    formalExpansion: 'Zero Cumulative Layout Shift & Off-Screen Memory Eviction',
    plainLanguage: 'Unloads off-screen images and video buffers on low-RAM Smart TVs while locking element height so the screen never jumps as you scroll.',
    aliases: ['0.00 CLS', 'CLS'],
  },
  {
    term: 'FMV & EO / IR',
    formalExpansion: 'Full-Motion Video & Electro-Optical / Infrared Telemetry',
    plainLanguage: 'Aircraft daylight (EO) and thermal (IR) sensor video played frame-by-frame alongside synchronized altitude, airspeed, and attitude telemetry — 100% offline.',
    aliases: ['FMV'],
  },
  {
    term: 'ATO, NIPR & SCIF',
    formalExpansion: 'Authority to Operate, Unclassified Network & Air-Gapped Secure Facility',
    plainLanguage: 'Defense deployment chain: build on unclassified NIPR, pass security approval (ATO), and transfer the exact same SHA-256 verified file into a disconnected SCIF without rebuilding.',
    aliases: ['ATO', 'NIPR', 'SCIF'],
  },
  {
    term: 'HIPAA BAA',
    formalExpansion: 'Health Insurance Portability and Accountability Act Business Associate Agreement',
    plainLanguage: 'Legal compliance contract required whenever healthcare patient data touches a vendor — hosting inside your own private cloud account avoids expensive third-party PaaS BAA markups.',
    aliases: ['HIPAA'],
  },
  {
    term: 'Executable RFCs',
    formalExpansion: 'Machine-Enforced Architecture Standards (rfc-score)',
    plainLanguage: 'Engineering standards backed by automated AST and dependency-graph checks in CI so every pull request gets an objective 0–100 compliance scorecard.',
    aliases: ['rfc-score'],
  },
  {
    term: 'Deterministic Delivery FSM',
    formalExpansion: 'Automated 5-State Ticket Delivery Finite State Machine (RFC-001 §10.12)',
    plainLanguage: 'Replaces vague "Closed on merge" tickets with 5 automatic, mutually exclusive badges (In Progress → Merged · Pending Live → Verification Failed → Remediating → Live in Prod). A ticket never turns Live until a real browser confirms the live site serves the new version with zero errors—and auto-reopens itself if anything breaks, stopping AI agents and teams from falsely claiming "Done".',
    aliases: ['5-State Delivery FSM', 'Delivery FSM'],
  },
]);

/** Builds a normalized ui-kit GlossaryDictionary from PORTFOLIO_GLOSSARY_TERMS for auto-annotated prose tooltips. */
export function buildPortfolioGlossaryDictionary(): GlossaryDictionary {
  const entries: Record<string, GlossaryEntry> = {};

  for (const item of PORTFOLIO_GLOSSARY_TERMS) {
    const key = normalizeGlossaryKey(item.term);
    if (!key) continue;

    entries[key] = Object.freeze({
      term: item.term,
      formalExpansion: item.formalExpansion,
      definition: `${item.formalExpansion} — ${item.plainLanguage}`,
      ...(item.aliases ? { aliases: item.aliases } : {}),
    });
  }

  return Object.freeze(entries);
}

/** Frozen GlossaryDictionary bound to portfolio prose routes via `@openwebclient/ui-chrome/glossary`. */
export const PORTFOLIO_GLOSSARY_DICTIONARY: GlossaryDictionary = buildPortfolioGlossaryDictionary();

/** High-level prior engineering milestone outside Leading Anime Streaming Platforms. */
export interface PriorRoleEntry {
  period: string;
  org: string;
  role: string;
  scope: string;
  summary: string;
  stack?: ReadonlyArray<string>;
}

/** Verified prior enterprise engineering roles outside Leading Anime Streaming Platforms. */
export const PRIOR_CAREER_ROLES: ReadonlyArray<PriorRoleEntry> = Object.freeze([
  {
    period: 'Sept 2020 — Mar 2021',
    org: 'JPMorgan Chase',
    role: 'Associate Software Engineer · Corporate & Investment Bank (CIB)',
    scope: 'Python (Django, pandas, kdb+) · React / AGGraph · Air-Gapped Global Trading Desks',
    summary:
      'End-to-end ownership of an in-house, air-gapped global PnL & live-charting engine serving Corporate & Investment Bank (CIB) trading desks across global regions. Led cross-stack backend data-pipeline and frontend rendering refactors that improved runtime latency and memory footprint across multi-region live PnL aggregations (exact internal telemetry retained inside JPM’s air-gapped environment); delivered high enough end-to-end impact within 6 months that J.P. Morgan CIB attempted to match an external offer to retain.',
    stack: ['Python', 'Django', 'pandas', 'kdb+', 'React', 'AGGraph'],
  },
  {
    period: 'Oct 2018 — Sept 2020',
    org: 'The Home Depot (Global Custom Commerce / Blinds.com)',
    role: 'Associate Software Engineer',
    scope: 'Multi-Brand E-Commerce · C# / ASP.NET · RabbitMQ · NServiceBus · SQL Server → MongoDB · Angular / React / JS',
    summary:
      'Led end-to-end delivery across Blinds.com, AmericanBlinds.com, JustBlinds.com, and HomeDepot.com (blinds vertical & cart slice) using C# / ASP.NET, RabbitMQ, NServiceBus, and Microsoft SQL Server; helped direct a live partial database migration to MongoDB, led an in-house blinds pricing calculator tool, and untangled a mixed Angular / React / JS legacy frontend.',
    stack: ['C# / ASP.NET', 'RabbitMQ', 'NServiceBus', 'SQL Server → MongoDB', 'Angular / React / JS'],
  },
  {
    period: 'Nov 2015 — Aug 2018',
    org: 'Care Advisors',
    role: 'Lead Backend Software Engineer',
    scope: 'Healthcare Navigation · Node.js · Python · Illinois Healthcare Access',
    summary:
      'Led development of web applications enabling navigators to manage consumers and helping consumers across Illinois gain access to affordable healthcare.',
    stack: ['Node.js', 'Python', 'Healthcare Access'],
  },
]);

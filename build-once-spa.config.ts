import { defineGovernanceConfig } from '@build-once-spa/governance';

export default defineGovernanceConfig({
  presets: ['rfc-001', 'spa-app'],
  lint: {
    noFrameworks: true,
  },
  rfcScore: {
    rfcRepo: 'bbcawodu/engineering-rfcs',
    rfcRef: 'v2.32',
    baseRef: 'origin/main',
    failUnder: 85,
    warnUnder: 95,
  },
  pr: {
    requireTicket: true,
    requireConventionalTitle: true,
  },
  aiContext: {
    targets: [{ kind: 'agents-md', path: 'AGENTS.md' }],
    rfc: { ref: 'v2.32' },
  },
  delivery: {
    verification: {
      floor: 'agentic',
      preProdFloor: 'agentic',
      postProdFloor: 'agentic',
    },
  },
});

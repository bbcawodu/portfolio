import { defineGovernanceConfig } from '@build-once-spa/governance';

export default defineGovernanceConfig({
  presets: ['rfc-001', 'spa-app'],
  lint: {
    noFrameworks: true,
  },
  rfcScore: {
    rfcRepo: 'bbcawodu/engineering-rfcs',
    rfcRef: 'v2.17',
    baseRef: 'origin/main',
    failUnder: 85,
    warnUnder: 95,
  },
  pr: {
    requireTicket: true,
    requireConventionalTitle: true,
  },
});

import type { PublishedNpmPackage } from '../../shared/data/index.ts';
import {
  readPortfolioEcosystemState,
  readTotalPublishedPackages,
  renderPackageCardHtml,
  selectPublishedPackages,
} from '../../features/ecosystem-stats/index.ts';

function renderPackageGrid(packages: ReadonlyArray<PublishedNpmPackage>): string {
  return packages.map((pkg) => renderPackageCardHtml(pkg, true)).join('');
}

/** Renders all published npm packages as direct clickable npmjs.com links. */
export function renderPublishedPackagesHtml(): string {
  const ecoState = readPortfolioEcosystemState();
  const buildOncePkgs = selectPublishedPackages(ecoState, 'build-once');
  const openclientPkgs = selectPublishedPackages(ecoState, 'openclient');

  return `
    <div class="pkg-group-title">@build-once-spa/* — Multi-Cloud Edge Delivery, IaC &amp; Governance (<span data-live-stat="bos-pkg-count">${buildOncePkgs.length}</span> Published Packages)</div>
    <div class="pkg-grid" data-live-pkg-grid="build-once">${renderPackageGrid(buildOncePkgs)}</div>
    <div class="pkg-group-title">@openwebclient/* — Zero-Framework Living-Room UI &amp; Streaming (<span data-live-stat="owc-pkg-count">${openclientPkgs.length}</span> Published Packages)</div>
    <div class="pkg-grid" data-live-pkg-grid="openclient">${renderPackageGrid(openclientPkgs)}</div>
  `;
}

/** Renders the `/packages` live npmjs.org release catalog screen. */
export function renderPackagesPage(): string {
  const totalPackages = readTotalPublishedPackages();

  return `<section id="packages" class="section alt">
      <div class="wrap">
        <div class="section-kicker">Live on npmjs.org &amp; GitHub · Topological Multi-Package Architecture</div>
        <h1>All <span data-live-stat="npm-total">${totalPackages}</span> Published npm Packages.</h1>
        <p class="section-intro">Every package lists the exact problem it solves plus direct links to its GitHub source directory and live npmjs.com release.</p>
        ${renderPublishedPackagesHtml()}
      </div>
    </section>`;
}

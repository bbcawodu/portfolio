import { escapeHtml } from '@openwebclient/ui-kit/dom-utils';
import type { PublishedNpmPackage } from '../../../shared/data/index.ts';

/** Formats a scoped npm package name with a break opportunity after the scope slash. */
export function formatPackageNameHtml(name: string): string {
  return escapeHtml(name).replace('/', '/<wbr>');
}

/** Renders a single published npm package card with live version badge and breakable scope name. */
export function renderPackageCardHtml(pkg: PublishedNpmPackage, reveal = true): string {
  return `
    <article class="pkg-link-card${reveal ? ' reveal' : ''}" data-live-pkg-card="${escapeHtml(pkg.name)}">
      <div class="pkg-link-head">
        <span class="pkg-name">${formatPackageNameHtml(pkg.name)}</span>
        <span class="pkg-ver">v<span data-live-pkg-ver="${escapeHtml(pkg.name)}">${escapeHtml(pkg.version)}</span></span>
      </div>
      <span class="pkg-value" data-glossary-skip="true">${escapeHtml(pkg.valueLabel)}</span>
      <span class="pkg-desc">${escapeHtml(pkg.summary)}</span>
      <div class="pkg-actions">
        <a href="${escapeHtml(pkg.githubUrl)}" target="_blank" rel="noopener">GitHub Source ↗</a>
        <a href="${escapeHtml(pkg.npmUrl)}" target="_blank" rel="noopener">npm Registry ↗</a>
      </div>
    </article>
  `;
}

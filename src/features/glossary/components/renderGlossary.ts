import { escapeHtml } from '@openwebclient/ui-kit/dom-utils';
import { PORTFOLIO_GLOSSARY_TERMS } from '../data/index.ts';
import { PORTFOLIO_ICONS } from '../../../components/icons.ts';

/** Renders a collapsible formal-expansion + plain-English glossary available on every portfolio page. */
export function renderPortfolioGlossaryHtml(): string {
  return `
    <details class="glossary-panel" data-glossary-skip="true" aria-label="Architecture and Domain Terminology Reference">
      <summary class="glossary-summary">
        <span><span class="glossary-heading-inline">${PORTFOLIO_ICONS.book}<strong>Technical Terminology — Formal Definitions &amp; Plain-English Guide</strong></span> (${PORTFOLIO_GLOSSARY_TERMS.length} terms: Build-Once SPA, Private Origin Gate, Row-Prefix ABAC, JWKS, LRUD, FMV, ATO &amp; more)</span>
        <span class="glossary-chip">Click to Expand</span>
      </summary>
      <div class="glossary-grid">
        ${PORTFOLIO_GLOSSARY_TERMS.map(
          (item) => `<div class="glossary-card">
            <div class="glossary-term"><strong>${escapeHtml(item.term)}</strong> <span class="glossary-formal">— ${escapeHtml(item.formalExpansion)}</span></div>
            <div class="glossary-plain">${escapeHtml(item.plainLanguage)}</div>
          </div>`,
        ).join('')}
      </div>
    </details>
  `;
}

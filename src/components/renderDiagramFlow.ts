import { escapeHtml } from '@openwebclient/ui-kit/dom-utils';
import type { ArchitectureDiagramStage } from '../shared/data/index.ts';
import { DIAGRAM_FLOW_COPY } from './componentsCopy.ts';

/** Renders responsive stacked HTML flow cards paired with inline SVG architecture diagrams. */
export function renderStackedFlowHtml(stages: ReadonlyArray<ArchitectureDiagramStage>): string {
  return `<div class="arch-stacked-flow" aria-label="${escapeHtml(DIAGRAM_FLOW_COPY.ariaLabel)}">${stages
    .map((stage, idx) => {
      const connector = idx > 0
        ? `<div class="arch-stack-arrow" aria-hidden="true">${escapeHtml(DIAGRAM_FLOW_COPY.connectorGlyph)}</div>`
        : '';
      const sub = stage.subtitle ? `<div class="arch-stack-sub">${escapeHtml(stage.subtitle)}</div>` : '';
      const items = stage.bullets.map((b) => `<li>${escapeHtml(b)}</li>`).join('');

      return `${connector}<div class="arch-stack-node tone-${stage.tone}">
        <span class="arch-stack-kicker">${escapeHtml(stage.kicker)}</span>
        <div class="arch-stack-title">${escapeHtml(stage.title)}</div>
        ${sub}
        <ul class="arch-stack-list">${items}</ul>
        <div class="arch-stack-foot">${escapeHtml(stage.footer)}</div>
      </div>`;
    })
    .join('')}</div>`;
}

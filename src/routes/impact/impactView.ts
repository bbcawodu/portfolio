import { resolveStaticAssetUrl } from '@build-once-spa/runtime-base-path';
import { escapeHtml } from '@openwebclient/ui-kit/dom-utils';
import { STREAMING_CAREER_DELIVERABLES } from '../../shared/data/index.ts';
import { renderStreamingUnificationDiagramHtml } from '../../features/ecosystem-stats/index.ts';
import { renderCareerDeliverablesHtml } from './careerView.ts';

/** Renders the `/impact` Leading Anime Streaming Platforms contributions screen. */
export function renderImpactPage(basePath: string): string {
  const briefUrl = escapeHtml(resolveStaticAssetUrl('bradley-awodu-principal-brief.pdf', { basePath }));
  const allCount = STREAMING_CAREER_DELIVERABLES.length;
  const flagshipCount = STREAMING_CAREER_DELIVERABLES.filter((d) => d.track === 'flagship').length;
  const legacyCount = allCount - flagshipCount;

  return `<section id="experience" class="section">
      <div class="wrap">
        <div class="section-kicker">Structural Impact &amp; Delivery Record · Leading Anime Streaming Platforms</div>
        <h1>Leading Anime Streaming Platforms Contributions.</h1>
        <p class="section-intro">Architectural breakdown of 0-to-1 Samsung &amp; LG Smart TV launch leadership, multi-OEM unification, playback reliability, and CI/CD leverage across Leading Anime Streaming Platforms, paired with conservative before-vs-after ROI ($100/hr baseline). Audit footnote: 4,224 commits across 35 production repos. <a href="${briefUrl}" target="_blank" rel="noopener">Download 1-Page Principal Brief (PDF) ↗</a></p>
        ${renderStreamingUnificationDiagramHtml()}
        <div class="filter-bar" role="tablist" aria-label="Filter career deliverables by initiative track">
          <button type="button" role="tab" id="impact-filter-tab-all" aria-controls="impact-filter-panel" tabindex="0" aria-selected="true" class="filter-btn active" data-company-filter="all">All Streaming (${allCount})</button>
          <button type="button" role="tab" id="impact-filter-tab-flagship" aria-controls="impact-filter-panel" tabindex="-1" aria-selected="false" class="filter-btn" data-company-filter="flagship">Flagship Smart TV &amp; Multi-OEM (${flagshipCount})</button>
          <button type="button" role="tab" id="impact-filter-tab-legacy" aria-controls="impact-filter-panel" tabindex="-1" aria-selected="false" class="filter-btn" data-company-filter="legacy">Web &amp; Platform Core (${legacyCount})</button>
        </div>
        <div id="impact-filter-panel" role="tabpanel" aria-labelledby="impact-filter-tab-all">
          <p id="impact-filter-status" class="filter-status" role="status" aria-live="polite">Showing ${allCount} of ${allCount} deliverables · All Streaming</p>
          <p id="impact-filter-empty" class="filter-empty" hidden>No deliverables match this track filter. Select All Streaming to see every deliverable.</p>
          ${renderCareerDeliverablesHtml()}
        </div>
      </div>
    </section>`;
}

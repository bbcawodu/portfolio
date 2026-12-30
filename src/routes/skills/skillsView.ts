import { resolveStaticAssetUrl } from '@build-once-spa/runtime-base-path';
import { escapeHtml } from '@openwebclient/ui-kit/dom-utils';
import {
  ENGAGEMENT_CONTACT_EMAIL,
  SKILL_GROUPS,
  buildEngagementMailtoHref,
} from '../../shared/data/index.ts';
import { renderSkillIconSvg } from '../../components/icons.ts';
import { renderEngagementsSectionHtml } from './engagementsSection.ts';

/** Renders the core-highlighted inline skill matrix with monochrome SVG icons. */
export function renderSkillGroupsHtml(): string {
  return SKILL_GROUPS.map(
    (g) => `
      <div class="skill-group reveal">
        <h3>${renderSkillIconSvg(g.icon)}<span>${escapeHtml(g.title)}</span></h3>
        <ul>${g.items.map((it) => `<li class="${it.core ? 'core' : ''}">${escapeHtml(it.label)}</li>`).join('')}</ul>
      </div>
    `,
  ).join('');
}

/** Renders the `/skills` technical depth matrix, independent engagements showcase, and contact screen. */
export function renderSkillsPage(basePath: string): string {
  const contactMailtoHref = buildEngagementMailtoHref('Staff / Principal Role or Independent Engagement Inquiry');

  return `<section id="skills" class="section">
      <div class="wrap">
        <div class="section-kicker">Technical Depth</div>
        <h1>From the browser frame buffer to the edge CDN.</h1>
        <p class="section-intro">Core daily strengths are highlighted; supporting breadth reflects production systems shipped across streaming, fintech, retail, and healthcare.</p>
        <div class="skills-grid">${renderSkillGroupsHtml()}</div>
      </div>
    </section>
    ${renderEngagementsSectionHtml()}
    <section id="contact" class="section contact-section">
      <div class="wrap">
        <div class="section-kicker">Let&rsquo;s Build Something Durable</div>
        <h2>Open to Staff / Principal roles &amp; independent consulting engagements.</h2>
        <p class="section-intro contact-intro">Whether your team is hiring for Staff / Principal Client Platform, Streaming &amp; Systems leadership or scoping a fixed-outcome SOW, fractional retainer, or architecture audit, let&rsquo;s talk.</p>
        <div class="cta-row">
          <a class="btn primary" href="${escapeHtml(contactMailtoHref)}">Email Bradley (${ENGAGEMENT_CONTACT_EMAIL}) ↗</a>
          <a class="btn" href="https://www.linkedin.com/in/bradley-awodu/" target="_blank" rel="noopener">Connect on LinkedIn ↗</a>
          <a class="btn" href="${escapeHtml(resolveStaticAssetUrl('bradley-awodu-principal-brief.pdf', { basePath }))}" target="_blank" rel="noopener">1-Page Principal Brief (PDF) ↗</a>
          <a class="btn" href="https://github.com/bbcawodu" target="_blank" rel="noopener">GitHub (@bbcawodu) ↗</a>
          <a class="btn" href="https://openwebclient-workbench.web.app/" target="_blank" rel="noopener">OpenClient Workbench ↗</a>
        </div>
      </div>
    </section>`;
}

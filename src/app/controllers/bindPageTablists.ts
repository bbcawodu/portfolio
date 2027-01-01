import {
  parsePersonaLens,
  persistPersonaLens,
  ROLE_PERSPECTIVES,
} from '../../features/persona-lens/index.ts';
import { ARIA_ATTR, DOM_SELECTOR } from '../../shared/config/index.ts';
import { bindRovingTablist, runViewTransition } from '../../shared/utils/index.ts';
import { bindFilterGroup } from './bindFilterGroup.ts';
import { applyPersonaLensToDom } from './bindPersonaLens.ts';

/** Binds roving keyboard navigation and click filters for systems, deliverables, engagements, walkthrough steps, and role tabs. */
export function bindPageTablists(
  rootEl: HTMLElement,
  basePath: string,
  isFile: boolean,
): Array<() => void> {
  const teardowns: Array<() => void> = [];

  teardowns.push(
    bindFilterGroup(rootEl, {
      tabSelector: 'button[data-filter]',
      cardSelector: '.sys-card[data-categories]',
      statusSelector: '#systems-filter-status',
      emptySelector: '#systems-filter-empty',
      panelSelector: '#systems-filter-panel',
      noun: 'systems',
      targetKey: 'filter',
      matches: (card, target) => (card.dataset['categories'] || '').split(',').includes(target),
    }),
  );

  teardowns.push(
    bindFilterGroup(rootEl, {
      tabSelector: 'button[data-company-filter]',
      cardSelector: '.deliv-card[data-company]',
      statusSelector: '#impact-filter-status',
      emptySelector: '#impact-filter-empty',
      panelSelector: '#impact-filter-panel',
      noun: 'deliverables',
      targetKey: 'companyFilter',
      matches: (card, target) => (card.dataset['company'] || '') === target,
    }),
  );

  teardowns.push(
    bindFilterGroup(rootEl, {
      tabSelector: 'button[data-engagement-filter]',
      cardSelector: '.sys-card[data-engagement-category]',
      statusSelector: '#engagements-filter-status',
      emptySelector: '#engagements-filter-empty',
      panelSelector: '#engagements-filter-panel',
      noun: 'engagements',
      targetKey: 'engagementFilter',
      matches: (card, target) => (card.dataset['engagementCategory'] || '') === target,
    }),
  );

  const wtButtons = Array.from(rootEl.querySelectorAll<HTMLButtonElement>('button[data-walkthrough-step]'));
  const wtPanels = Array.from(rootEl.querySelectorAll<HTMLElement>('[data-walkthrough-panel]'));
  teardowns.push(
    bindRovingTablist(wtButtons, (btn) => {
      const target = btn.dataset['walkthroughStep'] || '';
      runViewTransition(() => {
        wtButtons.forEach((b) => {
          const active = b === btn;
          b.classList.toggle('active', active);
          b.setAttribute(ARIA_ATTR.selected, active ? 'true' : 'false');
        });
        wtPanels.forEach((p) => {
          p.hidden = p.dataset['walkthroughPanel'] !== target;
        });
      });
    }),
  );

  const perspectiveTabs = Array.from(rootEl.querySelectorAll<HTMLButtonElement>('button[data-perspective-tab]'));
  const perspectivePanels = Array.from(rootEl.querySelectorAll<HTMLElement>(DOM_SELECTOR.perspectivePanel));
  teardowns.push(
    bindRovingTablist(perspectiveTabs, (btn) => {
      const target = btn.dataset['perspectiveTab'] || '';
      runViewTransition(() => {
        perspectiveTabs.forEach((b) => {
          const active = b === btn;
          b.classList.toggle('active', active);
          b.setAttribute(ARIA_ATTR.selected, active ? 'true' : 'false');
        });
        perspectivePanels.forEach((p) => {
          p.hidden = p.dataset['perspectivePanel'] !== target;
        });

        const entry = ROLE_PERSPECTIVES.find((item) => item.id === target);
        if (entry) {
          const roleBadge = rootEl.querySelector<HTMLElement>('#perspective-active-role');
          const summaryHeadline = rootEl.querySelector<HTMLElement>('#perspective-summary-headline');
          if (roleBadge) roleBadge.textContent = entry.tabLabel;
          if (summaryHeadline) summaryHeadline.textContent = entry.headline;
        }

        const parsedLens = parsePersonaLens(target);
        if (parsedLens) {
          applyPersonaLensToDom(rootEl, parsedLens, basePath, isFile);
          persistPersonaLens(parsedLens);
        }
      });
    }),
  );

  return teardowns;
}

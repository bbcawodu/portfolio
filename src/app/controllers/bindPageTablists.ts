import {
  parsePersonaLens,
  persistPersonaLens,
  ROLE_PERSPECTIVES,
} from '../../features/persona-lens/index.ts';
import { ARIA_ATTR, DOM_SELECTOR } from '../../shared/config/index.ts';
import { bindRovingTablist, runViewTransition } from '../../shared/utils/index.ts';
import { bindFilterGroup } from './bindFilterGroup.ts';
import { applyPersonaLensToDom } from './bindPersonaLens.ts';
import { TABLIST_SELECTOR } from './tablistConstants.ts';

/** Binds roving keyboard navigation and click filters for systems, deliverables, engagements, walkthrough steps, and role tabs. */
export function bindPageTablists(
  rootEl: HTMLElement,
  basePath: string,
  isFile: boolean,
): Array<() => void> {
  const teardowns: Array<() => void> = [];

  teardowns.push(
    bindFilterGroup(rootEl, {
      tabSelector: TABLIST_SELECTOR.systemsTab,
      cardSelector: TABLIST_SELECTOR.systemsCard,
      statusSelector: TABLIST_SELECTOR.systemsStatus,
      emptySelector: TABLIST_SELECTOR.systemsEmpty,
      panelSelector: TABLIST_SELECTOR.systemsPanel,
      noun: 'systems',
      targetKey: 'filter',
      matches: (card, target) => (card.dataset['categories'] || '').split(',').includes(target),
    }),
  );

  teardowns.push(
    bindFilterGroup(rootEl, {
      tabSelector: TABLIST_SELECTOR.impactTab,
      cardSelector: TABLIST_SELECTOR.impactCard,
      statusSelector: TABLIST_SELECTOR.impactStatus,
      emptySelector: TABLIST_SELECTOR.impactEmpty,
      panelSelector: TABLIST_SELECTOR.impactPanel,
      noun: 'deliverables',
      targetKey: 'companyFilter',
      matches: (card, target) => (card.dataset['company'] || '') === target,
    }),
  );

  teardowns.push(
    bindFilterGroup(rootEl, {
      tabSelector: TABLIST_SELECTOR.engagementsTab,
      cardSelector: TABLIST_SELECTOR.engagementsCard,
      statusSelector: TABLIST_SELECTOR.engagementsStatus,
      emptySelector: TABLIST_SELECTOR.engagementsEmpty,
      panelSelector: TABLIST_SELECTOR.engagementsPanel,
      noun: 'engagements',
      targetKey: 'engagementFilter',
      matches: (card, target) => (card.dataset['engagementCategory'] || '') === target,
    }),
  );

  const wtButtons = Array.from(rootEl.querySelectorAll<HTMLButtonElement>(TABLIST_SELECTOR.walkthroughTab));
  const wtPanels = Array.from(rootEl.querySelectorAll<HTMLElement>(TABLIST_SELECTOR.walkthroughPanel));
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

  const perspectiveTabs = Array.from(rootEl.querySelectorAll<HTMLButtonElement>(TABLIST_SELECTOR.perspectiveTab));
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
          const roleBadge = rootEl.querySelector<HTMLElement>(TABLIST_SELECTOR.perspectiveActiveRole);
          const summaryHeadline = rootEl.querySelector<HTMLElement>(TABLIST_SELECTOR.perspectiveSummaryHeadline);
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

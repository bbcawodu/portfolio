import {
  parsePersonaLens,
  persistPersonaLens,
  ROLE_PERSPECTIVES,
} from '../../features/persona-lens/index.ts';
import { ARIA_ATTR, DOM_SELECTOR } from '../../shared/config/index.ts';
import { bindRovingTablist, runViewTransition } from '../../shared/utils/index.ts';
import { bindFilterGroup } from './bindFilterGroup.ts';
import { applyPersonaLensToDom } from './bindPersonaLens.ts';
import {
  FILTER_GROUP_DOM,
  PERSPECTIVE_DATA_TARGET,
  PERSPECTIVE_ELEMENT_ID,
  WALKTHROUGH_DOM,
} from './tablistConstants.ts';

function byId(rootEl: HTMLElement, id: string): HTMLElement | null {
  return rootEl.querySelector<HTMLElement>(`#${id}`);
}

/** Binds roving keyboard navigation and click filters for systems, deliverables, engagements, walkthrough steps, and role tabs. */
export function bindPageTablists(
  rootEl: HTMLElement,
  basePath: string,
  isFile: boolean,
): Array<() => void> {
  const teardowns: Array<() => void> = [];
  const { systems, impact, engagements } = FILTER_GROUP_DOM;

  teardowns.push(
    bindFilterGroup(rootEl, {
      ...systems,
      noun: 'systems',
      matches: (card, target) => (card.dataset[systems.cardDatasetKey] || '').split(',').includes(target),
    }),
  );

  teardowns.push(
    bindFilterGroup(rootEl, {
      ...impact,
      noun: 'deliverables',
      matches: (card, target) => (card.dataset[impact.cardDatasetKey] || '') === target,
    }),
  );

  teardowns.push(
    bindFilterGroup(rootEl, {
      ...engagements,
      noun: 'engagements',
      matches: (card, target) => (card.dataset[engagements.cardDatasetKey] || '') === target,
    }),
  );

  const wtButtons = Array.from(rootEl.querySelectorAll<HTMLButtonElement>(WALKTHROUGH_DOM.tab.selector));
  const wtPanels = Array.from(rootEl.querySelectorAll<HTMLElement>(WALKTHROUGH_DOM.panel.selector));
  teardowns.push(
    bindRovingTablist(wtButtons, (btn) => {
      const target = btn.dataset[WALKTHROUGH_DOM.tab.datasetKey] || '';
      runViewTransition(() => {
        wtButtons.forEach((b) => {
          const active = b === btn;
          b.classList.toggle('active', active);
          b.setAttribute(ARIA_ATTR.selected, active ? 'true' : 'false');
        });
        wtPanels.forEach((p) => {
          p.hidden = p.dataset[WALKTHROUGH_DOM.panel.datasetKey] !== target;
        });
      });
    }),
  );

  const perspectiveTabs = Array.from(rootEl.querySelectorAll<HTMLButtonElement>(PERSPECTIVE_DATA_TARGET.tab.selector));
  const perspectivePanels = Array.from(rootEl.querySelectorAll<HTMLElement>(DOM_SELECTOR.perspectivePanel));
  teardowns.push(
    bindRovingTablist(perspectiveTabs, (btn) => {
      const target = btn.dataset[PERSPECTIVE_DATA_TARGET.tab.datasetKey] || '';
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
          const roleBadge = byId(rootEl, PERSPECTIVE_ELEMENT_ID.activeRole);
          const summaryHeadline = byId(rootEl, PERSPECTIVE_ELEMENT_ID.summaryHeadline);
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

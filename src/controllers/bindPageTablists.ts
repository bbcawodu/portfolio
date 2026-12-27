import { parsePersonaLens, ROLE_PERSPECTIVES } from '../data/index.ts';
import { persistPersonaLens } from '../state/personaLensState.ts';
import { applyPersonaLensToDom } from './bindPersonaLens.ts';
import { bindRovingTablist } from './keyboardNavigation.ts';
import { revealAllElements } from './themeAndReveal.ts';

/** Binds roving keyboard navigation and click filters for systems, deliverables, walkthrough steps, and role tabs. */
export function bindPageTablists(
  rootEl: HTMLElement,
  basePath: string,
  isFile: boolean,
): Array<() => void> {
  const teardowns: Array<() => void> = [];

  const filterButtons = Array.from(rootEl.querySelectorAll<HTMLButtonElement>('button[data-filter]'));
  const cards = Array.from(rootEl.querySelectorAll<HTMLElement>('.sys-card[data-categories]'));
  teardowns.push(
    bindRovingTablist(filterButtons, (btn) => {
      const target = btn.dataset['filter'] || 'all';
      filterButtons.forEach((b) => {
        b.classList.toggle('active', b === btn);
        b.setAttribute('aria-selected', b === btn ? 'true' : 'false');
      });
      cards.forEach((c) => {
        const cats = (c.dataset['categories'] || '').split(',');
        c.hidden = target !== 'all' && !cats.includes(target);
      });
      revealAllElements(rootEl);
    }),
  );

  const companyButtons = Array.from(rootEl.querySelectorAll<HTMLButtonElement>('button[data-company-filter]'));
  const delivCards = Array.from(rootEl.querySelectorAll<HTMLElement>('.deliv-card[data-company]'));
  teardowns.push(
    bindRovingTablist(companyButtons, (btn) => {
      const target = btn.dataset['companyFilter'] || 'all';
      companyButtons.forEach((b) => {
        b.classList.toggle('active', b === btn);
        b.setAttribute('aria-selected', b === btn ? 'true' : 'false');
      });
      delivCards.forEach((c) => {
        c.hidden = target !== 'all' && c.dataset['company'] !== target;
      });
      revealAllElements(rootEl);
    }),
  );

  const wtButtons = Array.from(rootEl.querySelectorAll<HTMLButtonElement>('button[data-walkthrough-step]'));
  const wtPanels = Array.from(rootEl.querySelectorAll<HTMLElement>('[data-walkthrough-panel]'));
  teardowns.push(
    bindRovingTablist(wtButtons, (btn) => {
      const target = btn.dataset['walkthroughStep'] || '';
      wtButtons.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('active', active);
        b.setAttribute('aria-selected', active ? 'true' : 'false');
      });
      wtPanels.forEach((p) => {
        p.hidden = p.dataset['walkthroughPanel'] !== target;
      });
    }),
  );

  const perspectiveTabs = Array.from(rootEl.querySelectorAll<HTMLButtonElement>('button[data-perspective-tab]'));
  const perspectivePanels = Array.from(rootEl.querySelectorAll<HTMLElement>('[data-perspective-panel]'));
  teardowns.push(
    bindRovingTablist(perspectiveTabs, (btn) => {
      const target = btn.dataset['perspectiveTab'] || '';
      perspectiveTabs.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('active', active);
        b.setAttribute('aria-selected', active ? 'true' : 'false');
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
    }),
  );

  return teardowns;
}

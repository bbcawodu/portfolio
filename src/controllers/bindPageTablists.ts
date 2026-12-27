import { parsePersonaLens, ROLE_PERSPECTIVES } from '../data/index.ts';
import { persistPersonaLens } from '../state/personaLensState.ts';
import { applyPersonaLensToDom } from './bindPersonaLens.ts';
import { bindRovingTablist } from './keyboardNavigation.ts';
import { revealAllElements } from './themeAndReveal.ts';

interface FilterGroupOptions {
  readonly tabSelector: string;
  readonly cardSelector: string;
  readonly statusSelector: string;
  readonly emptySelector: string;
  readonly panelSelector: string;
  readonly noun: string;
  readonly targetKey: string;
  readonly matches: (card: HTMLElement, target: string) => boolean;
}

function formatFilterLabel(btn: HTMLButtonElement, fallback: string): string {
  const raw = (btn.textContent || '').replace(/\s*\(\d+\)\s*$/, '').trim();
  return raw || fallback;
}

/** Binds filter tabs to a polite live result count, explicit empty state, and linked tabpanel. */
function bindFilterGroup(rootEl: HTMLElement, options: FilterGroupOptions): () => void {
  const buttons = Array.from(rootEl.querySelectorAll<HTMLButtonElement>(options.tabSelector));
  if (buttons.length === 0) return () => {};

  const cards = Array.from(rootEl.querySelectorAll<HTMLElement>(options.cardSelector));
  const statusEl = rootEl.querySelector<HTMLElement>(options.statusSelector);
  const emptyEl = rootEl.querySelector<HTMLElement>(options.emptySelector);
  const panelEl = rootEl.querySelector<HTMLElement>(options.panelSelector);

  return bindRovingTablist(buttons, (btn) => {
    const target = btn.dataset[options.targetKey] || 'all';
    buttons.forEach((b) => {
      const active = b === btn;
      b.classList.toggle('active', active);
      b.setAttribute('aria-selected', active ? 'true' : 'false');
    });

    let visibleCount = 0;
    cards.forEach((card) => {
      const hidden = target !== 'all' && !options.matches(card, target);
      card.hidden = hidden;
      if (!hidden) visibleCount += 1;
    });

    if (panelEl && btn.id) panelEl.setAttribute('aria-labelledby', btn.id);
    if (statusEl) {
      const nextStatus = `Showing ${visibleCount} of ${cards.length} ${options.noun} · ${formatFilterLabel(btn, target)}`;
      if (statusEl.textContent !== nextStatus) statusEl.textContent = nextStatus;
    }
    if (emptyEl) emptyEl.hidden = visibleCount > 0;
    revealAllElements(rootEl);
  });
}

/** Binds roving keyboard navigation and click filters for systems, deliverables, walkthrough steps, and role tabs. */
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

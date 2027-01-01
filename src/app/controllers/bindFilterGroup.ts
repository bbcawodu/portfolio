import { revealAllElements } from '../../features/theme/index.ts';
import { ARIA_ATTR } from '../../shared/config/index.ts';
import { bindRovingTablist, runViewTransition } from '../../shared/utils/index.ts';
import { formatFilterStatus } from '../shellCopy.ts';

/** Configuration for binding a roving filter tablist to cards, live status, and empty state. */
export interface FilterGroupOptions {
  readonly tabSelector: string;
  readonly cardSelector: string;
  readonly statusSelector: string;
  readonly emptySelector: string;
  readonly panelSelector: string;
  readonly noun: string;
  readonly targetKey: string;
  readonly matches: (card: HTMLElement, target: string) => boolean;
}

/** Strips trailing `(N)` item counts from a filter button label for live-region announcements. */
export function formatFilterLabel(btn: HTMLButtonElement, fallback: string): string {
  const raw = (btn.textContent || '').replace(/\s*\(\d+\)\s*$/, '').trim();
  return raw || fallback;
}

/** Binds filter tabs to a polite live result count, explicit empty state, and linked tabpanel. */
export function bindFilterGroup(rootEl: HTMLElement, options: FilterGroupOptions): () => void {
  const buttons = Array.from(rootEl.querySelectorAll<HTMLButtonElement>(options.tabSelector));
  if (buttons.length === 0) return () => {};

  const cards = Array.from(rootEl.querySelectorAll<HTMLElement>(options.cardSelector));
  const statusEl = rootEl.querySelector<HTMLElement>(options.statusSelector);
  const emptyEl = rootEl.querySelector<HTMLElement>(options.emptySelector);
  const panelEl = rootEl.querySelector<HTMLElement>(options.panelSelector);

  return bindRovingTablist(buttons, (btn) => {
    const target = btn.dataset[options.targetKey] || 'all';
    runViewTransition(() => {
      buttons.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('active', active);
        b.setAttribute(ARIA_ATTR.selected, active ? 'true' : 'false');
      });

      let visibleCount = 0;
      cards.forEach((card) => {
        const hidden = target !== 'all' && !options.matches(card, target);
        card.hidden = hidden;
        if (!hidden) visibleCount += 1;
      });

      if (panelEl && btn.id) panelEl.setAttribute(ARIA_ATTR.labelledby, btn.id);
      if (statusEl) {
        const nextStatus = formatFilterStatus(visibleCount, cards.length, options.noun, formatFilterLabel(btn, target));
        if (statusEl.textContent !== nextStatus) statusEl.textContent = nextStatus;
      }
      if (emptyEl) emptyEl.hidden = visibleCount > 0;
      revealAllElements(rootEl);
    });
  });
}

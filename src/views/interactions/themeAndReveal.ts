import { prefersReducedMotion, writeStorageItem } from '../../platform/index.ts';
import { PORTFOLIO_ICONS } from '../shared/icons.ts';

const THEME_KEY = 'ba-portfolio-theme';

/** Switches light/dark theme with reduced-motion-safe View Transitions radial reveal. */
export function toggleThemeWithTransition(btn: HTMLButtonElement): void {
  const root = document.documentElement;
  const next = root.getAttribute('data-theme') === 'light' ? 'dark' : 'light';

  const apply = (): void => {
    root.setAttribute('data-theme', next);
    btn.innerHTML = next === 'light' ? PORTFOLIO_ICONS.moon : PORTFOLIO_ICONS.sun;
    writeStorageItem('local', THEME_KEY, next);
  };

  const doc = document as Document & {
    startViewTransition?: (cb: () => void) => { ready: Promise<void> };
  };
  if (!doc.startViewTransition || prefersReducedMotion()) {
    apply();
    return;
  }

  const rect = btn.getBoundingClientRect();
  const x = rect.left + rect.width / 2;
  const y = rect.top + rect.height / 2;
  const radius = Math.hypot(
    Math.max(x, window.innerWidth - x),
    Math.max(y, window.innerHeight - y),
  );

  const vt = doc.startViewTransition(apply);
  void vt.ready
    .then(() => {
      document.documentElement.animate(
        { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
        {
          duration: 480,
          easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
          pseudoElement: '::view-transition-new(root)',
        },
      );
    })
    .catch(() => {
      // rfc-allow RFC-001-NO-EMPTY-CATCH: ignore aborted rapid View Transitions
    });
}

/** Marks every `.reveal` element visible immediately so below-the-fold or filtered cards never stall at opacity 0. */
export function revealAllElements(rootEl: HTMLElement): void {
  rootEl.querySelectorAll<HTMLElement>('.reveal').forEach((el) => {
    el.classList.add('in');
  });
}

/** Immediately reveals all cards on mount/navigation so no section ever stalls invisible on full-page or filter views. */
export function bindRevealObserver(rootEl: HTMLElement): () => void {
  revealAllElements(rootEl);
  return () => {};
}

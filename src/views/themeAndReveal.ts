import { PORTFOLIO_ICONS } from './icons.ts';

const THEME_KEY = 'ba-portfolio-theme';

/** Switches light/dark theme with reduced-motion-safe View Transitions radial reveal. */
export function toggleThemeWithTransition(btn: HTMLButtonElement): void {
  const root = document.documentElement;
  const next = root.getAttribute('data-theme') === 'light' ? 'dark' : 'light';

  const apply = (): void => {
    root.setAttribute('data-theme', next);
    btn.innerHTML = next === 'light' ? PORTFOLIO_ICONS.moon : PORTFOLIO_ICONS.sun;

    try {
      localStorage.setItem(THEME_KEY, next);
    } catch {
      /* storage disabled in private browsing */
    }
  };

  const doc = document as Document & {
    startViewTransition?: (cb: () => void) => { ready: Promise<void> };
  };
  const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  if (!doc.startViewTransition || prefersReduced) {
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
      /* ignore aborted rapid transitions */
    });
}

/** Reveals above-the-fold cards immediately and observes below-the-fold reveals cleanly. */
export function bindRevealObserver(rootEl: HTMLElement): () => void {
  const revealEls = Array.from(rootEl.querySelectorAll<HTMLElement>('.reveal'));
  if (!('IntersectionObserver' in window)) {
    revealEls.forEach((el) => el.classList.add('in'));
    return () => {};
  }

  const foldY = window.innerHeight || 900;
  const io = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          io.unobserve(entry.target);
        }
      }
    },
    { threshold: 0.01 },
  );

  revealEls.forEach((el) => {
    if (el.getBoundingClientRect().top < foldY) el.classList.add('in');
    else io.observe(el);
  });

  return () => io.disconnect();
}

import type { PortfolioPageId } from '../router.ts';
import type { AwsJwksProbeResult, PortfolioVersionManifest } from '../services/index.ts';
import { bindAwsJwksProbe } from './bindAwsJwksProbe.ts';
import { PORTFOLIO_ICONS } from './icons.ts';

const THEME_KEY = 'ba-portfolio-theme';

function toggleThemeWithTransition(btn: HTMLButtonElement): void {
  const root = document.documentElement;
  const next = root.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
  const apply = () => {
    root.setAttribute('data-theme', next);
    btn.innerHTML = next === 'light' ? PORTFOLIO_ICONS.moon : PORTFOLIO_ICONS.sun;
    try { localStorage.setItem(THEME_KEY, next); } catch { /* ignore */ }
  };

  const doc = document as Document & { startViewTransition?: (cb: () => void) => { ready: Promise<void> } };
  const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  if (!doc.startViewTransition || prefersReduced) {
    apply();
    return;
  }

  const rect = btn.getBoundingClientRect();
  const x = rect.left + rect.width / 2;
  const y = rect.top + rect.height / 2;
  const radius = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));

  const vt = doc.startViewTransition(apply);
  void vt.ready
    .then(() => {
      document.documentElement.animate(
        { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
        { duration: 480, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', pseudoElement: '::view-transition-new(root)' },
      );
    })
    .catch(() => { /* ignore aborted rapid transitions */ });
}

/** Wires multi-page SPA navigation, light/dark transitions, filters, mobile drawer, and live version proof. */
export function bindPortfolioInteractions(
  rootEl: HTMLElement,
  loadVersion: () => Promise<PortfolioVersionManifest | null>,
  onNavigate?: (pageId: PortfolioPageId) => void,
  verifyAwsJwks?: () => Promise<AwsJwksProbeResult>,
): () => void {
  let disposed = false;
  let io: IntersectionObserver | null = null;
  if (onNavigate) {
    rootEl.querySelectorAll<HTMLAnchorElement>('a[data-route-id]').forEach((link) => {
      link.addEventListener('click', (event) => {
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        const pageId = link.dataset['routeId'] as PortfolioPageId | undefined;
        if (!pageId) return;

        event.preventDefault();
        onNavigate(pageId);
      });
    });
  }

  const themeBtn = rootEl.querySelector('#theme-toggle') as HTMLButtonElement | null;
  if (themeBtn) {
    themeBtn.innerHTML =
      document.documentElement.getAttribute('data-theme') === 'light'
        ? PORTFOLIO_ICONS.moon
        : PORTFOLIO_ICONS.sun;
    themeBtn.addEventListener('click', () => toggleThemeWithTransition(themeBtn));
  }

  const menuBtn = rootEl.querySelector('#mobile-menu-btn') as HTMLButtonElement | null;
  const closeBtn = rootEl.querySelector('#mobile-close-btn') as HTMLButtonElement | null;
  const drawer = rootEl.querySelector('#mobile-drawer') as HTMLElement | null;
  const backdrop = rootEl.querySelector('#mobile-backdrop') as HTMLElement | null;

  const setDrawer = (open: boolean) => {
    drawer?.classList.toggle('open', open);
    backdrop?.classList.toggle('open', open);
    menuBtn?.setAttribute('aria-expanded', open ? 'true' : 'false');
  };

  menuBtn?.addEventListener('click', () => setDrawer(true));
  closeBtn?.addEventListener('click', () => setDrawer(false));
  backdrop?.addEventListener('click', () => setDrawer(false));
  drawer?.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => setDrawer(false)));
  const onEscapeKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setDrawer(false); };
  window.addEventListener('keydown', onEscapeKey);

  const filterButtons = Array.from(rootEl.querySelectorAll<HTMLButtonElement>('button[data-filter]'));
  const cards = Array.from(rootEl.querySelectorAll<HTMLElement>('.sys-card[data-categories]'));
  filterButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = btn.dataset['filter'] || 'all';
      filterButtons.forEach((b) => {
        b.classList.toggle('active', b === btn);
        b.setAttribute('aria-selected', b === btn ? 'true' : 'false');
      });
      cards.forEach((c) => {
        const cats = (c.dataset['categories'] || '').split(',');
        c.hidden = target !== 'all' && !cats.includes(target);
      });
    });
  });

  const companyButtons = Array.from(rootEl.querySelectorAll<HTMLButtonElement>('button[data-company-filter]'));
  const delivCards = Array.from(rootEl.querySelectorAll<HTMLElement>('.deliv-card[data-company]'));
  companyButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = btn.dataset['companyFilter'] || 'all';
      companyButtons.forEach((b) => {
        b.classList.toggle('active', b === btn);
        b.setAttribute('aria-selected', b === btn ? 'true' : 'false');
      });
      delivCards.forEach((c) => { c.hidden = target !== 'all' && c.dataset['company'] !== target; });
    });
  });

  const revealEls = Array.from(rootEl.querySelectorAll<HTMLElement>('.reveal'));
  if ('IntersectionObserver' in window) {
    const foldY = window.innerHeight || 900;
    io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add('in');
            io?.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.01 },
    );
    revealEls.forEach((el) => {
      if (el.getBoundingClientRect().top < foldY) {
        el.classList.add('in');
      } else {
        io?.observe(el);
      }
    });
  } else {
    revealEls.forEach((el) => el.classList.add('in'));
  }

  const wtButtons = Array.from(rootEl.querySelectorAll<HTMLButtonElement>('button[data-walkthrough-step]'));
  const wtPanels = Array.from(rootEl.querySelectorAll<HTMLElement>('[data-walkthrough-panel]'));
  wtButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = btn.dataset['walkthroughStep'] || '';
      wtButtons.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('active', active);
        b.setAttribute('aria-selected', active ? 'true' : 'false');
      });
      wtPanels.forEach((p) => { p.hidden = p.dataset['walkthroughPanel'] !== target; });
    });
  });

  bindAwsJwksProbe(rootEl, verifyAwsJwks);

  const shaEl = rootEl.querySelector('#rt-sha');
  void loadVersion().then((data) => {
    if (disposed || !shaEl) return;
    shaEl.textContent = data ? `${(data.commitSha || '').slice(0, 8)} · ${data.releaseId || 'live'}` : 'immutable build-once bundle';
  });

  return () => {
    disposed = true;
    window.removeEventListener('keydown', onEscapeKey);
    io?.disconnect();
    io = null;
  };
}

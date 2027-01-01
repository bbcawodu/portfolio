import { ARIA_ATTR, KEYBOARD_KEY } from '../../shared/config/index.ts';
import { SHELL_LABEL_KEY, resolveShellLabel } from '../shellCopy.ts';

/** Configuration for the accessible mobile navigation drawer dialog with Escape & focus restoration. */
export interface DrawerDialogOptions {
  menuBtn: HTMLButtonElement | null;
  closeBtn: HTMLButtonElement | null;
  drawer: HTMLElement | null;
  backdrop: HTMLElement | null;
}

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])';

/** Wires modal focus trap, Escape dismissal, and trigger focus restoration for the mobile drawer. */
export function bindDrawerDialog(opts: DrawerDialogOptions): () => void {
  const { menuBtn, closeBtn, drawer, backdrop } = opts;
  if (!drawer) return () => {};

  let isOpen = false;
  let lastTrigger: HTMLElement | null = null;

  const setOpen = (open: boolean, restoreFocus: boolean): void => {
    if (open === isOpen) return;

    isOpen = open;
    drawer.classList.toggle('open', open);
    drawer.setAttribute(ARIA_ATTR.hidden, open ? 'false' : 'true');
    backdrop?.classList.toggle('open', open);
    menuBtn?.setAttribute(ARIA_ATTR.expanded, open ? 'true' : 'false');

    if (open) {
      lastTrigger = (document.activeElement instanceof HTMLElement ? document.activeElement : null) ?? menuBtn;
      const firstFocusable = closeBtn ?? drawer.querySelector<HTMLElement>(FOCUSABLE_SELECTOR);
      firstFocusable?.focus();
      return;
    }

    if (restoreFocus) {
      (lastTrigger ?? menuBtn)?.focus();
    }
  };

  const onOpenClick = (): void => setOpen(true, false);
  const onCloseClick = (): void => setOpen(false, true);
  const onBackdropClick = (): void => setOpen(false, true);
  const onLinkClick = (): void => setOpen(false, false);

  const onWindowKeyDown = (event: KeyboardEvent): void => {
    if (!isOpen) return;

    if (event.key === KEYBOARD_KEY.escape) {
      event.preventDefault();
      setOpen(false, true);
      return;
    }

    if (event.key !== KEYBOARD_KEY.tab) return;

    const focusables = Array.from(drawer.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR));
    if (focusables.length === 0) return;

    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    if (!first || !last) return;
    const active = document.activeElement instanceof HTMLElement ? document.activeElement : null;

    if (event.shiftKey && (active === first || !drawer.contains(active))) {
      event.preventDefault();
      last.focus();
      return;
    }

    if (!event.shiftKey && (active === last || !drawer.contains(active))) {
      event.preventDefault();
      first.focus();
    }
  };

  const drawerLinks = Array.from(drawer.querySelectorAll<HTMLAnchorElement>('a'));
  menuBtn?.addEventListener('click', onOpenClick);
  closeBtn?.addEventListener('click', onCloseClick);
  backdrop?.addEventListener('click', onBackdropClick);
  drawerLinks.forEach((a) => a.addEventListener('click', onLinkClick));
  window.addEventListener('keydown', onWindowKeyDown);

  return () => {
    menuBtn?.removeEventListener('click', onOpenClick);
    closeBtn?.removeEventListener('click', onCloseClick);
    backdrop?.removeEventListener('click', onBackdropClick);
    drawerLinks.forEach((a) => a.removeEventListener('click', onLinkClick));
    window.removeEventListener('keydown', onWindowKeyDown);
  };
}

/** Attaches shimmer loading cleanup and graceful zero-broken-image fallback handling to media cards. */
export function bindMediaFallbackGuards(rootEl: HTMLElement): () => void {
  const images = Array.from(rootEl.querySelectorAll<HTMLImageElement>('.sys-preview img, .wt-media img'));
  const cleanups: Array<() => void> = [];

  images.forEach((img) => {
    const container = img.closest<HTMLElement>('.sys-preview, .wt-media');
    if (!container) return;

    const markLoaded = (): void => {
      container.classList.remove('media-loading');
    };

    const markFallback = (): void => {
      container.classList.remove('media-loading');
      container.classList.add('media-fallback');

      if (!container.querySelector('.media-fallback-label')) {
        const label = document.createElement('span');
        label.className = 'media-fallback-label';
        label.textContent = img.alt || resolveShellLabel(SHELL_LABEL_KEY.mediaFallbackLabel);
        container.appendChild(label);
      }
    };

    if (img.complete) {
      if (img.naturalWidth === 0) markFallback();
      else markLoaded();
      return;
    }

    container.classList.add('media-loading');
    img.addEventListener('load', markLoaded);
    img.addEventListener('error', markFallback);
    cleanups.push(() => {
      img.removeEventListener('load', markLoaded);
      img.removeEventListener('error', markFallback);
    });
  });

  return () => {
    cleanups.forEach((fn) => fn());
  };
}

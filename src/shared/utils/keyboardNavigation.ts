import { ARIA_ATTR, KEYBOARD_KEY } from '../config/index.ts';

/** Resolves the true originating event target safely across Shadow DOM boundaries. */
export function resolveEventOrigin(event: Event): EventTarget | null {
  if (typeof event.composedPath === 'function') {
    const path = event.composedPath();
    if (path.length > 0) return path[0] ?? null;
  }

  return event.target;
}

/** Returns true when keyboard focus is inside a text-entry control that should keep arrow keys. */
export function isEditableEventTarget(target: EventTarget | null): boolean {
  if (typeof HTMLElement === 'undefined' || !(target instanceof HTMLElement)) return false;

  const tag = target.tagName;
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return true;

  return target.isContentEditable;
}

function resolveNextRovingIndex(key: string, currentIndex: number, total: number): number | null {
  if (total <= 0) return null;

  if (key === KEYBOARD_KEY.arrowRight || key === KEYBOARD_KEY.arrowDown) return (currentIndex + 1) % total;
  if (key === KEYBOARD_KEY.arrowLeft || key === KEYBOARD_KEY.arrowUp) return (currentIndex - 1 + total) % total;
  if (key === KEYBOARD_KEY.home) return 0;
  if (key === KEYBOARD_KEY.end) return total - 1;

  return null;
}

/** Wires WAI-ARIA roving Arrow/Home/End keyboard navigation and roving tabindex onto tablist buttons. */
export function bindRovingTablist(
  buttons: ReadonlyArray<HTMLButtonElement>,
  onActivate: (btn: HTMLButtonElement) => void,
): () => void {
  if (buttons.length === 0) return () => {};

  const syncTabindex = (activeBtn: HTMLButtonElement): void => {
    buttons.forEach((btn) => {
      btn.setAttribute('tabindex', btn === activeBtn ? '0' : '-1');
    });
  };

  const initial = buttons.find((b) => b.getAttribute(ARIA_ATTR.selected) === 'true') ?? buttons[0];
  if (initial) syncTabindex(initial);

  const cleanups: Array<() => void> = [];

  buttons.forEach((btn, idx) => {
    const onClick = (): void => {
      syncTabindex(btn);
      onActivate(btn);
    };

    const onKeyDown = (event: KeyboardEvent): void => {
      if (isEditableEventTarget(resolveEventOrigin(event))) return;

      const nextIdx = resolveNextRovingIndex(event.key, idx, buttons.length);
      if (nextIdx === null) return;

      const targetBtn = buttons[nextIdx];
      if (!targetBtn) return;

      event.preventDefault();
      syncTabindex(targetBtn);
      onActivate(targetBtn);
      targetBtn.focus();
    };

    btn.addEventListener('click', onClick);
    btn.addEventListener('keydown', onKeyDown);
    cleanups.push(() => {
      btn.removeEventListener('click', onClick);
      btn.removeEventListener('keydown', onKeyDown);
    });
  });

  return () => {
    cleanups.forEach((fn) => fn());
  };
}

/** Wires Arrow/Home/End horizontal keyboard focus movement across primary navigation links. */
export function bindRovingNav(navEl: HTMLElement | null): () => void {
  if (!navEl) return () => {};

  const links = Array.from(navEl.querySelectorAll<HTMLAnchorElement>('a[href]'));
  if (links.length === 0) return () => {};

  const onKeyDown = (event: KeyboardEvent): void => {
    const origin = resolveEventOrigin(event);
    if (
      typeof HTMLAnchorElement === 'undefined' ||
      isEditableEventTarget(origin) ||
      !(origin instanceof HTMLAnchorElement)
    ) {
      return;
    }

    const currentIndex = links.indexOf(origin);
    if (currentIndex < 0) return;

    const nextIdx = resolveNextRovingIndex(event.key, currentIndex, links.length);
    if (nextIdx === null) return;

    const targetLink = links[nextIdx];
    if (!targetLink) return;

    event.preventDefault();
    targetLink.focus();
  };

  navEl.addEventListener('keydown', onKeyDown);
  return () => {
    navEl.removeEventListener('keydown', onKeyDown);
  };
}

import { prefersReducedMotion } from '../platform/index.ts';

interface ViewTransitionHandle {
  readonly ready?: Promise<void>;
  readonly finished?: Promise<void>;
}

/** Runs a DOM mutation inside `document.startViewTransition` when supported and motion is not reduced. */
export function runViewTransition(
  update: () => void,
  options: { readonly rootClass?: string } = {},
): ViewTransitionHandle | null {
  if (typeof document === 'undefined') {
    update();
    return null;
  }

  const vtDoc: { startViewTransition?: (cb: () => void) => ViewTransitionHandle } = document;
  if (typeof vtDoc.startViewTransition !== 'function' || prefersReducedMotion()) {
    update();
    return null;
  }

  const root = document.documentElement;
  if (options.rootClass && root) root.classList.add(options.rootClass);

  const vt = vtDoc.startViewTransition(update);
  vt?.ready?.catch(() => {
    // rfc-allow RFC-001-NO-EMPTY-CATCH: ignore aborted rapid View Transitions
  });

  const finished = vt?.finished?.catch(() => {
    // rfc-allow RFC-001-NO-EMPTY-CATCH: ignore aborted rapid View Transitions
  });
  if (options.rootClass && root && finished) {
    void finished.finally(() => {
      root.classList.remove(options.rootClass ?? '');
    });
  }

  return vt ?? null;
}

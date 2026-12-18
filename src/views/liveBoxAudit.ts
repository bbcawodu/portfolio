/** Result of a live browser-side RFC-005 element-level SVG & HTML box-containment check. */
export interface LiveBoxAuditSummary {
  readonly totalLeaks: number;
  readonly svgLeaks: number;
  readonly htmlEscapes: number;
  readonly stuckOpacity: number;
  readonly overflowPx: number;
}

function countSvgTextLeaks(): number {
  let leaks = 0;

  for (const svg of document.querySelectorAll('svg')) {
    const sr = svg.getBoundingClientRect();
    if (sr.width === 0 || sr.height === 0) continue;

    const rects = Array.from(svg.querySelectorAll('rect'))
      .map((r) => r.getBBox())
      .filter((b) => b.width > 0 && b.height > 0)
      .sort((a, b) => a.width * a.height - b.width * b.height);

    for (const t of svg.querySelectorAll('text')) {
      const tb = t.getBBox();
      if (tb.width === 0 || tb.height === 0) continue;

      const box = rects.find(
        (b) =>
          tb.y >= b.y - 2 &&
          tb.y + tb.height <= b.y + b.height + 2 &&
          tb.x >= b.x - 8 &&
          tb.x <= b.x + b.width + 8,
      );
      if (!box) continue;

      const leftPad = tb.x - box.x;
      const rightPad = box.x + box.width - (tb.x + tb.width);
      if (leftPad < 10 || rightPad < 10) leaks += 1;
    }
  }

  return leaks;
}

function countHtmlParentEscapes(vw: number): number {
  let escapes = 0;

  for (const el of document.querySelectorAll('header *, main *, footer *, nav.mobile-bottom-bar *')) {
    if (el instanceof SVGElement || el.matches('script, style, .skip-link')) continue;
    if (el.closest('[hidden], .mobile-drawer, .mobile-drawer-backdrop, .inspector-drawer')) continue;

    const style = getComputedStyle(el);
    if (style.display === 'none' || style.display === 'inline' || style.visibility === 'hidden') continue;

    const rect = el.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) continue;

    if (rect.right > vw + 1.5) {
      escapes += 1;
      continue;
    }

    const parent = el.parentElement;
    if (!parent || parent === document.body || parent === document.documentElement) continue;

    const pStyle = getComputedStyle(parent);
    if (pStyle.display === 'inline' || /auto|scroll|hidden|clip/.test(pStyle.overflowX)) continue;

    const pr = parent.getBoundingClientRect();
    if (pr.width > 0 && (rect.right > pr.right + 1.5 || rect.left < pr.left - 1.5)) {
      escapes += 1;
    }
  }

  return escapes;
}

function countStuckOpacityCards(): number {
  let stuck = 0;
  const selector = '.reveal, .sys-card, .deliv-card, .tool-card, .pkg-link-card, .guide-card, .prior-card';

  for (const el of document.querySelectorAll<HTMLElement>(selector)) {
    if (el.hidden || el.closest('[hidden]')) continue;

    const style = getComputedStyle(el);
    if (style.display !== 'none' && Number.parseFloat(style.opacity) < 0.99) {
      stuck += 1;
    }
  }

  return stuck;
}

/** Runs an in-browser RFC-005 box-containment audit covering SVG padding, HTML parent containment, and card opacity. */
export function auditLiveBoxContainment(): LiveBoxAuditSummary {
  if (typeof document === 'undefined' || typeof window === 'undefined') {
    return { totalLeaks: 0, svgLeaks: 0, htmlEscapes: 0, stuckOpacity: 0, overflowPx: 0 };
  }

  const vw = window.innerWidth;
  const overflowPx = Math.max(0, Math.round(document.documentElement.scrollWidth - vw));
  const svgLeaks = countSvgTextLeaks();
  const htmlEscapes = countHtmlParentEscapes(vw);
  const stuckOpacity = countStuckOpacityCards();

  return {
    totalLeaks: svgLeaks + htmlEscapes + stuckOpacity + (overflowPx > 1 ? 1 : 0),
    svgLeaks,
    htmlEscapes,
    stuckOpacity,
    overflowPx,
  };
}

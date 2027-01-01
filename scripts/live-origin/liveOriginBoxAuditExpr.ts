/**
 * Browser-side SVG/HTML containment and hydration audit expression used by
 * the post-deploy live-origin regression gate (RFC-001 Section 10.12).
 */
export const LIVE_BOX_AUDIT_EXPR = `(() => {
  const vw = window.innerWidth;
  const svgLeaks = [];
  const htmlEscapes = [];
  const stuckOpacity = [];
  for (const svg of document.querySelectorAll('svg')) {
    const sr = svg.getBoundingClientRect();
    if (sr.width === 0 || sr.height === 0) continue;
    const rects = Array.from(svg.querySelectorAll('rect'))
      .map((r) => r.getBBox()).filter((b) => b.width > 0 && b.height > 0)
      .sort((a, b) => a.width * a.height - b.width * b.height);
    for (const t of svg.querySelectorAll('text')) {
      const tb = t.getBBox();
      if (tb.width === 0 || tb.height === 0) continue;
      const box = rects.find((b) => tb.y >= b.y - 2 && tb.y + tb.height <= b.y + b.height + 2 && tb.x >= b.x - 8 && tb.x <= b.x + b.width + 8);
      if (!box) continue;
      const lp = tb.x - box.x;
      const rp = box.x + box.width - (tb.x + tb.width);
      if (lp < 10 || rp < 10) svgLeaks.push((t.textContent || '').trim() + ' (lp=' + lp.toFixed(1) + ',rp=' + rp.toFixed(1) + ')');
    }
  }
  for (const el of document.querySelectorAll('header *, main *, footer *, nav.mobile-bottom-bar *')) {
    if (el instanceof SVGElement || el.matches('script, style, .skip-link') || el.closest('[hidden], .mobile-drawer, .mobile-drawer-backdrop')) continue;
    const st = getComputedStyle(el);
    if (st.display === 'none' || st.display === 'inline' || st.visibility === 'hidden') continue;
    const r = el.getBoundingClientRect();
    if (r.width === 0 || r.height === 0) continue;
    if (r.right > vw + 1.5) htmlEscapes.push(el.tagName + '.' + String(el.className || '').trim() + '>vw');
    const p = el.parentElement;
    if (!p || p === document.body || p === document.documentElement) continue;
    const pst = getComputedStyle(p);
    if (pst.display === 'inline' || /auto|scroll|hidden|clip/.test(pst.overflowX)) continue;
    const pr = p.getBoundingClientRect();
    if (pr.width > 0 && (r.right > pr.right + 1.5 || r.left < pr.left - 1.5)) htmlEscapes.push(el.tagName + '.' + String(el.className || '').trim() + ' escaped ' + p.tagName);
  }
  for (const el of document.querySelectorAll('.reveal, .sys-card, .deliv-card')) {
    if (el.hidden || el.closest('[hidden]')) continue;
    const st = getComputedStyle(el);
    if (st.display !== 'none' && parseFloat(st.opacity) < 0.99) stuckOpacity.push(el.tagName + '.' + String(el.className || '').trim());
  }
  return {
    len: (document.body?.innerText || '').trim().length,
    overflow: Math.max(0, document.documentElement.scrollWidth - vw),
    navLinks: document.querySelectorAll('nav a, header a').length + Array.from(document.querySelectorAll('sbc-side-nav')).reduce((sum, el) => sum + (el.shadowRoot ? el.shadowRoot.querySelectorAll('button[data-path], a[href]').length : 0), 0),
    svgLeaks, htmlEscapes, stuckOpacity,
  };
})()`;

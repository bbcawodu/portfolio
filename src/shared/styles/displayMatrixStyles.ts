/** Display Matrix (`[data-layout-mode]`, `[data-diagram-mode]`) and `@container` responsive layout rules. */
export const PORTFOLIO_DISPLAY_MATRIX_STYLES = `
  [data-layout-override="true"] main#main {
    width: 100%;
    max-width: min(100%, var(--container-width, 1280px));
    margin-inline: auto;
    border-inline: 1px dashed var(--line);
  }
  [data-layout-override="true"] .site-header .wrap,
  [data-layout-override="true"] .page-footer .wrap {
    max-width: min(100% - 28px, var(--container-width, 1280px));
  }
  [data-hero-density="compact"] .hero {
    padding: 18px 0 24px;
  }
  [data-density="compact"] .section {
    padding: 24px 0;
  }
  [data-density="compact"] main#main > .section:first-of-type {
    padding-top: 18px;
  }
  [data-density="spacious"] .section {
    padding: 48px 0;
  }
  [data-density="spacious"] main#main > .section:first-of-type {
    padding-top: 24px;
  }

  [data-diagram-mode="stacked"] .arch-svg { display: none; }
  [data-diagram-mode="stacked"] .arch-stacked-flow { display: grid; }
  [data-diagram-mode="horizontal"] .arch-svg { display: block; }
  [data-diagram-mode="horizontal"] .arch-stacked-flow { display: none; }

  [data-layout-mode="mobile-compact"] .hero-grid,
  [data-layout-mode="mobile-compact"] .roi-row,
  [data-layout-mode="mobile-compact"] .guide-grid,
  [data-layout-mode="mobile-compact"] .systems-grid,
  [data-layout-mode="mobile-compact"] .tooling-grid,
  [data-layout-mode="mobile-compact"] .pkg-grid,
  [data-layout-mode="mobile-compact"] .prior-grid,
  [data-layout-mode="mobile-compact"] .ba-grid,
  [data-layout-mode="mobile-compact"] .wt-panel,
  [data-layout-mode="mobile-compact"] .glossary-grid,
  [data-layout-mode="mobile-compact"] .skills-grid { grid-template-columns: 1fr; }

  [data-layout-mode="mobile-compact"] .arch-diagram-card,
  [data-layout-mode="mobile-compact"] .walkthrough-shell,
  [data-layout-mode="mobile-compact"] .sys-card,
  [data-layout-mode="mobile-compact"] .deliv-card { padding: 1rem; }

  [data-layout-mode="tablet-split"] .hero-grid,
  [data-layout-mode="tablet-split"] .roi-row,
  [data-layout-mode="tablet-split"] .ba-grid,
  [data-layout-mode="tablet-split"] .wt-panel { grid-template-columns: 1fr; }

  [data-layout-mode="tablet-split"] .guide-grid,
  [data-layout-mode="tablet-split"] .systems-grid,
  [data-layout-mode="tablet-split"] .tooling-grid,
  [data-layout-mode="tablet-split"] .pkg-grid,
  [data-layout-mode="tablet-split"] .prior-grid,
  [data-layout-mode="tablet-split"] .skills-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }

  [data-layout-mode="desktop-standard"] .systems-grid,
  [data-layout-mode="desktop-wide"] .systems-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }

  [data-layout-mode="desktop-standard"] .guide-grid,
  [data-layout-mode="desktop-wide"] .guide-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); }

  [data-layout-mode="desktop-standard"] .tooling-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  [data-layout-mode="desktop-wide"] .tooling-grid { grid-template-columns: repeat(4, minmax(0, 1fr)); }

  [data-layout-mode="desktop-standard"] .pkg-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); }
  [data-layout-mode="desktop-wide"] .pkg-grid { grid-template-columns: repeat(4, minmax(0, 1fr)); }

  [data-layout-mode="tv-10ft"] .systems-grid,
  [data-layout-mode="tv-10ft"] .pkg-grid { grid-template-columns: repeat(4, minmax(0, 1fr)); }

  [data-layout-mode="tv-compact"] .systems-grid,
  [data-layout-mode="tv-compact"] .pkg-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); }

  @container portfolio-main (max-width: 860px) {
    .hero-grid, .roi-row, .ba-grid, .wt-panel { grid-template-columns: 1fr; }
  }
  @container portfolio-main (max-width: 639px) {
    .guide-grid, .systems-grid, .tooling-grid, .pkg-grid, .prior-grid, .skills-grid, .glossary-grid {
      grid-template-columns: 1fr;
    }
  }
`;

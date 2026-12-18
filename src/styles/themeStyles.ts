/** Editorial cinema dark-first & crisp-light dual theme tokens with semantic elevation & z-index hierarchy. */
export const PORTFOLIO_THEME_STYLES = `
  :root {
    color-scheme: dark;
    --bg: #0b0c10;
    --bg-alt: #0f1117;
    --surface: #13161f;
    --surface-elevated: #181c27;
    --surface-raised: #1e2330;
    --accent: #e5a93c;
    --accent-strong: #f2be5c;
    --accent-cyan: #7dd3fc;
    --on-accent: #0b0c10;
    --cta-bg: #ffffff;
    --cta-text: #0b0c10;
    --text: #f5f7fa;
    --muted: #98a2b3;
    --line: rgba(255, 255, 255, 0.14);
    --line-subtle: rgba(255, 255, 255, 0.08);
    --surface-rim: inset 0 1px 0 rgba(255, 255, 255, 0.08);
    --surface-rim-strong: inset 0 1px 0 rgba(255, 255, 255, 0.14);
    --hero-wash: radial-gradient(ellipse 68% 48% at 78% 12%, rgba(229, 169, 60, 0.08), transparent 64%);
    --shadow: 0 24px 60px rgba(0, 0, 0, 0.55);
    --z-base: 0;
    --z-raised: 10;
    --z-sticky: 100;
    --z-popover: 200;
    --z-modal: 300;
    --z-toast: 400;
    --ease-spring: cubic-bezier(0.22, 1, 0.36, 1);
    --focus-ring-inner: #0b0c10;
    --focus-ring-outer: #f2be5c;
    --scrollbar-track: transparent;
    --scrollbar-thumb: rgba(255, 255, 255, 0.18);
    --scrollbar-thumb-hover: rgba(255, 255, 255, 0.32);
    --shimmer-base: #0d1018;
    --shimmer-highlight: rgba(255, 255, 255, 0.06);
    --diagram-rim: rgba(255, 255, 255, 0.12);
    --diagram-rim-strong: rgba(255, 255, 255, 0.2);
    --font-display: 'Cormorant Garamond', Georgia, serif;
    --font-sans: 'Inter', system-ui, -apple-system, 'Segoe UI', sans-serif;
    --font-mono: 'JetBrains Mono', ui-monospace, SFMono-Regular, monospace;
  }

  :root[data-theme="light"] {
    color-scheme: light;
    --bg: #fafafa;
    --bg-alt: #f3f4f6;
    --surface: #ffffff;
    --surface-elevated: #f8fafc;
    --surface-raised: #f1f5f9;
    --accent: #b45309;
    --accent-strong: #92400e;
    --accent-cyan: #0369a1;
    --on-accent: #ffffff;
    --cta-bg: #0f172a;
    --cta-text: #ffffff;
    --text: #0f172a;
    --muted: #475569;
    --line: rgba(15, 23, 42, 0.16);
    --line-subtle: rgba(15, 23, 42, 0.09);
    --surface-rim: inset 0 1px 0 rgba(255, 255, 255, 0.85);
    --surface-rim-strong: inset 0 1px 0 rgba(255, 255, 255, 1);
    --hero-wash: radial-gradient(ellipse 68% 48% at 78% 10%, rgba(180, 83, 9, 0.06), transparent 64%);
    --shadow: 0 18px 40px rgba(15, 23, 42, 0.08);
    --focus-ring-inner: #ffffff;
    --focus-ring-outer: #92400e;
    --scrollbar-thumb: rgba(15, 23, 42, 0.2);
    --scrollbar-thumb-hover: rgba(15, 23, 42, 0.36);
    --shimmer-base: #e2e8f0;
    --shimmer-highlight: rgba(255, 255, 255, 0.55);
    --diagram-rim: rgba(15, 23, 42, 0.16);
    --diagram-rim-strong: rgba(15, 23, 42, 0.28);
  }

  *, *::before, *::after { box-sizing: border-box; }
  html { scroll-behavior: smooth; }
  body {
    margin: 0;
    background: var(--bg);
    color: var(--text);
    font: 400 16px/1.65 var(--font-sans);
    -webkit-font-smoothing: antialiased;
    -moz-osx-font-smoothing: grayscale;
    text-rendering: optimizeLegibility;
  }
  a { color: var(--accent-strong); text-underline-offset: 3px; }
  a:hover { color: var(--text); }

  ::view-transition-old(root),
  ::view-transition-new(root) { animation: none; mix-blend-mode: normal; }

  .reveal,
  .js .reveal,
  .js .reveal.in {
    opacity: 1;
    transform: none;
  }
  @keyframes portfolio-reveal-glide {
    from { transform: translateY(6px); }
    to { transform: none; }
  }
  .js .reveal.in {
    animation: portfolio-reveal-glide 240ms var(--ease-spring) both;
  }
`;

/** Editorial cinema dark-first & crisp-light dual theme tokens (RFC-001 §10.8). */
export const PORTFOLIO_THEME_STYLES = `
  :root {
    color-scheme: dark;
    --bg: #0b0c10;
    --bg-alt: #0f1117;
    --surface: #13161f;
    --surface-elevated: #181c27;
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
    --hero-wash: radial-gradient(ellipse 68% 48% at 78% 12%, rgba(229, 169, 60, 0.08), transparent 64%);
    --shadow: 0 24px 60px rgba(0, 0, 0, 0.55);
    --font-display: 'Cormorant Garamond', Georgia, serif;
    --font-sans: 'Inter', system-ui, -apple-system, 'Segoe UI', sans-serif;
    --font-mono: 'JetBrains Mono', ui-monospace, SFMono-Regular, monospace;
  }

  :root[data-theme="light"] {
    color-scheme: light;
    --bg: #fafafa;
    --bg-alt: #f3f4f6;
    --surface: #ffffff;
    --surface-elevated: #ffffff;
    --accent: #b45309;
    --accent-strong: #92400e;
    --accent-cyan: #0369a1;
    --on-accent: #ffffff;
    --cta-bg: #0f172a;
    --cta-text: #ffffff;
    --text: #0f172a;
    --muted: #475569;
    --line: rgba(15, 23, 42, 0.14);
    --line-subtle: rgba(15, 23, 42, 0.08);
    --hero-wash: radial-gradient(ellipse 68% 48% at 78% 10%, rgba(180, 83, 9, 0.06), transparent 64%);
    --shadow: 0 18px 40px rgba(15, 23, 42, 0.07);
  }

  *, *::before, *::after { box-sizing: border-box; }
  html { scroll-behavior: smooth; }
  body {
    margin: 0;
    background: var(--bg);
    color: var(--text);
    font: 400 16px/1.65 var(--font-sans);
    -webkit-font-smoothing: antialiased;
  }
  a { color: var(--accent-strong); text-underline-offset: 3px; }
  a:hover { color: var(--text); }

  ::view-transition-old(root),
  ::view-transition-new(root) { animation: none; mix-blend-mode: normal; }

  .js .reveal { opacity: 0; transform: translateY(14px); transition: opacity 0.45s cubic-bezier(0.22, 1, 0.36, 1), transform 0.45s cubic-bezier(0.22, 1, 0.36, 1); }
  .js .reveal.in { opacity: 1; transform: none; }
  @media (prefers-reduced-motion: reduce) {
    html { scroll-behavior: auto; }
    .js .reveal { opacity: 1; transform: none; transition: none; }
  }
`;

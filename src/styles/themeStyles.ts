/** Editorial dark-first & warm-light dual theme tokens with circular view-transition support. */
export const PORTFOLIO_THEME_STYLES = `
  :root {
    color-scheme: dark;
    --bg: #07070c;
    --bg-alt: #0d0d16;
    --surface: #12121f;
    --surface-elevated: #181829;
    --accent: #f5b942;
    --accent-strong: #ffd26a;
    --accent-secondary: #ff4d7d;
    --accent-cyan: #38d9f5;
    --on-accent: #120d05;
    --text: #f5f2eb;
    --muted: #a6a3b5;
    --line: rgba(245, 185, 66, 0.18);
    --line-subtle: rgba(255, 255, 255, 0.08);
    --hero-wash: radial-gradient(ellipse 75% 55% at 72% 18%, rgba(245, 185, 66, 0.14), transparent 62%),
      radial-gradient(ellipse 55% 45% at 15% 82%, rgba(255, 77, 125, 0.1), transparent 58%);
    --shadow: 0 22px 60px rgba(0, 0, 0, 0.45);
    --font-display: 'Cormorant Garamond', Georgia, serif;
    --font-sans: 'Inter', system-ui, -apple-system, 'Segoe UI', sans-serif;
    --font-mono: 'JetBrains Mono', ui-monospace, SFMono-Regular, monospace;
  }

  :root[data-theme="light"] {
    color-scheme: light;
    --bg: #fbf9f5;
    --bg-alt: #f3ede2;
    --surface: #ffffff;
    --surface-elevated: #fffdf9;
    --accent: #b5650d;
    --accent-strong: #8f4d06;
    --accent-secondary: #c92a5b;
    --accent-cyan: #0b6f8c;
    --on-accent: #ffffff;
    --text: #1c1917;
    --muted: #5c5552;
    --line: rgba(181, 101, 13, 0.24);
    --line-subtle: rgba(28, 25, 23, 0.1);
    --hero-wash: radial-gradient(ellipse 75% 55% at 75% 15%, rgba(245, 185, 66, 0.22), transparent 60%),
      radial-gradient(ellipse 55% 45% at 15% 85%, rgba(201, 42, 91, 0.09), transparent 55%);
    --shadow: 0 18px 42px rgba(28, 25, 23, 0.08);
  }

  *, *::before, *::after { box-sizing: border-box; }
  html { scroll-behavior: smooth; }
  body {
    margin: 0;
    background: var(--bg);
    color: var(--text);
    font: 400 16.5px/1.68 var(--font-sans);
    -webkit-font-smoothing: antialiased;
  }
  a { color: var(--accent-strong); text-underline-offset: 3px; }
  a:hover { color: var(--text); }

  ::view-transition-old(root),
  ::view-transition-new(root) { animation: none; mix-blend-mode: normal; }

  .js .reveal { opacity: 0; transform: translateY(18px); transition: opacity 0.65s ease, transform 0.65s ease; }
  .js .reveal.in { opacity: 1; transform: none; }
  @media (prefers-reduced-motion: reduce) {
    html { scroll-behavior: auto; }
    .js .reveal { opacity: 1; transform: none; transition: none; }
  }
`;

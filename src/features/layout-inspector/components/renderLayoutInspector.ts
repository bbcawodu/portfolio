import { escapeHtml } from '@openwebclient/ui-kit/dom-utils';
import { LAYOUT_DEVICE_PRESETS, SCALE_BREAKPOINT_TICKS } from '../data/index.ts';
import { PORTFOLIO_ICONS } from '../../../components/icons.ts';

/** Renders the progressive-disclosure Shift+D / Inspect Layout 4-control dogfooding drawer. */
export function renderLayoutInspectorHtml(): string {
  const presetsHtml = LAYOUT_DEVICE_PRESETS.map(
    (preset) =>
      `<button type="button" class="inspector-chip" data-layout-preset="${escapeHtml(preset.id)}" disabled aria-disabled="true">${escapeHtml(preset.label)}</button>`,
  ).join('');

  const ticksHtml = SCALE_BREAKPOINT_TICKS.map((px) => `<span>${px}</span>`).join('');

  return `
    <aside id="layout-inspector-drawer" class="inspector-drawer" role="dialog" aria-modal="false" aria-label="Layout &amp; Device Dogfooding Inspector" hidden>
      <div class="inspector-head">
        <div>
          <span class="sys-tag">RFC-005 Live Dogfooding · Shift+D</span>
          <h2 class="inspector-title">Layout &amp; Device Inspector</h2>
        </div>
        <button id="inspector-close-btn" class="icon-btn" type="button" aria-label="Close layout inspector">${PORTFOLIO_ICONS.close}</button>
      </div>

      <div class="inspector-section">
        <div class="inspector-row">
          <div>
            <span class="inspector-label">1. Strict Binding (Auto)</span>
            <p class="inspector-hint">Locks to live container geometry; unlock to dogfood presets &amp; scale.</p>
          </div>
          <button id="inspector-strict-toggle" class="inspector-switch active" type="button" role="switch" aria-checked="true">Auto: ON</button>
        </div>
        <p id="inspector-strict-reason" class="inspector-strict-reason" role="status">Viewport controls are locked to live browser size while Auto: ON. Switch to Auto: OFF to test device presets, custom dimensions, or the 0 → 1 scale scrubber.</p>
      </div>

      <div class="inspector-section">
        <span class="inspector-label">2. DeviceContext Presets</span>
        <div class="inspector-presets">${presetsHtml}</div>
      </div>

      <div class="inspector-section">
        <span class="inspector-label">3. Exact W × H, Rotate &amp; 0 → 1 Continuous Scrub</span>
        <div class="inspector-dims-row">
          <label class="inspector-field">
            <span>W (px)</span>
            <input id="inspector-width" type="number" min="320" max="2560" step="10" value="1280" disabled aria-disabled="true" />
          </label>
          <label class="inspector-field">
            <span>H (px)</span>
            <input id="inspector-height" type="number" min="320" max="2160" step="10" value="720" disabled aria-disabled="true" />
          </label>
          <button id="inspector-rotate-btn" class="btn inspector-rotate-btn" type="button" aria-label="Swap simulated width and height" disabled aria-disabled="true">⇄ Rotate</button>
        </div>
        <div class="inspector-scale-wrap">
          <div class="inspector-scale-head">
            <label for="inspector-scale-range">0 → 1 Scale Scrubber</label>
            <span id="inspector-scale-value">0.6000 · 1280px</span>
          </div>
          <input id="inspector-scale-range" class="inspector-range" type="range" min="0" max="1" step="0.01" value="0.6" aria-label="Continuous 0 to 1 layout scale scrubber" disabled aria-disabled="true" />
          <div class="inspector-ticks" aria-hidden="true">${ticksHtml}</div>
        </div>
      </div>

      <div class="inspector-section">
        <div class="inspector-row">
          <span class="inspector-label">4. Live Matrix Readout</span>
          <button id="inspector-sweep-btn" class="btn primary inspector-sweep-btn" type="button">Run 0→1 Sweep</button>
        </div>
        <dl class="inspector-readout">
          <div><dt>mode</dt><dd id="inspector-readout-mode">desktop-standard</dd></div>
          <div><dt>navChrome</dt><dd id="inspector-readout-chrome">top-bar</dd></div>
          <div><dt>gridColumns</dt><dd id="inspector-readout-cols">3</dd></div>
          <div><dt>heroDensity</dt><dd id="inspector-readout-hero">standard</dd></div>
          <div><dt>strictBinding</dt><dd id="inspector-readout-strict">true</dd></div>
          <div><dt>Box Leaks</dt><dd id="inspector-readout-leaks" class="inspector-leaks-ok">0</dd></div>
        </dl>
        <div id="inspector-sweep-status" class="inspector-sweep-status" role="status" aria-live="polite">Ready — click Run 0→1 Sweep to audit 9 continuous scale samples live.</div>
      </div>
    </aside>
  `;
}

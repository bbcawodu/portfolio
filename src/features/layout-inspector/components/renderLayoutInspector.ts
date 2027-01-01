import { escapeHtml } from '@openwebclient/ui-kit/dom-utils';
import { LAYOUT_DEVICE_PRESETS, SCALE_BREAKPOINT_TICKS } from '../data/index.ts';
import { PORTFOLIO_ICONS } from '../../../components/icons.ts';
import {
  INSPECTOR_LABEL_KEY,
  resolveInspectorLabel,
  type InspectorLabelTranslator,
} from './inspectorCopy.ts';

/** Renders the progressive-disclosure Shift+D / Inspect Layout 4-control dogfooding drawer. */
export function renderLayoutInspectorHtml(t?: InspectorLabelTranslator): string {
  const label = (key: (typeof INSPECTOR_LABEL_KEY)[keyof typeof INSPECTOR_LABEL_KEY]) =>
    escapeHtml(resolveInspectorLabel(key, t));
  const presetsHtml = LAYOUT_DEVICE_PRESETS.map(
    (preset) =>
      `<button type="button" class="inspector-chip" data-layout-preset="${escapeHtml(preset.id)}" disabled aria-disabled="true">${escapeHtml(preset.label)}</button>`,
  ).join('');

  const ticksHtml = SCALE_BREAKPOINT_TICKS.map((px) => `<span>${px}</span>`).join('');

  return `
    <aside id="layout-inspector-drawer" class="inspector-drawer" role="dialog" aria-modal="false" aria-label="${label(INSPECTOR_LABEL_KEY.dialogAria)}" hidden>
      <div class="inspector-head">
        <div>
          <span class="sys-tag">${label(INSPECTOR_LABEL_KEY.eyebrow)}</span>
          <h2 class="inspector-title">${label(INSPECTOR_LABEL_KEY.title)}</h2>
        </div>
        <button id="inspector-close-btn" class="icon-btn" type="button" aria-label="${label(INSPECTOR_LABEL_KEY.closeAria)}">${PORTFOLIO_ICONS.close}</button>
      </div>

      <div class="inspector-section">
        <div class="inspector-row">
          <div>
            <span class="inspector-label">${label(INSPECTOR_LABEL_KEY.strictLabel)}</span>
            <p class="inspector-hint">${label(INSPECTOR_LABEL_KEY.strictHint)}</p>
          </div>
          <button id="inspector-strict-toggle" class="inspector-switch active" type="button" role="switch" aria-checked="true">${label(INSPECTOR_LABEL_KEY.strictToggleOn)}</button>
        </div>
        <p id="inspector-strict-reason" class="inspector-strict-reason" role="status">${label(INSPECTOR_LABEL_KEY.strictReasonLocked)}</p>
      </div>

      <div class="inspector-section">
        <span class="inspector-label">${label(INSPECTOR_LABEL_KEY.presetsLabel)}</span>
        <div class="inspector-presets">${presetsHtml}</div>
      </div>

      <div class="inspector-section">
        <span class="inspector-label">${label(INSPECTOR_LABEL_KEY.dimsLabel)}</span>
        <div class="inspector-dims-row">
          <label class="inspector-field">
            <span>W (px)</span>
            <input id="inspector-width" type="number" min="320" max="2560" step="10" value="1280" disabled aria-disabled="true" />
          </label>
          <label class="inspector-field">
            <span>H (px)</span>
            <input id="inspector-height" type="number" min="320" max="2160" step="10" value="720" disabled aria-disabled="true" />
          </label>
          <button id="inspector-rotate-btn" class="btn inspector-rotate-btn" type="button" aria-label="${label(INSPECTOR_LABEL_KEY.rotateAria)}" disabled aria-disabled="true">${label(INSPECTOR_LABEL_KEY.rotateCta)}</button>
        </div>
        <div class="inspector-scale-wrap">
          <div class="inspector-scale-head">
            <label for="inspector-scale-range">${label(INSPECTOR_LABEL_KEY.scaleLabel)}</label>
            <span id="inspector-scale-value">0.6000 · 1280px</span>
          </div>
          <input id="inspector-scale-range" class="inspector-range" type="range" min="0" max="1" step="0.01" value="0.6" aria-label="${label(INSPECTOR_LABEL_KEY.scaleAria)}" disabled aria-disabled="true" />
          <div class="inspector-ticks" aria-hidden="true">${ticksHtml}</div>
        </div>
      </div>

      <div class="inspector-section">
        <div class="inspector-row">
          <span class="inspector-label">${label(INSPECTOR_LABEL_KEY.readoutLabel)}</span>
          <button id="inspector-sweep-btn" class="btn primary inspector-sweep-btn" type="button">${label(INSPECTOR_LABEL_KEY.sweepCta)}</button>
        </div>
        <dl class="inspector-readout">
          <div><dt>mode</dt><dd id="inspector-readout-mode">desktop-standard</dd></div>
          <div><dt>navChrome</dt><dd id="inspector-readout-chrome">top-bar</dd></div>
          <div><dt>gridColumns</dt><dd id="inspector-readout-cols">3</dd></div>
          <div><dt>heroDensity</dt><dd id="inspector-readout-hero">standard</dd></div>
          <div><dt>strictBinding</dt><dd id="inspector-readout-strict">true</dd></div>
          <div><dt>Box Leaks</dt><dd id="inspector-readout-leaks" class="inspector-leaks-ok">0</dd></div>
        </dl>
        <div id="inspector-sweep-status" class="inspector-sweep-status" role="status" aria-live="polite">${label(INSPECTOR_LABEL_KEY.sweepReady)}</div>
      </div>
    </aside>
  `;
}

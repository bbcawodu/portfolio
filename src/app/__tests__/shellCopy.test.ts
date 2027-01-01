import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  DEFAULT_SHELL_LABELS,
  SHELL_LABEL_KEY,
  formatFilterStatus,
  formatNextPageLabel,
  formatNextUpSummary,
  formatPageCounter,
  formatPrevPageLabel,
  formatRouteStatus,
  formatSweepToast,
  formatThemeToast,
  isShellLabelKey,
  resolveShellLabel,
} from '../shellCopy.ts';

describe('shellCopy', () => {
  it('validates ShellLabelKey and resolves custom or default labels', () => {
    for (const key of Object.values(SHELL_LABEL_KEY)) {
      assert.equal(isShellLabelKey(key), true);
      assert.ok(DEFAULT_SHELL_LABELS[key].length > 0);
    }

    assert.equal(isShellLabelKey('shell.unknown'), false);
    assert.equal(isShellLabelKey(42), false);
    assert.equal(
      resolveShellLabel(SHELL_LABEL_KEY.skipToMain),
      DEFAULT_SHELL_LABELS[SHELL_LABEL_KEY.skipToMain],
    );
    assert.equal(
      resolveShellLabel(SHELL_LABEL_KEY.skipToMain, () => 'Ir al contenido'),
      'Ir al contenido',
    );
  });

  it('formats shell status, pagination, and toast strings', () => {
    assert.equal(formatPageCounter(0, 6, 'Overview'), 'Page 1 of 6 · Overview');
    assert.equal(formatNextUpSummary('Impact summary'), 'Next up: Impact summary');
    assert.equal(formatPrevPageLabel('Overview'), '← Overview');
    assert.equal(formatNextPageLabel('Impact'), 'Next: Impact →');
    assert.equal(formatRouteStatus('Systems', 'Open-Source Systems'), 'Viewing Systems — Open-Source Systems');
    assert.equal(formatThemeToast('Midnight'), 'Theme: Midnight');
    assert.equal(formatThemeToast(), 'Theme: Updated');
    assert.equal(formatSweepToast(0, 12), '0→1 Sweep: 0 leak(s) across 12 sizes');
    assert.equal(formatFilterStatus(3, 8, 'systems', 'All'), 'Showing 3 of 8 systems · All');
  });
});

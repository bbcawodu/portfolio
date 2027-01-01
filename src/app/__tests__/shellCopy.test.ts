import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  DEFAULT_SHELL_LABELS,
  SHELL_LABEL_KEY,
  isShellLabelKey,
  resolveShellLabel,
} from '../shellCopy.ts';

describe('shellCopy', () => {
  it('validates ShellLabelKey and resolves custom or default labels', () => {
    assert.equal(isShellLabelKey(SHELL_LABEL_KEY.skipToMain), true);
    assert.equal(isShellLabelKey('shell.unknown'), false);
    assert.equal(
      resolveShellLabel(SHELL_LABEL_KEY.skipToMain),
      DEFAULT_SHELL_LABELS[SHELL_LABEL_KEY.skipToMain],
    );
    assert.equal(
      resolveShellLabel(SHELL_LABEL_KEY.skipToMain, () => 'Ir al contenido'),
      'Ir al contenido',
    );
  });
});

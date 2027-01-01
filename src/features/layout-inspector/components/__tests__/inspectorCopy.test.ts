import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  DEFAULT_INSPECTOR_LABELS,
  INSPECTOR_LABEL_KEY,
  isInspectorLabelKey,
  resolveInspectorLabel,
} from '../inspectorCopy.ts';

describe('inspectorCopy', () => {
  it('validates InspectorLabelKey and resolves custom or default labels', () => {
    assert.equal(isInspectorLabelKey(INSPECTOR_LABEL_KEY.title), true);
    assert.equal(isInspectorLabelKey('inspector.unknown'), false);
    assert.equal(
      resolveInspectorLabel(INSPECTOR_LABEL_KEY.title),
      DEFAULT_INSPECTOR_LABELS[INSPECTOR_LABEL_KEY.title],
    );
    assert.equal(
      resolveInspectorLabel(INSPECTOR_LABEL_KEY.title, () => 'Inspector de Diseño'),
      'Inspector de Diseño',
    );
  });
});

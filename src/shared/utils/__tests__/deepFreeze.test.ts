import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { deepFreeze } from '../deepFreeze.ts';

describe('deepFreeze', () => {
  it('recursively freezes nested objects and arrays', () => {
    const sample = deepFreeze({
      title: 'Portfolio',
      items: [{ id: 1, tags: ['a', 'b'] }],
    });

    assert.equal(Object.isFrozen(sample), true);
    assert.equal(Object.isFrozen(sample.items), true);
    assert.equal(Object.isFrozen(sample.items[0]), true);
    assert.equal(Object.isFrozen(sample.items[0]?.tags), true);
  });

  it('returns primitives and null unchanged', () => {
    assert.equal(deepFreeze(null), null);
    assert.equal(deepFreeze('hello'), 'hello');
    assert.equal(deepFreeze(42), 42);
  });
});

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import { promiseAllProperties } from '../src/promiseAllProperties.ts';

describe('named export', () => {
  it('should be able to use named import', async () => {
    const { a, b } = await promiseAllProperties({
      a: Promise.resolve(1 as const),
      b: Promise.resolve(2 as const),
    });

    assert.equal(a, 1);
    assert.equal(b, 2);
  });
});

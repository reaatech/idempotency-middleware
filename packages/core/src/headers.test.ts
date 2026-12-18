import { describe, expect, it } from 'vitest';
import { normalizeHeaders } from './headers.js';

describe('normalizeHeaders', () => {
  it('normalizes strings, numbers, arrays, and undefined values', () => {
    expect(
      normalizeHeaders({
        'content-type': 'application/json',
        'x-count': 2,
        'x-values': ['one', 'two'],
        'x-missing': undefined,
      }),
    ).toEqual({
      'content-type': 'application/json',
      'x-count': '2',
      'x-values': 'one, two',
    });
  });
});

import { describe, expect, it } from 'vitest';

describe('test runner health check', () => {
  it('executes ESM tests in the Node environment', () => {
    expect(2 + 2).toBe(4);
  });
});

import { describe, expect, it, vi } from 'vitest';
import { asyncHandler } from '../../src/middlewares/asyncHandler.js';

describe('asyncHandler', () => {
  it('passes req, res, next through for a sync-happy-path controller', async () => {
    const req = { body: { value: 42 } };
    const res = { json: vi.fn() };
    const next = vi.fn();
    const controller = vi.fn((passedReq, passedRes, passedNext) => {
      expect(passedReq).toBe(req);
      expect(passedRes).toBe(res);
      expect(passedNext).toBe(next);
      passedRes.json({ ok: true });
    });

    await asyncHandler(controller)(req, res, next);

    expect(controller).toHaveBeenCalledWith(req, res, next);
    expect(res.json).toHaveBeenCalledWith({ ok: true });
    expect(next).not.toHaveBeenCalled();
  });

  it('calls next with rejected promise errors', async () => {
    const req = {};
    const res = {};
    const next = vi.fn();
    const error = new Error('boom');
    const controller = vi.fn(async () => {
      throw error;
    });

    await asyncHandler(controller)(req, res, next);

    expect(next).toHaveBeenCalledWith(error);
  });
});

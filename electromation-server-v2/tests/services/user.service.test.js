import bcrypt from 'bcryptjs';
import { beforeEach, afterEach, describe, expect, it, vi } from 'vitest';
import { mkdtempSync, rmSync } from 'fs';
import os from 'os';
import path from 'path';

const mockState = vi.hoisted(() => ({
  db: null,
  dbProxy: null,
}));

mockState.dbProxy = new Proxy({}, {
  get(_target, prop) {
    const value = mockState.db?.[prop];
    return typeof value === 'function' ? value.bind(mockState.db) : value;
  },
});

vi.mock('../../src/config/db.js', () => ({
  default: mockState.dbProxy,
}));

let currentTempDir = null;

async function loadServices() {
  vi.resetModules();
  process.env.JWT_SECRET = 'test-secret';

  currentTempDir = mkdtempSync(path.join(os.tmpdir(), 'electromation-service-test-'));
  const tempDbPath = path.join(currentTempDir, 'electromation-test.db');
  process.env.DATABASE_URL = 'file:' + tempDbPath;
  process.env.SQLITE_PATH = tempDbPath;

  const { createTestDb } = await import('../setup/db.setup.js');
  mockState.db = createTestDb(tempDbPath);

  const authService = await import('../../src/services/auth.service.js');
  const userService = await import('../../src/services/user.service.js');

  return {
    authService,
    db: mockState.db,
    userService,
  };
}

describe('user service with isolated database', () => {
  beforeEach(() => {
    mockState.db?.close();
    mockState.db = null;
  });

  afterEach(async () => {
    mockState.db?.close();
    mockState.db = null;

    try {
      const { prisma } = await import('../../src/config/prisma.js');
      await prisma.$disconnect();
    } catch (_) {}

    if (currentTempDir) {
      try {
        rmSync(currentTempDir, { recursive: true, force: true });
      } catch (_) {}
      currentTempDir = null;
    }
  });

  it('creates a user with a UUID and hashed password through signup', async () => {
    const { authService, db } = await loadServices();

    const created = await authService.signup({
      firstname: 'Ada',
      lastname: 'Lovelace',
      email: 'Ada@Example.com',
      password: 'correct-horse-battery',
      language: 'en',
    }, 'vitest');

    expect(created.id).toMatch(/^[0-9a-f-]{36}$/i);
    expect(created.email).toBe('ada@example.com');
    expect(created).not.toHaveProperty('password_hash');
    expect(created.access_token).toEqual(expect.any(String));
    expect(created.refresh_token).toEqual(expect.any(String));

    const row = db.prepare('SELECT * FROM users WHERE id = ?').get(created.id);
    expect(row.email).toBe('ada@example.com');
    expect(row.password_hash).not.toBe('correct-horse-battery');
    await expect(bcrypt.compare('correct-horse-battery', row.password_hash)).resolves.toBe(true);
  });

  it('retrieves and updates a user profile', async () => {
    const { authService, userService } = await loadServices();

    const created = await authService.signup({
      firstname: 'Grace',
      lastname: 'Hopper',
      email: 'grace@example.com',
      password: 'compiler',
    });

    const loaded = await userService.getMe(created.id);
    expect(loaded).toMatchObject({
      id: created.id,
      firstname: 'Grace',
      lastname: 'Hopper',
      email: 'grace@example.com',
    });
    expect(loaded).not.toHaveProperty('password_hash');

    const updated = await userService.updateMe(created.id, {
      firstname: 'Amazing',
      language: 'hi',
      birthdate: '1906-12-09',
    });

    expect(updated).toMatchObject({
      id: created.id,
      firstname: 'Amazing',
      lastname: 'Hopper',
      language: 'hi',
      birthdate: '1906-12-09',
    });
    expect(updated).not.toHaveProperty('password_hash');
  });

  it('rejects duplicate primary email signup', async () => {
    const { authService } = await loadServices();

    await authService.signup({
      firstname: 'First',
      email: 'duplicate@example.com',
      password: 'password-one',
    });

    await expect(authService.signup({
      firstname: 'Second',
      email: '  DUPLICATE@example.com  ',
      password: 'password-two',
    })).rejects.toMatchObject({
      name: 'ConflictError',
      statusCode: 409,
    });
  });

  it('rejects duplicate secondary emails', async () => {
    const { authService, userService } = await loadServices();

    const created = await authService.signup({
      firstname: 'Katherine',
      email: 'katherine@example.com',
      password: 'orbital-math',
    });

    expect(await userService.addSecondaryEmail(created.id, 'alt@example.com')).toEqual([]);

    const userRepo = await import('../../src/repositories/user.repository.js');
    const dbUser = await userRepo.findEmailsById(created.id);
    expect(dbUser.pending_secondary_emails).toEqual('["alt@example.com"]');

    await expect(userService.addSecondaryEmail(created.id, 'ALT@example.com')).rejects.toThrow(
      'Email already pending approval',
    );
    await expect(userService.addSecondaryEmail(created.id, 'katherine@example.com')).rejects.toThrow(
      'This is already your primary email',
    );
  });
});

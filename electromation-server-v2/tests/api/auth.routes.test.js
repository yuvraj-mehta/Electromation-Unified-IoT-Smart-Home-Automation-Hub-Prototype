import { mkdtempSync, rmSync } from 'fs';
import os from 'os';
import path from 'path';
import jwt from 'jsonwebtoken';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

const tempDir = mkdtempSync(path.join(os.tmpdir(), 'electromation-api-auth-'));
process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'api-auth-routes-test-secret';
process.env.SQLITE_PATH = path.join(tempDir, 'electromation-test.db');

let app;
let db;
let accessToken;
let userId;

beforeAll(async () => {
  ({ app } = await import('../../src/server.js'));
  ({ default: db } = await import('../../src/config/db.js'));

  const signupRes = await request(app)
    .post('/api/v1/auth/signup')
    .send({
      firstname: 'Route',
      lastname: 'Tester',
      email: 'route.tester@example.com',
      password: 'correct-horse-battery-staple',
      language: 'en',
    })
    .expect(201);

  accessToken = signupRes.body.data.access_token;
  userId = signupRes.body.data.id;
});

afterAll(() => {
  db?.close();
  rmSync(tempDir, { recursive: true, force: true });
});

describe('auth middleware and user route boundaries', () => {
  it('blocks public signup after the first admin exists', async () => {
    const res = await request(app)
      .post('/api/v1/auth/signup')
      .send({
        firstname: 'Second',
        email: 'second.admin@example.com',
        password: 'correct-horse-battery-staple',
      })
      .expect(409);

    expect(res.body).toMatchObject({
      error: 'ConflictError',
      message: 'Signup is closed after the first admin account is created',
    });
  });

  it('rejects unauthenticated requests to protected user endpoints', async () => {
    const res = await request(app)
      .get('/api/v1/me')
      .expect(401);

    expect(res.body).toMatchObject({
      error: 'AuthError',
      message: 'Authorization header missing or malformed',
    });
  });

  it('rejects malformed JWTs on protected user endpoints', async () => {
    const res = await request(app)
      .get('/api/v1/me')
      .set('Authorization', 'Bearer not-a-jwt')
      .expect(401);

    expect(res.body).toMatchObject({
      error: 'AuthError',
      message: 'Invalid or expired access token',
    });
  });

  it('rejects expired JWTs on protected user endpoints', async () => {
    const expiredToken = jwt.sign(
      { userId, role: 'admin', sessionId: 'expired-session' },
      process.env.JWT_SECRET,
      { expiresIn: '-1s' },
    );

    const res = await request(app)
      .get('/api/v1/me')
      .set('Authorization', `Bearer ${expiredToken}`)
      .expect(401);

    expect(res.body).toMatchObject({
      error: 'AuthError',
      message: 'Invalid or expired access token',
    });
  });

  it('allows a valid JWT to access the current user endpoint', async () => {
    const res = await request(app)
      .get('/api/v1/me')
      .set('Authorization', `Bearer ${accessToken}`)
      .expect(200);

    expect(res.body.data).toMatchObject({
      id: userId,
      email: 'route.tester@example.com',
      firstname: 'Route',
    });
    expect(res.body.data).not.toHaveProperty('password_hash');
  });

  it('rejects a JWT whose backing session has been revoked', async () => {
    const loginRes = await request(app)
      .post('/api/v1/auth/login')
      .set('User-Agent', 'revoked-session-test')
      .send({
        email: 'route.tester@example.com',
        password: 'correct-horse-battery-staple',
      })
      .expect(200);

    const sessionsRes = await request(app)
      .get('/api/v1/auth/sessions')
      .set('Authorization', `Bearer ${accessToken}`)
      .expect(200);

    const revokedSession = sessionsRes.body.data.find(s => s.user_agent === 'revoked-session-test');
    expect(revokedSession).toBeTruthy();

    await request(app)
      .delete(`/api/v1/auth/sessions/${revokedSession.id}`)
      .set('Authorization', `Bearer ${accessToken}`)
      .expect(200);

    const res = await request(app)
      .get('/api/v1/me')
      .set('Authorization', `Bearer ${loginRes.body.data.access_token}`)
      .expect(401);

    expect(res.body).toMatchObject({
      error: 'AuthError',
      message: 'Session expired or revoked. Please log in again.',
    });
  });

  it('rejects empty profile firstname at the HTTP layer', async () => {
    const res = await request(app)
      .patch('/api/v1/me')
      .set('Authorization', `Bearer ${accessToken}`)
      .send({ firstname: '' })
      .expect(400);

    expect(res.body).toMatchObject({
      message: 'firstname cannot be empty',
    });
  });

  it('rejects invalid secondary email formats at the HTTP layer', async () => {
    const res = await request(app)
      .post('/api/v1/me/emails')
      .set('Authorization', `Bearer ${accessToken}`)
      .send({ email: 'not-an-email' })
      .expect(400);

    expect(res.body).toMatchObject({
      message: 'Invalid email format',
    });
  });

  it('rejects password reuse when changing password', async () => {
    const res = await request(app)
      .patch('/api/v1/me/password')
      .set('Authorization', `Bearer ${accessToken}`)
      .send({
        current_password: 'correct-horse-battery-staple',
        new_password: 'correct-horse-battery-staple',
      })
      .expect(400);

    expect(res.body).toMatchObject({
      error: 'AppError',
      message: 'New password must differ from current password',
    });
  });
});

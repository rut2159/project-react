import request from 'supertest';
import { describe, it, beforeAll, afterAll, vi, expect } from 'vitest';
import buildApp from '../src/app';
import User from '../src/models/User';

describe('Auth & protected routes', () => {
  let app: any;

  beforeAll(async () => {
    app = buildApp;
    await app.ready();
  });

  afterAll(async () => {
    await app.close();
  });

  it('returns 401 for protected route without token', async () => {
    const res = await request(app.server).get('/api/tasks');
    expect(res.status).toBe(401);
  });

  it('login fails with invalid credentials', async () => {
    // Mock DB to return null (user not found)
    const findOneMock = vi.spyOn(User, 'findOne' as any).mockResolvedValue(null);

    const res = await request(app.server).post('/api/auth/login').send({ email: 'noone@example.com', password: 'bad' });
    expect([400, 401]).toContain(res.status);

    findOneMock.mockRestore();
  });
});

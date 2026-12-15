import { test, expect } from '@playwright/test';
import { VALID_USER } from '../../utils/api';

test.describe('POST /api/login', () => {
  test('returns a token for valid credentials', async ({ request }) => {
    const res = await request.post('/api/login', { data: VALID_USER });
    expect(res.status()).toBe(200);
    const body = await res.json();
    expect(body.token).toMatch(/^tok_/);
    expect(body.user).toBe('qa_user');
  });

  test('401 for wrong password', async ({ request }) => {
    const res = await request.post('/api/login', { data: { username: 'qa_user', password: 'nope' } });
    expect(res.status()).toBe(401);
    expect((await res.json()).error).toBe('invalid credentials');
  });

  test('400 when fields are missing', async ({ request }) => {
    const res = await request.post('/api/login', { data: { username: 'qa_user' } });
    expect(res.status()).toBe(400);
  });

  test('tasks endpoint requires a token', async ({ request }) => {
    const res = await request.get('/api/tasks');
    expect(res.status()).toBe(401);
  });

  test('tasks endpoint rejects a forged token', async ({ request }) => {
    const res = await request.get('/api/tasks', { headers: { Authorization: 'Bearer tok_fake' } });
    expect(res.status()).toBe(401);
  });
});

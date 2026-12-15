import { test, expect } from '@playwright/test';
import { getToken } from '../../utils/api';

test.describe('/api/tasks CRUD', () => {
  let headers: Record<string, string>;

  test.beforeEach(async ({ request }) => {
    await request.post('/api/reset');
    headers = { Authorization: `Bearer ${await getToken(request)}` };
  });

  test('create returns 201 and the new task', async ({ request }) => {
    const res = await request.post('/api/tasks', { headers, data: { title: 'API task' } });
    expect(res.status()).toBe(201);
    expect(await res.json()).toMatchObject({ title: 'API task', done: false, owner: 'qa_user' });
  });

  test('list contains created tasks', async ({ request }) => {
    await request.post('/api/tasks', { headers, data: { title: 'A' } });
    await request.post('/api/tasks', { headers, data: { title: 'B' } });
    const body = await (await request.get('/api/tasks', { headers })).json();
    expect(body.tasks.map((t: { title: string }) => t.title)).toEqual(['A', 'B']);
  });

  test('boundary: 80 chars accepted, 81 rejected', async ({ request }) => {
    expect((await request.post('/api/tasks', { headers, data: { title: 'a'.repeat(80) } })).status()).toBe(201);
    expect((await request.post('/api/tasks', { headers, data: { title: 'a'.repeat(81) } })).status()).toBe(400);
  });

  test('blank title returns 400', async ({ request }) => {
    const res = await request.post('/api/tasks', { headers, data: { title: '  ' } });
    expect(res.status()).toBe(400);
  });

  test('delete removes the task; second delete is 404', async ({ request }) => {
    const { id } = await (await request.post('/api/tasks', { headers, data: { title: 'temp' } })).json();
    expect((await request.delete(`/api/tasks/${id}`, { headers })).status()).toBe(204);
    expect((await request.delete(`/api/tasks/${id}`, { headers })).status()).toBe(404);
  });
});

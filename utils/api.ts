import { APIRequestContext, expect } from '@playwright/test';

export const VALID_USER = { username: 'qa_user', password: 'Passw0rd!' };

export async function getToken(request: APIRequestContext): Promise<string> {
  const res = await request.post('/api/login', { data: VALID_USER });
  expect(res.status()).toBe(200);
  return (await res.json()).token;
}

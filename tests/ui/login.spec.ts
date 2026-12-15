import { test, expect } from '@playwright/test';
import { LoginPage } from '../../pages/LoginPage';
import { TasksPage } from '../../pages/TasksPage';

test.describe('Login (UI)', () => {
  test('valid user sees the welcome message', async ({ page }) => {
    const login = new LoginPage(page);
    await login.goto();
    await login.login('qa_user', 'Passw0rd!');
    await expect(new TasksPage(page).welcome).toHaveText('Welcome, qa_user');
  });

  test('wrong password shows an error and stays on login', async ({ page }) => {
    const login = new LoginPage(page);
    await login.goto();
    await login.login('qa_user', 'wrong');
    await login.expectError('invalid credentials');
    await expect(login.submit).toBeVisible();
  });

  test('logout returns to the login form', async ({ page }) => {
    const login = new LoginPage(page);
    await login.goto();
    await login.login('admin', 'Admin#2026');
    const tasks = new TasksPage(page);
    await tasks.logout.click();
    await expect(login.submit).toBeVisible();
  });
});

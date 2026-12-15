import { test, expect } from '@playwright/test';
import { LoginPage } from '../../pages/LoginPage';
import { TasksPage } from '../../pages/TasksPage';

test.describe('Tasks (UI)', () => {
  let tasks: TasksPage;

  test.beforeEach(async ({ page, request }) => {
    await request.post('/api/reset'); // known clean state
    const login = new LoginPage(page);
    await login.goto();
    await login.login('qa_user', 'Passw0rd!');
    tasks = new TasksPage(page);
    await expect(tasks.welcome).toBeVisible();
  });

  test('add and delete a task', async () => {
    await tasks.addTask('Write test plan');
    await tasks.expectTasks(['Write test plan']);
    await tasks.deleteTask('Write test plan');
    await expect(tasks.items).toHaveCount(0);
  });

  test('empty title is rejected with a message', async () => {
    await tasks.addTask('   ');
    await expect(tasks.error).toHaveText('title is required');
    await expect(tasks.items).toHaveCount(0);
  });

  test('title longer than 80 characters is rejected', async () => {
    await tasks.addTask('x'.repeat(81));
    await expect(tasks.error).toHaveText('title must be 80 characters or fewer');
  });

  for (const title of ['Ünïcödé task', 'مهمة اختبار', '<b>not bold</b>']) {
    test(`handles special characters: ${title}`, async () => {
      await tasks.addTask(title);
      await tasks.expectTasks([title]);
    });
  }
});

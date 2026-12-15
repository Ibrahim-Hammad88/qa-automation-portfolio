import { Page, Locator, expect } from '@playwright/test';

export class TasksPage {
  readonly welcome: Locator;
  readonly input: Locator;
  readonly addButton: Locator;
  readonly items: Locator;
  readonly error: Locator;
  readonly logout: Locator;

  constructor(private page: Page) {
    this.welcome = page.locator('#welcome');
    this.input = page.locator('#task-title');
    this.addButton = page.locator('#add-btn');
    this.items = page.getByTestId('task-item');
    this.error = page.locator('#task-error');
    this.logout = page.locator('#logout-btn');
  }

  async addTask(title: string) {
    await this.input.fill(title);
    await this.addButton.click();
  }

  async deleteTask(title: string) {
    await this.items.filter({ hasText: title }).locator('.delete-btn').click();
  }

  async expectTasks(titles: string[]) {
    await expect(this.items).toHaveCount(titles.length);
    for (const t of titles) await expect(this.items.filter({ hasText: t })).toHaveCount(1);
  }
}

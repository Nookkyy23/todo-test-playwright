import { Page, Locator } from "@playwright/test";
import { selectorsTodo } from "../selectors/selectorsTodo";

export class keywordsTodo {

  constructor(public page: Page) {}

  get list(): Locator {
    return this.page.locator(selectorsTodo.ulTodoList);
  }

  get items(): Locator {
    return this.page.locator(selectorsTodo.listTasks);
  }

  get footer(): Locator {
    return this.page.locator(selectorsTodo.footerItems);
  }

  getItem(text: string): Locator {
    return this.list.getByText(text);
  }

  footerCount(count: number): Locator {
    return this.footer.getByText(new RegExp(`${count} item(s)? left`));
  }

  async openToDoPage() {
    await this.page.goto(selectorsTodo.url);
  }

  async goToAllLink() {
    await this.page.getByRole('link', { name: selectorsTodo.allLink }).click();
  }

  async goToActiveLink() {
    await this.page.getByRole('link', { name: selectorsTodo.activeLink }).click();
  }

  async goToCompletedLink() {
    await this.page.getByRole('link', { name: selectorsTodo.completedLink }).click();
  }

  async fillTodo(task: string) {
    const input = this.page.getByRole('textbox', { name: selectorsTodo.textboxInput });

    await input.fill(task);
    await input.press('Enter');
  }

  async toggleAll() {
    await this.page.getByText(selectorsTodo.toggleAll).click();
  }

  async addTasks(count: number) {
    for (let i = 1; i <= count; i++) {
      await this.fillTodo(`test${i}`);
    }
  }

  async clickCheckboxByText(tasks: string[]) {
    for (const task of tasks) {
      await this.page
        .locator(selectorsTodo.listTasks)
        .filter({ hasText: task })
        .getByRole('checkbox')
        .click();
    }
  }

  async clickDeleteByText(tasks: string[]) {
    for (const task of tasks) {
      const item = this.page
        .locator(selectorsTodo.listTasks)
        .filter({ hasText: task })
        .first();

      const deleteBtn = item.locator('.destroy');

      await item.hover();
      await deleteBtn.click();
    }
  }

  async EditTodoByText(oldText: string, newText: string) {
    const item = this.getItem(oldText);

    await item.dblclick();

    const input = this.page.getByRole('textbox', { name: selectorsTodo.editTasks });

    await input.fill(newText); // 🔥 ไม่ต้อง Ctrl+A
    await input.press('Enter');
  }

  async clearCompleted() {
    await this.page.getByRole('button', { name: selectorsTodo.clearCompleted }).click();
  }
}
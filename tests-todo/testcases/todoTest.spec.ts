import { test, expect } from '@playwright/test';
import { keywordsTodo } from "../keywords/keywordsTodo";
import { selectorsTodo } from "../selectors/selectorsTodo";

test.describe('ToDo App', () => {

  let todo: keywordsTodo;

  test.beforeEach(async ({ page }) => {
    todo = new keywordsTodo(page);
    await todo.openToDoPage();

    page.on('pageerror', (err) => {
      if (err.message.includes('componentHandler')) return;
      console.log(err.message);
    });
  });

  test('TC001-ValidateTodoPage', async ({ page }) => {
    await expect(page.getByText(selectorsTodo.headers)).toBeVisible();
    await expect(page.getByText(selectorsTodo.textLabel)).toBeVisible();
    await expect(page.locator(selectorsTodo.newTodo)).toBeVisible();
    await expect(page.locator(selectorsTodo.newTodo))
      .toHaveAttribute('placeholder', selectorsTodo.textboxInput);
  });

  test('TC002-ValidateLink', async ({ page }) => {
    await expect(page.getByRole('link', { name: selectorsTodo.pathTodo, exact: true })).toBeVisible();
    await expect(page.getByRole('link', { name: selectorsTodo.createdLink, exact: true })).toBeVisible();
  });

  test('TC003-CheckAllTodoList', async () => {
    const nameTask = 4;

    await todo.addTasks(nameTask);

    await expect(todo.items).toHaveCount(nameTask);
    await expect(todo.footerCount(nameTask)).toBeVisible();
  });

  test('TC004-CheckActiveTodoList', async () => {
    const nameTask = 3;
    const tasksList = ['test1'];
    const result = nameTask - tasksList.length;

    await todo.addTasks(nameTask);
    await todo.clickCheckboxByText(tasksList);
    await todo.goToActiveLink();

    for (const task of tasksList) {
      await expect(todo.getItem(task)).toHaveCount(0);
    }

    await expect(todo.footerCount(result)).toBeVisible();
  });

  test('TC005-CheckCompletedTodoList', async ({ }) => {
    const nameTask = 6;
    const tasksList = ['test1', 'test3'];

    await todo.addTasks(nameTask);
    await todo.clickCheckboxByText(tasksList);
    await todo.goToCompletedLink();

    for (const task of tasksList) {
      await expect(todo.getItem(task)).toBeVisible();
    }

    await expect(todo.page.locator(selectorsTodo.completedClass))
      .toHaveCount(tasksList.length);
  });

  test('TC006-CheckDestroyTodoList', async () => {
    const nameTask = 5;
    const tasksList = ['test2', 'test3'];
    const result = nameTask - tasksList.length;

    await todo.addTasks(nameTask);
    await todo.clickDeleteByText(tasksList);

    for (const task of tasksList) {
      await expect(todo.getItem(task)).toHaveCount(0);
    }

    await expect(todo.footerCount(result)).toBeVisible();
  });

  test('TC007-CheckEditTodoList', async () => {
    await todo.addTasks(3);
    await todo.EditTodoByText('test1', 'You');

    await expect(todo.getItem('You')).toBeVisible();
  });

  test('TC008-CheckToggleAllCompleteTodoList', async () => {
    const nameTask = 10;

    await todo.addTasks(nameTask);
    await todo.toggleAll();

    await expect(todo.page.locator(selectorsTodo.completedClass))
      .toHaveCount(nameTask);
  });

  test('TC009-CheckClearCompletedTodoList', async () => {
    const nameTask = 5;

    await todo.addTasks(nameTask);
    await todo.toggleAll();

    await todo.clearCompleted();

    await expect(todo.page.locator(selectorsTodo.completedClass))
      .toHaveCount(0);
  });

  test('TC010-E2EFlow', async () => {
    const nameTask = 10;
    const tasksList = ['test2', 'test3'];

    await todo.addTasks(nameTask);

    await expect(todo.items).toHaveCount(nameTask);
    await expect(todo.footerCount(nameTask)).toBeVisible();

    // Active
    await todo.clickCheckboxByText(tasksList);
    await todo.goToActiveLink();

    for (const task of tasksList) {
      await expect(todo.getItem(task)).toHaveCount(0);
    }

    // Completed
    await todo.goToCompletedLink();

    for (const task of tasksList) {
      await expect(todo.getItem(task)).toBeVisible();
    }

    // Edit
    await todo.goToAllLink();
    await todo.EditTodoByText('test4', 'EditTest');
    await expect(todo.getItem('EditTest')).toBeVisible();

    // Delete
    await todo.clickDeleteByText(tasksList);

    for (const task of tasksList) {
      await expect(todo.getItem(task)).toHaveCount(0);
    }

    // Clear
    await todo.toggleAll();
    await todo.clearCompleted();

    await expect(todo.page.locator(selectorsTodo.completedClass))
      .toHaveCount(0);
  });
});
import { getPrisma } from "../lib/prisma";
import type { CreateExpenseInput } from "../validation/expense";

function createExpenseService(data: CreateExpenseInput) {
  return getPrisma().expense.create({ data });
}

function listExpenses() {}

function getExpenseById(id: number) {}

function updateExpense(id: number): void {}

function deleteExpense(id: number): void {}

export { createExpenseService, listExpenses, getExpenseById, updateExpense, deleteExpense };

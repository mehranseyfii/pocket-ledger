import { getPrisma } from "../lib/prisma";
import type { CreateExpenseInput, UpdateExpenseInput } from "../validation/expense";

function createExpenseService(data: CreateExpenseInput) {
  return getPrisma().expense.create({ data });
}

function listExpensesService() {
  return getPrisma().expense.findMany();
}

function getExpenseByIdService(id: number) {
  return getPrisma().expense.findUniqueOrThrow({ where: { id } });
}

function updateExpenseService(id: number, data: UpdateExpenseInput) {
  return getPrisma().expense.update({ where: { id }, data });
}

function deleteExpenseService(id: number) {
  return getPrisma().expense.delete({ where: { id } });
}

export { createExpenseService, listExpensesService, getExpenseByIdService, updateExpenseService, deleteExpenseService };

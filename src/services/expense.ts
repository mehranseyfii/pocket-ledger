import { getPrisma } from "../lib/prisma";
import type { CreateExpenseInput, ListExpensesQuery, UpdateExpenseInput } from "../validation/expense";

function createExpenseService(data: CreateExpenseInput) {
  return getPrisma().expense.create({ data });
}

function listExpensesService({ category, date, from, to }: ListExpensesQuery = {}) {
  return getPrisma().expense.findMany({
    where: {
      category,
      date: date || from || to ? { equals: date, gte: from, lte: to } : undefined,
    },
    orderBy: { date: "asc" },
  });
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

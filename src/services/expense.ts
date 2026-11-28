import { getPrisma } from "../lib/prisma";
import type {
  CreateExpenseInput,
  ListExpensesQuery,
  UpdateExpenseInput,
} from "../validation/expense";

function createExpenseService(data: CreateExpenseInput, userId: number) {
  return getPrisma().expense.create({ data: { ...data, user: { connect: { id: userId } } } });
}

function listExpensesService(userId: number, { category, date, from, to }: ListExpensesQuery = {}) {
  return getPrisma().expense.findMany({
    where: {
      userId,
      category,
      date: date || from || to ? { equals: date, gte: from, lte: to } : undefined,
    },
    orderBy: { date: "asc" },
  });
}

function getExpenseByIdService(id: number, userId: number) {
  return getPrisma().expense.findUniqueOrThrow({ where: { id, userId } });
}

function updateExpenseService(id: number, data: UpdateExpenseInput, userId: number) {
  return getPrisma().expense.update({ where: { id, userId }, data });
}

function deleteExpenseService(id: number, userId: number) {
  return getPrisma().expense.delete({ where: { id, userId } });
}

export {
  createExpenseService,
  listExpensesService,
  getExpenseByIdService,
  updateExpenseService,
  deleteExpenseService,
};

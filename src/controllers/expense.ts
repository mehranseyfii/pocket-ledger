import type { Request, Response } from "express";
import { AppError } from "../middleware/errorhandler";
import {
  createExpenseService,
  deleteExpenseService,
  getExpenseByIdService,
  listExpensesService,
  updateExpenseService,
} from "../services/expense";
import { listExpensesQuerySchema } from "../validation/expense";

function parseExpenseId(value: unknown): number {
  if (typeof value !== "string" || !/^\d+$/.test(value)) {
    throw new AppError(400, "Invalid expense ID");
  }
  const id = Number(value);
  if (!Number.isInteger(id) || id < 1 || id > 2147483647) {
    throw new AppError(400, "Invalid expense ID");
  }
  return id;
}

const createExpense = async (req: Request, res: Response) => {
  const data = await createExpenseService(req.body, res.locals.userId);
  const statusCode = 201;
  return res.status(statusCode).json({
    data,
    message: "success",
    statusCode,
  });
};

const listExpenses = async (req: Request, res: Response) => {
  const query = listExpensesQuerySchema.safeParse(req.query);
  if (!query.success) {
    const issue = query.error.issues[0];
    throw new AppError(400, `Invalid expense filter (${issue.path.join(".")}): ${issue.message}`);
  }
  const statusCode = 200;
  const data = await listExpensesService(res.locals.userId, query.data);
  return res.json({
    data,
    message: "success",
    statusCode,
  });
};

const getExpenseById = async (req: Request, res: Response) => {
  const data = await getExpenseByIdService(parseExpenseId(req.params.id), res.locals.userId);
  const statusCode = 200;
  return res.json({
    data,
    message: "success",
    statusCode,
  });
};

const updateExpense = async (req: Request, res: Response) => {
  await updateExpenseService(parseExpenseId(req.params.id), req.body, res.locals.userId);
  const statusCode = 200;
  return res.json({
    data: null,
    message: "success",
    statusCode,
  });
};

const deleteExpense = async (req: Request, res: Response) => {
  await deleteExpenseService(parseExpenseId(req.params.id), res.locals.userId);
  const statusCode = 200;
  return res.json({
    data: null,
    message: "success",
    statusCode,
  });
};

export { createExpense, listExpenses, getExpenseById, updateExpense, deleteExpense };

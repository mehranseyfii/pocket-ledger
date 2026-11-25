import type { Request, Response } from "express";
import { createExpenseService } from "../services/expense";

const createExpense = async (req: Request, res: Response) => {
  const data = await createExpenseService(req.body);
  const statusCode = 201;
  return res.status(statusCode).json({
    data,
    message: "success",
    statusCode,
  });
};

const listExpenses = (req: Request, res: Response) => {};

const getExpenseById = (req: Request, res: Response) => {};

const updateExpense = (req: Request, res: Response) => {};

const deleteExpense = (req: Request, res: Response) => {};

export { createExpense, listExpenses, getExpenseById, updateExpense, deleteExpense };

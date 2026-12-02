import { Router } from "express";
import {
  createExpense,
  deleteExpense,
  getExpenseById,
  listExpenses,
  updateExpense,
} from "../controllers/expense";
import { validateBody } from "../middleware/validate-body";
import { createExpenseSchema, updateExpenseSchema } from "../validation/expense";
import { auth } from "../middleware/auth";

// Mounted at /api/expense.

const router = Router();

router.post("/", auth, validateBody(createExpenseSchema), createExpense);
router.get("/", auth, listExpenses);
router.get("/:id", auth, getExpenseById);
router.patch("/:id", auth, validateBody(updateExpenseSchema), updateExpense);
router.delete("/:id", auth, deleteExpense);

export default router;

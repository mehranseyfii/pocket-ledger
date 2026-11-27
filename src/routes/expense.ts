import { Router } from 'express';
import {
  createExpense,
  deleteExpense,
  getExpenseById,
  listExpenses,
  updateExpense,
} from '../controllers/expense';
import { validateBody } from '../middleware/validate-body';
import { createExpenseSchema, updateExpenseSchema } from '../validation/expense';

// path/api/expense/x

const router = Router();

router.post('/', validateBody(createExpenseSchema), createExpense);
router.get('/', listExpenses);
router.get('/:id', getExpenseById);
router.patch('/:id', validateBody(updateExpenseSchema), updateExpense);
router.delete('/:id', deleteExpense);

export default router;

import { Router } from 'express';
import expenseRouter from './expense';

export const mainRouter = Router();

mainRouter.use('/expenses', expenseRouter);

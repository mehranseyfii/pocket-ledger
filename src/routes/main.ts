import { Router } from 'express';
import expenseRouter from './expense';
import userRouter from './user'

export const mainRouter = Router();

mainRouter.use('/expense', expenseRouter);
mainRouter.use('/user',userRouter)

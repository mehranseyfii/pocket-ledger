import { z } from 'zod';
import { ExpenseCategory } from '../generated/prisma/enums';

export const createExpenseSchema = z.strictObject({
  amount: z
    .union([z.number(), z.string().regex(/^\d+$/).transform(Number)])
    .pipe(z.int32().positive()),
  description: z.string().trim().min(5),
  category: z.enum(ExpenseCategory),
  date: z.iso.date().transform((date) => new Date(`${date}T00:00:00.000Z`)),
});

export type CreateExpenseInput = z.output<typeof createExpenseSchema>;

export const updateExpenseSchema = createExpenseSchema.partial().refine(
  (data) => Object.values(data).some((value) => value !== undefined),
  'Provide at least one field to update',
);

export type UpdateExpenseInput = z.output<typeof updateExpenseSchema>;

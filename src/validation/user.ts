import { z } from 'zod';

const username = z.string().trim().min(3).max(10)
  .regex(/^\p{L}/u, 'Username must start with a letter');

const password = z.string().min(8).max(32);
const strongPassword = password
  .regex(/\p{Lu}/u, 'Password must contain an uppercase letter')
  .regex(/\p{Ll}/u, 'Password must contain a lowercase letter')
  .regex(/\p{Nd}/u, 'Password must contain a digit')
  .refine((value) => Buffer.byteLength(value, 'utf8') <= 72, 'Password must be at most 72 UTF-8 bytes');

export const createUserSchema = z.strictObject({
  username,
  password: strongPassword,
});

export const loginUserSchema = z.strictObject({
  username,
  password,
});

export type CreateUserInput = z.output<typeof createUserSchema>;

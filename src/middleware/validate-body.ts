import type { RequestHandler } from 'express';
import type { ZodType } from 'zod';

export function validateBody(schema: ZodType): RequestHandler {
  return (req, res, next) => {
    const result = schema.safeParse(req.body);

    if (!result.success) {
      res.status(400).json({
        message: 'Invalid request body',
        issues: result.error.issues.map(({ path, message }) => ({ path, message })),
      });
      return;
    }

    req.body = result.data;
    next();
  };
}

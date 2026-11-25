import { STATUS_CODES } from 'node:http';
import type { ErrorRequestHandler, RequestHandler } from 'express';
import { ZodError } from 'zod';
import { Prisma } from '../generated/prisma/client';

export class AppError extends Error {
  constructor(public readonly statusCode: number, message: string) {
    super(message);
    this.name = 'AppError';

    if (!Number.isInteger(statusCode) || statusCode < 400 || statusCode > 599) {
      throw new RangeError('AppError requires an HTTP status between 400 and 599');
    }
  }
}

export const notFoundHandler: RequestHandler = (_req, _res, next) => {
  next(new AppError(404, 'Route not found'));
};

const databaseErrors: Partial<Record<string, { status: number; message: string }>> = {
  P2002: { status: 409, message: 'A record with these values already exists' },
  P2003: { status: 409, message: 'The operation conflicts with a related record' },
  P2025: { status: 404, message: 'Record not found' },
};

const databaseUnavailableCodes = new Set(['P1001', 'P1002', 'P1008', 'P1017', 'P2024']);

export const errorHandler: ErrorRequestHandler = (error: unknown, req, res, next) => {
  if (res.headersSent) {
    next(error);
    return;
  }

  if (error instanceof AppError) {
    res.status(error.statusCode).json({ message: error.message });
    return;
  }

  if (error instanceof ZodError) {
    const issues = error.issues.map(({ path, message }) => ({ path, message }));
    res.status(400).json({ message: 'Invalid request body', issues });
    return;
  }

  if (error instanceof Prisma.PrismaClientKnownRequestError
    || error instanceof Prisma.PrismaClientInitializationError) {
    const code = error instanceof Prisma.PrismaClientKnownRequestError ? error.code : error.errorCode;
    if (code && databaseUnavailableCodes.has(code)) {
      res.status(503).json({ message: 'Database temporarily unavailable' });
      return;
    }

    const mapped = code && Object.hasOwn(databaseErrors, code) ? databaseErrors[code] : undefined;
    if (mapped) {
      res.status(mapped.status).json({ message: mapped.message });
      return;
    }
  }

  if (error instanceof Error && 'status' in error && typeof error.status === 'number'
    && error.status >= 400 && error.status < 500 && STATUS_CODES[error.status]) {
    res.status(error.status).json({ message: STATUS_CODES[error.status] });
    return;
  }

  console.error(`[${req.method}] Request failed`, error instanceof Error ? error.name : typeof error);
  res.status(500).json({ message: 'Internal server error' });
};

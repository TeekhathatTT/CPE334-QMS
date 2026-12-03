import { Request, Response, NextFunction } from 'express';
import { AppError } from '../errors/AppError';

/**
 * For POST endpoints that take no request body (F-12, Sprint 3 api-spec §3.2): `{}` or nothing.
 * Any other JSON value, an array included (`[]`), is 400 INVALID_ARGUMENT.
 */
export function requireEmptyBody(req: Request, res: Response, next: NextFunction): void {
  const body = req.body as unknown;
  if (
    body !== undefined &&
    body !== null &&
    (typeof body !== 'object' || Array.isArray(body) || Object.keys(body as object).length > 0)
  ) {
    return next(new AppError(400, 'INVALID_ARGUMENT', 'This request takes no body.'));
  }
  next();
}

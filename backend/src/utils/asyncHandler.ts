import { Request, Response, NextFunction, RequestHandler } from 'express';

/**
 * Wraps async Express route handlers and forwards rejections to the error middleware.
 */
export const asyncHandler =
  (fn: (req: Request, res: Response, next: NextFunction) => Promise<unknown>): RequestHandler =>
  (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };

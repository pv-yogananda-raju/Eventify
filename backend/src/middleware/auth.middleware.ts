import { Request, Response, NextFunction } from 'express';
import { User, UserRole } from '../models/User';
import { AppError } from '../utils/AppError';
import { verifyToken } from '../utils/jwt';

declare global {
  namespace Express {
    interface Request {
      user?: {
        id: string;
        role: UserRole;
        email: string;
        name: string;
      };
    }
  }
}

export async function authenticate(req: Request, _res: Response, next: NextFunction): Promise<void> {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return next(new AppError('Authentication required. Please log in.', 401));
  }

  const token = authHeader.slice(7).trim();
  try {
    const decoded = verifyToken(token);
    const user = await User.findById(decoded.userId).select('name email role status');
    if (!user) {
      return next(new AppError('User account no longer exists.', 401));
    }
    if (user.status === 'suspended') {
      return next(new AppError('Your account has been suspended. Contact administrator.', 403));
    }
    req.user = {
      id: user._id.toString(),
      role: user.role,
      email: user.email,
      name: user.name,
    };
    next();
  } catch {
    next(new AppError('Invalid or expired authentication token.', 401));
  }
}

export async function optionalAuth(req: Request, _res: Response, next: NextFunction): Promise<void> {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return next();
  }
  const token = authHeader.slice(7).trim();
  try {
    const decoded = verifyToken(token);
    const user = await User.findById(decoded.userId).select('name email role status');
    if (user && user.status === 'active') {
      req.user = {
        id: user._id.toString(),
        role: user.role,
        email: user.email,
        name: user.name,
      };
    }
  } catch {
    // Ignore invalid optional token
  }
  next();
}

export function authorize(...roles: UserRole[]) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      return next(new AppError('Authentication required.', 401));
    }
    if (!roles.includes(req.user.role)) {
      return next(new AppError('You do not have permission to perform this action.', 403));
    }
    next();
  };
}

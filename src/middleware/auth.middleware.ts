import { Request, Response, NextFunction } from 'express';

// Extend the Express Request interface to include our user property
declare global {
  namespace Express {
    interface Request {
      user?: {
        userId: string;
        role: string;
        subscription_tier: string;
        email?: string; // ADDED: Include email in user object
      };
    }
  }
}

export const requireUser = (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = req.user;

    if (!user) {
      return res.status(401).json({ message: 'Invalid access token. Please log in again.' });
    }

    // Ensure userId is properly set
    if (!user.userId) {
      return res.status(401).json({ message: 'Invalid user data in token.' });
    }

    next();
  } catch (error) {
    next(error);
  }
};

export const requireRole = (allowedRoles: string[]) => {
  return (req: Request, res: Response, next: NextFunction) => {
    try {
      const user = req.user;

      if (!user) {
        return res.status(401).json({ message: 'Invalid access token.' });
      }

      if (!allowedRoles.includes(user.role)) {
        return res.status(403).json({ message: 'Insufficient permissions.' });
      }

      next();
    } catch (error) {
      next(error);
    }
  };
};


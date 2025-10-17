// backend/src/middleware/deserializeUser.middleware.ts
import { Request, Response, NextFunction } from 'express';
import { JWTService } from '../services/jwt.service';

// Add cookie-parser types to Request
declare global {
  namespace Express {
    interface Request {
      cookies?: {
        accessToken?: string;
      };
    }
  }
}

export const deserializeUser = async (req: Request, res: Response, next: NextFunction) => {
  try {
    // 1. Get the access token from the cookie
    const accessToken = req.cookies?.accessToken;

    if (!accessToken) {
      return next(); // No token, just move on. Auth middleware will block if needed.
    }

    // 2. Verify the token
    const decoded = JWTService.verifyToken(accessToken);

    // 3. Attach the user payload to the request object
    //@ts-ignore - We are adding 'user' to the Request object
    req.user = decoded;

    next();
  } catch (error: any) {
    // If token is invalid or expired, just clear the cookie and move on.
    res.clearCookie('accessToken');
    next();
  }
};

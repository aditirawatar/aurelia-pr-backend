// backend/src/middleware/audit.middleware.ts
import { Request, Response, NextFunction } from 'express';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

type AuditAction =
  | 'USER_REGISTER'
  | 'USER_LOGIN'
  | 'USER_LOGOUT'
  | 'USER_REFRESH'
  | 'MFA_SETUP'
  | 'MFA_VERIFY'
  | 'OAUTH_LOGIN'
  | 'PAYMENT_CREATE' 
  | 'PAYMENT_VERIFY';

export const auditLog = (action: AuditAction, options?: { userId?: string; entityId?: number; description?: string }) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    const originalSend = res.send;

    // @ts-ignore override Express send
    res.send = function (body?: any): Response {
      const userId = options?.userId || (req.user ? req.user.userId : null);
      const userIdNumber = userId ? parseInt(userId) : null;

      // Use provided entityId, fallback to userId, fallback to 0
      const entityId = options?.entityId || (userIdNumber ?? 0);

      prisma.auditLog
        .create({
          data: {
            action,
            entityId,
            entityType: 'Auth',
            userId: userIdNumber,
            details: {
              description: options?.description || `${action} attempt`,
              ipAddress: req.ip || req.socket.remoteAddress || 'unknown',
              userAgent: req.get('User-Agent') || 'unknown',
              statusCode: res.statusCode,
            },
          },
        })
        .catch((error: Error) => {
          console.error('Failed to write audit log:', error);
        });

      return originalSend.call(this, body);
    };

    next();
  };
};

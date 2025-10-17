// backend/src/routes/auth.routes.ts
import express from 'express';
import { PrismaClient } from '@prisma/client';
import { AuthService } from '../services/auth.service';
import { auditLog } from '../middleware/audit.middleware';
import { requireUser } from '../middleware/auth.middleware';
import { authRateLimiter } from '../middleware/rateLimit.middleware';

const router = express.Router();
const prisma = new PrismaClient();

// Apply rate limiting to ALL routes in this router
router.use(authRateLimiter);

// Helper function to set tokens as HTTP-only cookies
const setTokenCookies = (res: any, accessToken: string, refreshToken: string) => {
  const isProduction = process.env.NODE_ENV === 'production';

  res.cookie('accessToken', accessToken, {
    httpOnly: true,
    secure: isProduction,
    sameSite: isProduction ? 'strict' : 'lax',
    maxAge: 15 * 60 * 1000, // 15 minutes
  });

  res.cookie('refreshToken', refreshToken, {
    httpOnly: true,
    secure: isProduction,
    sameSite: isProduction ? 'strict' : 'lax',
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
  });
};

// REGISTER ROUTE 
router.post('/register', auditLog('USER_REGISTER'), async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required.' });
    }

    const user = await AuthService.register(email, password);

    // After registration, automatically log the user in
    const { accessToken, refreshToken } = await AuthService.login(email, password);

    setTokenCookies(res, accessToken, refreshToken);

    res.status(201).json({
      message: 'User registered successfully',
      user,
    });
  } catch (error: any) {
    next(error);
  }
});

// LOGIN ROUTE 
router.post('/login', auditLog('USER_LOGIN'), async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required.' });
    }

    const { user, accessToken, refreshToken } = await AuthService.login(email, password);

    setTokenCookies(res, accessToken, refreshToken);

    res.json({
      message: 'Login successful',
      user,
    });
  } catch (error: any) {
    if (error.message === 'Invalid login credentials') {
      return res.status(401).json({ message: 'Invalid email or password' });
    }
    next(error);
  }
});

// ME ROUTE - Get current user data from JWT cookie
router.get('/me', requireUser, async (req, res) => {
  try {
    // req.user is set by the requireUser middleware (contains userId, role, subscription_tier)
    const user = await prisma.user.findUnique({
      where: { id: parseInt(req.user!.userId) }, // Convert string to number
      select: {
        id: true,
        email: true,
        role: true,
        subscription_tier: true,
        created_at: true,
        // Note: Your schema doesn't have 'name' field, so removed it
      },
    });

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json(user);
  } catch (error) {
    console.error('Error in /me endpoint:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// LOGOUT ROUTE 
router.post('/logout', requireUser, auditLog('USER_LOGOUT', { description: 'User logged out' }), async (req, res, next) => {
  try {
    const refreshToken = req.cookies?.refreshToken;

    if (refreshToken) {
      await AuthService.logout(refreshToken);
    }

    res.clearCookie('accessToken');
    res.clearCookie('refreshToken');

    res.json({ message: 'Logout successful' });
  } catch (error) {
    next(error);
  }
});

// REFRESH TOKEN ROUTE
router.post('/refresh', auditLog('USER_REFRESH'), async (req, res, next) => {
  try {
    const oldRefreshToken = req.cookies?.refreshToken;

    if (!oldRefreshToken) {
      return res.status(401).json({ message: 'Refresh token required.' });
    }

    const { accessToken, refreshToken } = await AuthService.refreshTokens(oldRefreshToken);

    setTokenCookies(res, accessToken, refreshToken);

    res.json({ message: 'Token refresh successful' });
  } catch (error: any) {
    res.clearCookie('accessToken');
    res.clearCookie('refreshToken');

    if (error.message === 'Invalid or expired refresh token') {
      return res.status(401).json({ message: 'Invalid or expired session. Please log in again.' });
    }
    next(error);
  }
});

// Placeholder routes
router.post('/oauth/:provider', (req, res) => {
  res.status(501).json({ message: 'OAuth endpoint not yet implemented.' });
});

router.post('/otp/setup', requireUser, (req, res) => {
  res.status(501).json({ message: 'OTP setup not yet implemented.' });
});

router.post('/otp/verify', (req, res) => {
  res.status(501).json({ message: 'OTP verification not yet implemented.' });
});

export default router;
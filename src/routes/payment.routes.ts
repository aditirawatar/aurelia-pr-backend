// backend/src/routes/payment.routes.ts
import express from 'express';
import { PaymentService } from '../services/payment.service';
import { requireUser } from '../middleware/auth.middleware';
import { auditLog } from '../middleware/audit.middleware';
import { authRateLimiter } from '../middleware/rateLimit.middleware';

const router = express.Router();

// Apply rate limiting to payment routes
router.use(authRateLimiter);

// Create payment and generate QR code
router.post('/create', requireUser, auditLog('PAYMENT_CREATE'), async (req, res, next) => {
  try {
    const { plan, amount } = req.body;
    
    if (!plan || !amount) {
      return res.status(400).json({ 
        message: 'Plan and amount are required' 
      });
    }

    if (!['starter', 'pro', 'elite'].includes(plan)) {
      return res.status(400).json({ 
        message: 'Invalid plan selected' 
      });
    }

    const paymentData = {
      userId: parseInt(req.user!.userId),
      plan: plan as 'starter' | 'pro' | 'elite',
      amount: parseInt(amount),
    };

    const payment = await PaymentService.createPayment(paymentData);

    res.status(201).json({
      message: 'Payment created successfully',
      payment,
    });
  } catch (error: any) {
    if (error.message.includes('Invalid plan') || error.message.includes('Amount does not match')) {
      return res.status(400).json({ message: error.message });
    }
    next(error);
  }
});

// Get payment status
router.get('/status/:referenceId', requireUser, async (req, res, next) => {
  try {
    const { referenceId } = req.params;
    
    if (!referenceId) {
      return res.status(400).json({ 
        message: 'Reference ID is required' 
      });
    }

    const paymentStatus = await PaymentService.getPaymentStatus(referenceId);

    if (!paymentStatus) {
      return res.status(404).json({ 
        message: 'Payment not found' 
      });
    }

    // Ensure user can only access their own payments
    if (paymentStatus.user?.email !== req.user!.email) {
      return res.status(403).json({ 
        message: 'Access denied' 
      });
    }

    res.json({
      message: 'Payment status retrieved',
      payment: paymentStatus,
    });
  } catch (error) {
    next(error);
  }
});

// Get user's payment history
router.get('/history', requireUser, async (req, res, next) => {
  try {
    const payments = await PaymentService.getUserPayments(parseInt(req.user!.userId));

    res.json({
      message: 'Payment history retrieved',
      payments,
    });
  } catch (error) {
    next(error);
  }
});

// Verify payment (Admin/Manual verification)
router.post('/verify', requireUser, auditLog('PAYMENT_VERIFY'), async (req, res, next) => {
  try {
    const { referenceId, upiTransactionId } = req.body;
    
    // Check if user is admin
    if (req.user!.role !== 'admin') {
      return res.status(403).json({ 
        message: 'Admin access required' 
      });
    }

    if (!referenceId || !upiTransactionId) {
      return res.status(400).json({ 
        message: 'Reference ID and UPI transaction ID are required' 
      });
    }

    const isVerified = await PaymentService.verifyPayment(referenceId, upiTransactionId);

    if (isVerified) {
      res.json({ 
        message: 'Payment verified successfully' 
      });
    } else {
      res.status(400).json({ 
        message: 'Payment verification failed' 
      });
    }
  } catch (error: any) {
    if (error.message.includes('not found') || error.message.includes('expired')) {
      return res.status(400).json({ message: error.message });
    }
    next(error);
  }
});

// Get pending payments (Admin only)
router.get('/pending', requireUser, async (req, res, next) => {
  try {
    // Check if user is admin
    if (req.user!.role !== 'admin') {
      return res.status(403).json({ 
        message: 'Admin access required' 
      });
    }

    const pendingPayments = await PaymentService.getPendingPayments();

    res.json({
      message: 'Pending payments retrieved',
      payments: pendingPayments,
    });
  } catch (error) {
    next(error);
  }
});

export default router;
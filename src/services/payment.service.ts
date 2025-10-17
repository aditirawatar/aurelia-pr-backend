// backend/src/services/payment.service.ts
import { PrismaClient } from '@prisma/client';
import { v4 as uuidv4 } from 'uuid';

const prisma = new PrismaClient();

export interface CreatePaymentData {
  userId: number;
  plan: 'starter' | 'pro' | 'elite';
  amount: number;
}

export interface PaymentResponse {
  id: number;
  referenceId: string;
  qrData: string;
  amount: number;
  plan: string;
  expiresAt: Date;
}

export class PaymentService {
  private static planAmounts = {
    starter: 2499,
    pro: 7999,
    elite: 24999
  };

  static async createPayment(data: CreatePaymentData): Promise<PaymentResponse> {
    // Validate plan
    if (!this.planAmounts[data.plan]) {
      throw new Error('Invalid plan selected');
    }

    // Verify amount matches plan
    if (data.amount !== this.planAmounts[data.plan]) {
      throw new Error('Amount does not match selected plan');
    }

    // Generate unique reference ID
    const referenceId = `AURELIA-${uuidv4().substring(0, 8).toUpperCase()}`;
    
    // Calculate expiry (24 hours from now)
    const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000);

    // Generate UPI QR code data
    const upiId = process.env.UPI_ID || 'your-upi-id@oksbi'; // You'll set this in .env
    const qrData = this.generateUPIQrCode(upiId, data.amount, referenceId);

    // Create payment record
    const payment = await prisma.payment.create({
      data: {
        user_id: data.userId,
        plan: data.plan,
        amount: data.amount,
        reference_id: referenceId,
        qr_data: qrData,
        expires_at: expiresAt,
      },
    });

    return {
      id: payment.id,
      referenceId: payment.reference_id!,
      qrData: payment.qr_data!,
      amount: payment.amount,
      plan: payment.plan,
      expiresAt: payment.expires_at!,
    };
  }

  private static generateUPIQrCode(upiId: string, amount: number, referenceId: string): string {
    // UPI QR code format
    const upiUrl = `upi://pay?pa=${upiId}&pn=Aurelia%20PR&am=${amount}&tn=Subscription%20Payment%20${referenceId}&cu=INR`;
    return upiUrl;
  }

  static async verifyPayment(referenceId: string, upiTransactionId: string): Promise<boolean> {
    try {
      const payment = await prisma.payment.findFirst({
        where: {
          reference_id: referenceId,
          status: 'pending',
          expires_at: {
            gt: new Date(), // Not expired
          },
        },
      });

      if (!payment) {
        throw new Error('Payment not found or expired');
      }

      // Update payment status
      await prisma.payment.update({
        where: { id: payment.id },
        data: {
          status: 'verified',
          upi_id: upiTransactionId,
          verified_at: new Date(),
        },
      });

      // Update user's subscription tier
      await prisma.user.update({
        where: { id: payment.user_id },
        data: {
          subscription_tier: payment.plan,
          subscription_start: new Date(),
          subscription_end: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days
        },
      });

      return true;
    } catch (error) {
      console.error('Payment verification failed:', error);
      return false;
    }
  }

  static async getPaymentStatus(referenceId: string) {
    const payment = await prisma.payment.findFirst({
      where: { reference_id: referenceId },
      select: {
        id: true,
        user_id: true,
        plan: true,
        amount: true,
        status: true,
        created_at: true,
        verified_at: true,
        expires_at: true,
        user: {
          select: {
            email: true,
            subscription_tier: true,
          },
        },
      },
    });

    return payment;
  }

  static async getUserPayments(userId: number) {
    const payments = await prisma.payment.findMany({
      where: { user_id: userId },
      orderBy: { created_at: 'desc' },
      select: {
        id: true,
        plan: true,
        amount: true,
        status: true,
        created_at: true,
        verified_at: true,
        reference_id: true,
      },
    });

    return payments;
  }

  static async getPendingPayments() {
    const payments = await prisma.payment.findMany({
      where: { status: 'pending' },
      include: {
        user: {
          select: {
            email: true,
            id: true,
          },
        },
      },
      orderBy: { created_at: 'desc' },
    });

    return payments;
  }
}
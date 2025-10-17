// backend/src/services/otp.service.ts
import { authenticator } from 'otplib';
import * as QRCode from 'qrcode';
import { Argon2Util } from '../utils/argon2';

// Set TOTP options (30s expiry, 6 digits)
authenticator.options = { step: 30, window: 1 };

export class OTPService {
  static generateSecret(): string {
    return authenticator.generateSecret();
  }

  static generateOTPAuthUrl(email: string, secret: string, issuer: string = 'Aurelia'): string {
    return authenticator.keyuri(email, issuer, secret);
  }

  static async generateQRCode(otpauthUrl: string): Promise<string> {
    return await QRCode.toDataURL(otpauthUrl);
  }

  static verifyToken(secret: string, token: string): boolean {
    return authenticator.verify({ token, secret });
  }

  static generateRecoveryCodes(): string[] {
    const codes: string[] = [];
    for (let i = 0; i < 10; i++) {
      // Generate 10 recovery codes
      codes.push(Math.random().toString(36).substring(2, 10).toUpperCase()); // 8-character alphanumeric code
    }
    return codes;
  }

  static async hashRecoveryCodes(codes: string[]): Promise<string[]> {
    return await Promise.all(codes.map((code) => Argon2Util.hashPassword(code)));
  }
}
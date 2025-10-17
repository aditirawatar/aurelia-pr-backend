// backend/src/services/jwt.service.ts
import { v4 as uuidv4 } from 'uuid';
import jwt, { SignOptions } from "jsonwebtoken";

export interface JWTPayload {
  userId: string;
  role: string;
  subscription_tier: string;
}

export class JWTService {
  private static readonly secret = process.env.JWT_SECRET!;
  private static readonly accessTokenExpiry: SignOptions["expiresIn"] = "15m";  // ✅ typed correctly
  private static readonly refreshTokenExpiry: SignOptions["expiresIn"] = "7d";  // ✅ typed correctly

  static signToken(
    payload: JWTPayload,
    expiresIn: SignOptions["expiresIn"] = this.accessTokenExpiry // ✅ default + correct typing
  ): string {
    const options: SignOptions = { expiresIn };
    return jwt.sign(payload, this.secret, options);
  }

  static verifyToken(token: string): JWTPayload {
    return jwt.verify(token, this.secret) as JWTPayload;
  }

  // Utility to generate a random string for the refresh token itself
  static generateRefreshToken(): string {
    return uuidv4();
  }
}


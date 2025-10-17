// backend/src/services/auth.service.ts
import { PrismaClient } from '@prisma/client';
import { Argon2Util } from '../utils/argon2';
import { JWTService, type JWTPayload } from './jwt.service';
import { RedisUtil } from '../utils/redis';
import { v4 as uuidv4 } from 'uuid';

const prisma = new PrismaClient();

export class AuthService {
  static async register(email: string, password: string) { // Removed name parameter
    // 1. Hash the password
    const hashedPassword = await Argon2Util.hashPassword(password);

    // 2. Create the user in PostgreSQL - only include fields that exist in your schema
    const user = await prisma.user.create({
      data: {
        email,
        password_hash: hashedPassword,
        // name field removed since it doesn't exist in your schema
      },
    });

    // 3. Return the user (excluding password_hash)
    const { password_hash: _, ...userWithoutPassword } = user;
    return userWithoutPassword;
  }

  static async login(email: string, password: string) {
    // 1. Find the user by email
    const user = await prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      throw new Error('Invalid login credentials');
    }

    // 2. Verify the password
    const isPasswordValid = await Argon2Util.verifyPassword(user.password_hash, password);

    if (!isPasswordValid) {
      throw new Error('Invalid login credentials');
    }

    // 3. Generate JWT Payload
    const jwtPayload: JWTPayload = {
      userId: user.id.toString(),
      role: user.role,
      subscription_tier: user.subscription_tier || 'starter',
    };

    // 4. Generate Tokens
    const accessToken = JWTService.signToken(jwtPayload);
    const refreshToken = JWTService.generateRefreshToken();

    // 5. Store the refresh token in Redis
    const refreshTokenExpiry = 7 * 24 * 60 * 60;
    await RedisUtil.setKey(`refresh_token:${refreshToken}`, user.id.toString(), refreshTokenExpiry);

    // 6. Return the user info and tokens
    const { password_hash: _, ...userWithoutPassword } = user;
    return {
      user: userWithoutPassword,
      accessToken,
      refreshToken,
    };
  }

  static async logout(refreshToken: string) {
    await RedisUtil.delKey(`refresh_token:${refreshToken}`);
  }

  static async refreshTokens(oldRefreshToken: string) {
    // 1. Check if the old refresh token exists
    const userId = await RedisUtil.getKey(`refresh_token:${oldRefreshToken}`);

    if (!userId) {
      throw new Error('Invalid or expired refresh token');
    }

    // 2. Delete the old refresh token
    await RedisUtil.delKey(`refresh_token:${oldRefreshToken}`);

    // 3. Get the user from the database
    const user = await prisma.user.findUnique({
      where: { id: parseInt(userId) },
    });

    if (!user) {
      throw new Error('User not found');
    }

    // 4. Generate a new JWT payload
    const jwtPayload: JWTPayload = {
      userId: user.id.toString(),
      role: user.role,
      subscription_tier: user.subscription_tier || 'starter',
    };

    // 5. Generate new tokens
    const newAccessToken = JWTService.signToken(jwtPayload);
    const newRefreshToken = JWTService.generateRefreshToken();

    // 6. Store the new refresh token in Redis
    const refreshTokenExpiry = 7 * 24 * 60 * 60;
    await RedisUtil.setKey(`refresh_token:${newRefreshToken}`, user.id.toString(), refreshTokenExpiry);

    // 7. Return the new tokens
    return {
      accessToken: newAccessToken,
      refreshToken: newRefreshToken,
    };
  }
}
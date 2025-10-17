// backend/src/middleware/rateLimit.middleware.ts
import rateLimit, { type Store } from 'express-rate-limit';
import { RedisUtil } from '../utils/redis';

// Custom store using Redis
const redisStore: Store = {
  async increment(key: string) {
    await RedisUtil.ensureConnection();
    const client = RedisUtil.getClient();
    const totalHits = await client.incr(key);

    if (totalHits === 1) {
      await client.expire(key, 60); // Expire after 60 seconds
    }

    return {
      totalHits,
      resetTime: new Date(Date.now() + 60000),
    };
  },

  async decrement(key: string) {
    await RedisUtil.ensureConnection();
    const client = RedisUtil.getClient();
    await client.decr(key);
  },

  async resetKey(key: string) {
    await RedisUtil.ensureConnection();
    const client = RedisUtil.getClient();
    await client.del(key);
  },

  async resetAll(): Promise<void> {
    // Not implemented for Redis
  }
};

// Strict limiter for auth routes
export const authRateLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 5, // Max 5 requests per IP per minute
  message: { message: 'Too many authentication attempts, please try again later.' },
  standardHeaders: true,
  legacyHeaders: false,
  store: redisStore,
});

// backend/src/utils/redis.ts
import { createClient, RedisClientType } from 'redis';

export class RedisUtil {
  private static client: RedisClientType;
  private static isConnected: boolean = false;
  private static connectionPromise: Promise<void> | null = null;

  static getClient(): RedisClientType {
    if (!this.client) {
      // Build connection options dynamically
      const options: any = {
        socket: {
          host: 'localhost',
          port: 6379,
        },
      };

      // Only add password if it's defined in .env
      if (process.env.REDIS_PASSWORD && process.env.REDIS_PASSWORD.trim() !== '') {
        options.password = process.env.REDIS_PASSWORD;
      }

      this.client = createClient(options);

      this.client.on('error', (err) => console.error('Redis Client Error:', err));
      this.client.on('connect', () => {
        console.log('Redis Client Connected');
        this.isConnected = true;
      });
      this.client.on('end', () => {
        console.log('Redis Client Disconnected');
        this.isConnected = false;
      });
    }
    return this.client;
  }

  static async connect(): Promise<void> {
    if (this.isConnected) return;

    if (!this.connectionPromise) {
      this.connectionPromise = (async () => {
        try {
          await this.getClient().connect();
          this.isConnected = true;
          console.log('✅ Redis connected successfully');
        } catch (error) {
          console.error('❌ Redis connection failed:', error);
          this.connectionPromise = null;
          throw error;
        }
      })();
    }

    await this.connectionPromise;
  }

  static async ensureConnection(): Promise<void> {
    if (!this.isConnected) {
      await this.connect();
    }
  }

  static async disconnect(): Promise<void> {
    if (this.isConnected && this.client) {
      await this.client.disconnect();
      this.isConnected = false;
      this.connectionPromise = null;
    }
  }

  static async setKey(key: string, value: string, expireInSeconds?: number): Promise<void> {
    await this.ensureConnection();
    const client = this.getClient();
    if (expireInSeconds) {
      await client.setEx(key, expireInSeconds, value);
    } else {
      await client.set(key, value);
    }
  }

  static async getKey(key: string): Promise<string | null> {
    await this.ensureConnection();
    const client = this.getClient();
    return await client.get(key);
  }

  static async delKey(key: string): Promise<void> {
    await this.ensureConnection();
    const client = this.getClient();
    await client.del(key);
  }
}

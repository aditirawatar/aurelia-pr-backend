// backend/src/utils/argon2.ts
import * as argon2 from 'argon2';

export class Argon2Util {
  private static readonly options: argon2.Options & { raw?: false } = {
    type: argon2.argon2id,
    timeCost: 4,
    memoryCost: 4096,
    parallelism: 1,
  };

  static async hashPassword(password: string): Promise<string> {
    return await argon2.hash(password, this.options);
  }

  static async verifyPassword(hash: string, password: string): Promise<boolean> {
    return await argon2.verify(hash, password);
  }
}

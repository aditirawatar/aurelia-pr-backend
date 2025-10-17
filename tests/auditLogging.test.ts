// tests/auditLogging.test.ts
import { PrismaClient } from '@prisma/client';
import { updateUserProfile } from '../src/services/userService'; 

const prisma = new PrismaClient();

describe('Audit Logging', () => {
  it('creates a log when user updates profile', async () => {
    const user = await prisma.user.create({
      data: { email: 'test@example.com', password_hash: 'hashedpass' },
    });

    await updateUserProfile(user.id, { email: 'new@example.com' });

    const logs = await prisma.auditLog.findMany({
      where: { entityId: user.id, entityType: 'User' },
    });

    expect(logs[0].action).toBe('UPDATE_USER');
  });
});

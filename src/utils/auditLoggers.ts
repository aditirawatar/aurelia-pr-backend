// src/services/auditLoggers.ts
import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

export async function logAction(
  action: string,
  entityType: string,
  entityId: number,
  userId?: number,
  details?: object
) {
  return prisma.auditLog.create({
    data: { action, entityType, entityId, userId, details }
  });
}

// Example usage for dev/test:
async function example() {
  // Dummy values
  const updatedUser = { id: 1, email: 'new@example.com' };
  const oldUser = { email: 'old@example.com' };
  const adminUserId = 99;

  await logAction(
    "UPDATE_USER",
    "User",
    updatedUser.id,
    adminUserId,
    { oldEmail: oldUser.email, newEmail: updatedUser.email }
  );
}

// Uncomment for testing
example();


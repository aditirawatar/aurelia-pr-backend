// src/services/userService.ts
import { PrismaClient } from '@prisma/client';
import { logAction } from '../utils/auditLoggers';

const prisma = new PrismaClient();

export async function updateUserProfile(userId: number, data: { email?: string }) {
  const oldUser = await prisma.user.findUnique({ where: { id: userId } });
  if (!oldUser) throw new Error('User not found');

  const updatedUser = await prisma.user.update({
    where: { id: userId },
    data,
  });

  await logAction(
    'UPDATE_USER',
    'User',
    updatedUser.id,
    userId, // acting as the user making the change here
    { oldEmail: oldUser.email, newEmail: updatedUser.email }
  );

  return updatedUser;
}


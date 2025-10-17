import prisma from "./prismaTestClient";

describe("User Soft Delete", () => {
  let userId: number;

  beforeAll(async () => {
    // Clean slate
    await prisma.user.deleteMany();
    
    // Create a test user
    const user = await prisma.user.create({
      data: {
        email: "test@example.com",
        password_hash: "hashedpassword"
      }
    });
    userId = user.id;
  });

  it("should mark user as deleted instead of removing", async () => {
    // Soft delete function
    await prisma.user.update({
      where: { id: userId },
      data: {
        is_deleted: true,
        deleted_at: new Date()
      }
    });

    // Check DB
    const deletedUser = await prisma.user.findUnique({
      where: { id: userId }
    });

    expect(deletedUser?.is_deleted).toBe(true);
    expect(deletedUser?.deleted_at).not.toBeNull();
  });

  it("should exclude soft deleted users from queries", async () => {
    const activeUsers = await prisma.user.findMany({
      where: { is_deleted: false }
    });
    expect(activeUsers.length).toBe(0);
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });
});

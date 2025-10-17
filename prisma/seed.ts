import { PrismaClient } from '../src/generated/prisma';


const prisma = new PrismaClient();

async function main() {
  await prisma.subscriptionFeature.createMany({
    data: [
      {
        tier: 'starter',
        featureName: 'AI Press Agent (Lite)',
        description: '3 press releases/month, 10 journalists',
        limits: { pressReleases: 3, journalists: 10 }
      },
      {
        tier: 'pro',
        featureName: 'AI Press Agent (Full)',
        description: 'Unlimited releases + journalists',
        limits: { pressReleases: -1 }
      }
    ],
    skipDuplicates: true
  });
  console.log('Seeding completed!');
}

main()
  .catch(e => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
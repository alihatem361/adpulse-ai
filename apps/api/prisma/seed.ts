import 'dotenv/config';
import { prisma } from '../src/config/db.js';
import { provisionDemoWorkspace } from '../src/modules/auth/demoWorkspace.service.js';

async function main(): Promise<void> {
  const ownerId = process.env.SUPABASE_DEMO_USER_ID;
  if (!ownerId) {
    throw new Error('Set SUPABASE_DEMO_USER_ID to the ID of the Supabase demo user before seeding.');
  }

  const workspace = await provisionDemoWorkspace(ownerId);
  console.info(`Seeded workspace "${workspace.name}" with demo campaigns.`);
}

main()
  .catch((error: unknown) => {
    console.error('Database seed failed:', error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

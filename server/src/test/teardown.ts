import { testPrisma } from './setup.js';

export async function teardown() {
  await testPrisma.$disconnect();
}

import { PrismaClient } from '@prisma/client';
import { faker } from '@faker-js/faker';

const prisma = new PrismaClient();

const SEVERITIES = ['minor', 'major', 'critical'] as const;
const STATUSES = ['open', 'in_progress', 'resolved'] as const;
const SITES = ['Site-101', 'Site-202', 'Site-303', 'Site-404'];

async function seed() {
  console.log('Seeding 25 issues...');

  await prisma.issue.createMany({
    data: Array.from({ length: 25 }, (_, i) => ({
      title: faker.lorem.sentence({ min: 3, max: 8 }).slice(0, 200),
      description: faker.lorem.paragraph(),
      site: faker.helpers.arrayElement([...SITES, undefined]) ?? undefined,
      severity: faker.helpers.arrayElement([...SEVERITIES]),
      status: faker.helpers.arrayElement([...STATUSES]),
    })),
  });

  console.log('Seed complete.');
}

seed()
  .catch(console.error)
  .finally(() => prisma.$disconnect());

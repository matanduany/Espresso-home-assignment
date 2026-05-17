import { faker } from '@faker-js/faker';
import { SEVERITY, STATUS, CreateIssue } from '@espresso/schemas';

faker.seed(42);

export function makeIssue(overrides: Partial<CreateIssue> = {}): CreateIssue {
  const site = faker.helpers.arrayElement(['Site-101', 'Site-202', 'Site-303', undefined]);
  return {
    title: faker.lorem.sentence({ min: 3, max: 8 }).slice(0, 200),
    description: faker.lorem.paragraph(),
    ...(site !== undefined ? { site } : {}),
    severity: faker.helpers.arrayElement([...SEVERITY]),
    status: faker.helpers.arrayElement([...STATUS]),
    ...overrides,
  };
}

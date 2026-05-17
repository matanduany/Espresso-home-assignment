import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'node',
    include: ['src/**/__tests__/integration/**/*.test.ts'],
    testTimeout: 30000,
    hookTimeout: 30000,
    setupFiles: ['src/test/setup.ts'],
    teardownFiles: ['src/test/teardown.ts'],
    pool: 'forks',
    poolOptions: {
      forks: { singleFork: true }, // run integration tests serially to avoid DB contention
    },
  },
});

import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'node',
    include: ['src/**/*.test.ts', '!src/**/__tests__/integration/**'],
    coverage: {
      provider: 'v8',
      thresholds: {
        lines: 90,
        branches: 85,
        functions: 90,
      },
      exclude: ['src/test/**', '**/*.d.ts', 'src/index.ts', 'dist/**'],
    },
  },
});

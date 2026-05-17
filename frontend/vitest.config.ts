import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    setupFiles: ['src/test/setup.ts'],
    globals: true,
    coverage: {
      provider: 'v8',
      thresholds: { lines: 75, branches: 75, functions: 75 },
      exclude: ['src/test/**', '**/*.d.ts', 'src/main.tsx'],
    },
  },
});

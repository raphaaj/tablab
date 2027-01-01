import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    globals: true,
    include: ['tests/**/*.test.ts'],
    coverage: {
      include: ['src/**/*.ts'],
      // CI uploads the lcov report to Coveralls.
      reporter: ['text', 'lcov'],
    },
  },
});

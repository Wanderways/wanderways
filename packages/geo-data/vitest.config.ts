import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    coverage: {
      include: ['src/**/*.ts'],
      exclude: ['src/**/*.test.ts'],
      // Paths start from the root of the repository, where the code is analysed.
      reporter: ['text-summary', ['lcovonly', { projectRoot: '../..' }]],
    },
  },
});

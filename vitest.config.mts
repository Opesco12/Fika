import { resolve } from 'node:path';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  resolve: {
    alias: {
      '@': resolve(process.cwd(), 'src'),
      'react-native': resolve(process.cwd(), 'src/test/reactNativeMock.ts'),
    },
  },
  test: {
    passWithNoTests: true,
  },
});

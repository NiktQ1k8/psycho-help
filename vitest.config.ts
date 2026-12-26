import { defineConfig } from 'vitest/config';

import { viteBaseConfig } from './vite.config.ts';

export default defineConfig({
  ...viteBaseConfig,
  test: {
    dir: 'src',
    css: true,
    setupFiles: './src/tests/setup-dom.ts',
  },
});

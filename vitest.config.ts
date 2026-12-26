import { defineConfig } from 'vitest/config';

import { viteBaseConfig } from './vite.config.ts';

// oxlint-disable-next-line import/no-default-export -- Vitest loads the default export
export default defineConfig({
  ...viteBaseConfig,
  test: {
    dir: 'src',
    css: true,
    setupFiles: './src/tests/setup-dom.ts',
  },
});

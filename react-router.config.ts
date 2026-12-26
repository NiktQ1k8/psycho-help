/* oxlint-disable import/no-nodejs-modules -- Конфиг выполняется в Node.js при сборке */
import { writeFile } from 'node:fs/promises';
import path from 'node:path';
import process from 'node:process';

import type { Config } from '@react-router/dev/config';
import { loadEnv } from 'vite';

import { SLUG } from './src/shared/config/slug';

const renderNginxRoutes = (paths: string[]) => {
  const patterns = paths.map((routePath) => {
    const pattern = routePath
      .split('/')
      .slice(1)
      .map((segment) => {
        if (!segment.startsWith(':')) {
          return `/${segment.replaceAll(/[.*+?^${}()|[\]\\]/gu, String.raw`\$&`)}`;
        }
        return segment.endsWith('?') ? '(?:/[^/]+)?' : '/[^/]+';
      })
      .join('');
    return `    ~*^${pattern}/*$ 1;`;
  });
  return ['map $uri $spa_route {', '    default 0;', ...patterns, '}\n'].join(
    '\n',
  );
};

const { VITE_REACT_APP_PUBLIC_URL: basename = '/' } = loadEnv(
  process.env['NODE_ENV'] ?? 'development',
  process.cwd(),
  'VITE_REACT_APP_PUBLIC_URL',
);

export default {
  appDirectory: 'src',
  basename,
  ssr: false,
  prerender: [SLUG.MAIN, SLUG.FAQ, '/404'],
  async buildEnd({ reactRouterConfig: { buildDirectory, routes } }) {
    // Маршруты с путями объявлены абсолютными, включая вложенные в layout без пути.
    const paths = Object.values(routes)
      .map((route) => route.path)
      .filter(
        (routePath): routePath is string => routePath?.startsWith('/') === true,
      );
    await writeFile(
      path.join(buildDirectory, 'routes.conf'),
      renderNginxRoutes(paths),
    );
  },
} satisfies Config;

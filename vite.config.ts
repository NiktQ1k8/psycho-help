import react from '@vitejs/plugin-react';
import { defineConfig, loadEnv } from 'vite';
import type { ProxyOptions } from 'vite';
import svgr from 'vite-plugin-svgr';

const apiRoute = /^\/api(?=\/|$)/u;

const createApiProxy = (mode: string): ProxyOptions | undefined => {
  const { DEVEL_BACKEND_URL: target } = loadEnv(mode, '.', 'DEVEL_BACKEND_URL');
  if (!target && mode !== 'development') return undefined;

  const backendUrl = URL.parse(target ?? '');
  if (!backendUrl || !['http:', 'https:'].includes(backendUrl.protocol)) {
    throw new Error(
      'Укажите адрес API с протоколом HTTP или HTTPS в DEVEL_BACKEND_URL',
    );
  }

  const backendPath = backendUrl.pathname.replace(/\/$/u, '');
  const backendBase = backendUrl.origin + backendPath;
  return {
    target: backendUrl.href,
    changeOrigin: true,
    cookieDomainRewrite: '',
    cookiePathRewrite: '/',
    proxyTimeout: 30_000,
    rewrite: (path) => path.replace(apiRoute, ''),
    configure(proxy) {
      proxy.on('proxyRes', ({ headers }, { url = '/' }) => {
        if (!headers.location) return;

        const redirect = URL.parse(headers.location, backendBase + url);
        if (redirect?.origin !== backendUrl.origin) return;

        const { pathname, search, hash } = redirect;
        if (
          pathname !== backendPath &&
          !pathname.startsWith(`${backendPath}/`)
        ) {
          return;
        }

        // Редиректы FastAPI должны оставаться на origin фронтенда под /api
        headers.location = `/api${pathname.slice(backendPath.length)}${search}${hash}`;
      });
    },
  };
};

export const viteBaseConfig = defineConfig({
  plugins: [react(), svgr()],
  resolve: { alias: { '@': '/src' } },
  build: { outDir: 'build' },
  css: {
    preprocessorOptions: {
      scss: {
        additionalData: "@use '@/shared/scss/mixins' as *;\n",
      },
    },
  },
});

// oxlint-disable-next-line import/no-default-export -- Vite loads the default export
export default defineConfig(({ command, mode }) => {
  const apiProxy = command === 'serve' ? createApiProxy(mode) : undefined;

  return {
    ...viteBaseConfig,
    server: {
      // Бек принимает кросс запросы только на порту 3000. Кто не согласен, ругайтесь с ними :)
      port: 3000,
      strictPort: true,
      proxy: apiProxy && { [apiRoute.source]: apiProxy },
    },
  };
});

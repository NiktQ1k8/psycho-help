import { reactRouter } from '@react-router/dev/vite';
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
  plugins: [svgr()],
  resolve: { alias: { '@': '/src' } },
  css: {
    preprocessorOptions: {
      scss: {
        additionalData: "@use '@/shared/scss/mixins' as *;\n",
      },
    },
  },
});

export default defineConfig(({ command, mode, isPreview }) => {
  const apiProxy = command === 'serve' ? createApiProxy(mode) : undefined;

  return {
    ...viteBaseConfig,
    plugins: [
      ...(viteBaseConfig.plugins ?? []),
      reactRouter(),
      isPreview === true && {
        name: 'preview-spa-fallback',
        configurePreviewServer(server) {
          return () => {
            server.middlewares.use((request, _response, next) => {
              const { pathname } = new URL(
                request.originalUrl ?? '/',
                'http://localhost',
              );
              if (request.url === '/index.html') {
                if (pathname === '/faq') {
                  request.url = '/faq/index.html';
                } else if (pathname !== '/' && pathname !== '/index.html') {
                  request.url = '/__spa-fallback.html';
                }
              }
              next();
            });
          };
        },
      },
    ],
    server: {
      // Бек принимает кросс запросы только на порту 3000. Кто не согласен, ругайтесь с ними :)
      port: 3000,
      strictPort: true,
      proxy: apiProxy && { [apiRoute.source]: apiProxy },
    },
  };
});

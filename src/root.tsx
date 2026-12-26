/* oxlint-disable react/no-multi-comp -- React Router ищет компоненты документа в корневом модуле */
import type { ReactNode } from 'react';
import { Links, Outlet, Scripts } from 'react-router';

import '@/shared/scss/styles.scss';

import { App } from '@/app/App';
import { SITE_TITLE } from '@/shared/config/page-metadata';
import { Loader } from '@/shared/ui/Loader/Loader';
import { PageMetadata } from '@/shared/ui/PageMetadata/PageMetadata';

const initialTheme = `
  (() => {
    let theme;
    try { theme = localStorage.getItem('theme'); } catch {}
    if (theme !== 'light' && theme !== 'dark') {
      theme = matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    }
    document.documentElement.dataset.theme = theme;
  })();
`;

export function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="ru" suppressHydrationWarning>
      <head>
        <meta charSet="utf-8" />
        <meta content="width=device-width, initial-scale=1.0" name="viewport" />
        <meta content="website" property="og:type" />
        <meta content="ru_RU" property="og:locale" />
        <meta content={SITE_TITLE} property="og:site_name" />
        <link href="/favicon.ico" rel="icon" type="image/x-icon" />
        <script>{initialTheme}</script>
        <Links />
      </head>
      <body>
        <noscript>Для входа и записи включите JavaScript в браузере.</noscript>
        <div id="root">
          <App>{children}</App>
        </div>
        <Scripts />
      </body>
    </html>
  );
}

export function HydrateFallback() {
  return (
    <>
      <PageMetadata />
      <Loader />
    </>
  );
}

export function ErrorBoundary() {
  return (
    <section>
      <PageMetadata noIndex title="Не удалось открыть страницу" />
      <h1>Не удалось открыть страницу</h1>
      <p>Обновите страницу или вернитесь на главную.</p>
      <a href="/">На главную</a>
    </section>
  );
}

export default function Root() {
  return <Outlet />;
}

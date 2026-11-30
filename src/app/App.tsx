import { QueryClientProvider } from '@tanstack/react-query';
import { App as AntdApp, ConfigProvider } from 'antd';
import ru_RU from 'antd/locale/ru_RU';

import { AppContextProvider } from '@/app/context/AppContextProvider/AppContextProvider';
import { getAntdTheme } from '@/app/theme/antd-theme';
import { queryClient } from '@/shared/api/query-client';
import { useTheme } from '@/shared/hooks/use-theme';
import '@/shared/lib/date-time';
import { BackToTop } from '@/shared/ui/BackToTop/BackToTop';
import { CookieBanner } from '@/shared/ui/CookieBanner/CookieBanner';
import { Footer } from '@/widgets/Footer/ui/Footer/Footer';
import { Header } from '@/widgets/Header/ui/Header/Header';

import { setupSession } from './api/setup-session';
import { AppRouter } from './router/AppRouter';

import styles from './App.module.scss';

const cleanupSession = setupSession();
if (import.meta.hot) import.meta.hot.dispose(cleanupSession);

export function App() {
  const { currentTheme } = useTheme();

  const themeConfig = getAntdTheme(currentTheme === 'dark');

  return (
    <QueryClientProvider client={queryClient}>
      <ConfigProvider locale={ru_RU} theme={themeConfig}>
        <AntdApp component={false}>
          <AppContextProvider>
            <a className={styles.skipLink} href="#main-content">
              Перейти к основному содержимому
            </a>
            <Header />
            <main className={styles.content} id="main-content" tabIndex={-1}>
              <AppRouter />
            </main>
            <Footer />
            <BackToTop />
            <CookieBanner />
          </AppContextProvider>
        </AntdApp>
      </ConfigProvider>
    </QueryClientProvider>
  );
}

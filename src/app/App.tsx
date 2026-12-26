import { QueryClientProvider } from '@tanstack/react-query';
import type { ReactNode } from 'react';

import { AppContextProvider } from '@/app/context/AppContextProvider/AppContextProvider';
import { queryClient } from '@/shared/api/query-client';
import { BackToTop } from '@/shared/ui/BackToTop/BackToTop';
import { CookieBanner } from '@/shared/ui/CookieBanner/CookieBanner';
import { Footer } from '@/widgets/Footer/ui/Footer/Footer';
import { Header } from '@/widgets/Header/ui/Header/Header';

import { ScrollToTop } from './router/components/ScrollToTop/ScrollToTop';

import styles from './App.module.scss';

export function App({ children }: { children: ReactNode }) {
  return (
    <QueryClientProvider client={queryClient}>
      <AppContextProvider>
        <a className={styles.skipLink} href="#main-content">
          Перейти к основному содержимому
        </a>
        <Header />
        <main className={styles.content} id="main-content" tabIndex={-1}>
          <ScrollToTop />
          {children}
        </main>
        <Footer />
        <BackToTop />
        <CookieBanner />
      </AppContextProvider>
    </QueryClientProvider>
  );
}

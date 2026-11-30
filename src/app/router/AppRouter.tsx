import { Suspense } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';

import { useAppContext } from '@/app/context/app-context';
import { useAuth } from '@/entities/auth/model/use-auth';
import { SLUG } from '@/shared/config/slug';
import { Loader } from '@/shared/ui/Loader/Loader';

import { ScrollToTop } from './components/ScrollToTop/ScrollToTop';
import { routes } from './routes';

export const AppRouter = () => {
  const isAuth = useAuth((state) => state.isAuth);
  const { isAppLoading } = useAppContext();

  if (isAppLoading) {
    return <Loader />;
  }

  return (
    <>
      <ScrollToTop />
      <Suspense fallback={<Loader />}>
        <Routes>
          {routes
            .filter(({ authOnly }) => authOnly !== true || isAuth)
            .map(({ path, Component }) => (
              <Route element={<Component />} key={path} path={path} />
            ))}
          <Route element={<Navigate to={SLUG.MAIN} />} path="*" />
        </Routes>
      </Suspense>
    </>
  );
};

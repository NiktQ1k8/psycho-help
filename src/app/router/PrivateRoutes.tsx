import { Button, Result } from 'antd';
import { Navigate, Outlet } from 'react-router';

import { setupCabinetSession } from '@/app/api/setup-cabinet-session';
import { useSessionCheck } from '@/entities/auth/model/session-check-context';
import { useAuth } from '@/entities/auth/model/use-auth';
import { SLUG } from '@/shared/config/slug';
import { PageMetadata } from '@/shared/ui/PageMetadata/PageMetadata';

if (!import.meta.env.SSR) {
  const cleanup = setupCabinetSession();
  if (import.meta.hot) import.meta.hot.dispose(cleanup);
}

export default function PrivateRoutes() {
  const isAuth = useAuth((state) => state.isAuth);
  const { sessionError, retrySessionCheck } = useSessionCheck();

  if (!isAuth && sessionError.message && sessionError.status !== 401) {
    return (
      <>
        <PageMetadata noIndex title="Личный кабинет" />
        <Result
          extra={
            <Button onClick={retrySessionCheck} type="primary">
              Повторить
            </Button>
          }
          status="error"
          subTitle={sessionError.message}
          title="Не удалось проверить авторизацию"
        />
      </>
    );
  }

  return isAuth ? <Outlet /> : <Navigate to={SLUG.MAIN} />;
}

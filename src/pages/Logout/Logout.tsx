import { Button, Result } from 'antd';
import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router';

import { getAuthErrorMessage } from '@/entities/auth/model/auth-errors';
import { useAuth } from '@/entities/auth/model/use-auth';
import { SLUG } from '@/shared/config/slug';
import { Loader } from '@/shared/ui/Loader/Loader';
import { PageMetadata } from '@/shared/ui/PageMetadata/PageMetadata';

export default function Logout() {
  const logOut = useAuth((state) => state.logOut);
  const navigate = useNavigate();
  const pendingLogout = useRef<Promise<void> | null>(null);
  const [error, setError] = useState('');
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    pendingLogout.current ??= logOut();
    pendingLogout.current.then(
      () => {
        if (active) navigate(SLUG.MAIN, { replace: true });
      },
      (logoutError: unknown) => {
        if (active) setError(getAuthErrorMessage(logoutError, 'logout'));
      },
    );
    return () => {
      active = false;
    };
    // oxlint-disable-next-line react/exhaustive-effect-dependencies -- Счётчик запускает повторную попытку выхода
  }, [logOut, navigate, attempt]);

  return (
    <>
      <PageMetadata noIndex title="Выход из аккаунта" />
      {error ? (
        <Result
          extra={
            <Button
              onClick={() => {
                pendingLogout.current = null;
                setError('');
                setAttempt((value) => value + 1);
              }}
              type="primary"
            >
              Повторить
            </Button>
          }
          status="error"
          subTitle={error}
          title="Не удалось выйти из аккаунта"
        />
      ) : (
        <Loader />
      )}
    </>
  );
}

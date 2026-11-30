import { Button, Result } from 'antd';
import { useEffect, useMemo, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { matchPath, useLocation } from 'react-router-dom';

import { useAuth } from '@/entities/auth/model/use-auth';
import { useFetch } from '@/shared/api/use-fetch';
import { SLUG } from '@/shared/config/slug';

import { AppContext } from '../app-context';

type TProps = {
  children: ReactNode;
};

export const AppContextProvider = ({ children }: TProps) => {
  const { pathname } = useLocation();
  const skipUserRequest =
    pathname === SLUG.LOGOUT || pathname === SLUG.RESET_PASSWORD;
  const [isSessionLoading, setIsSessionLoading] = useState(!skipUserRequest);
  const hasCheckedSession = useRef(false);
  const isAppLoading = !skipUserRequest && isSessionLoading;

  const getUser = useAuth((state) => state.getUser);

  const { fetching, error } = useFetch(async () => {
    try {
      setIsSessionLoading(true);
      await getUser();
    } finally {
      setIsSessionLoading(false);
    }
  });

  useEffect(() => {
    if (skipUserRequest) {
      if (pathname === SLUG.LOGOUT) hasCheckedSession.current = true;
      return;
    }
    if (!hasCheckedSession.current) {
      hasCheckedSession.current = true;
      void fetching();
    }
  }, [fetching, pathname, skipUserRequest]);

  const memoizedValues = useMemo(() => ({ isAppLoading }), [isAppLoading]);

  const isPublicResource =
    matchPath(SLUG.RESOURCES, pathname) ??
    matchPath(`${SLUG.ARTICLE}/:id?`, pathname) ??
    matchPath(`${SLUG.TEST}/:id?`, pathname);

  if (
    !skipUserRequest &&
    !isPublicResource &&
    error.message &&
    error.status !== 401
  ) {
    return (
      <Result
        extra={
          <Button
            loading={isAppLoading}
            onClick={() => {
              void fetching();
            }}
            type="primary"
          >
            Повторить
          </Button>
        }
        status="error"
        subTitle={error.message}
        title="Не удалось проверить авторизацию"
      />
    );
  }

  return (
    <AppContext.Provider value={memoizedValues}>{children}</AppContext.Provider>
  );
};

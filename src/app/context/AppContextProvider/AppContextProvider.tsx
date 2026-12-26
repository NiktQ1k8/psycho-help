import { useEffect, useMemo, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { useMatch } from 'react-router';

import { SessionCheckContext } from '@/entities/auth/model/session-check-context';
import { useAuth } from '@/entities/auth/model/use-auth';
import { useFetch } from '@/shared/api/use-fetch';
import { SLUG } from '@/shared/config/slug';

type TProps = {
  children: ReactNode;
};

export const AppContextProvider = ({ children }: TProps) => {
  const isLogout = useMatch(SLUG.LOGOUT) !== null;
  const isResetPassword = useMatch(SLUG.RESET_PASSWORD) !== null;
  const skipUserRequest = isLogout || isResetPassword;
  const [isInitialCheckPending, setIsInitialCheckPending] = useState(!isLogout);
  const hasCheckedSession = useRef(isLogout);

  const getUser = useAuth((state) => state.getUser);

  const { fetching, isLoading, error } = useFetch(async () => {
    try {
      await getUser();
    } finally {
      setIsInitialCheckPending(false);
    }
  });

  useEffect(() => {
    if (!skipUserRequest && !hasCheckedSession.current) {
      hasCheckedSession.current = true;
      void fetching();
    }
  }, [fetching, skipUserRequest]);

  const isSessionLoading =
    !skipUserRequest && (isInitialCheckPending || isLoading);
  const sessionCheck = useMemo(
    () => ({
      isSessionLoading,
      sessionError: error,
      retrySessionCheck: () => {
        void fetching();
      },
    }),
    [error, fetching, isSessionLoading],
  );

  return (
    <SessionCheckContext.Provider value={sessionCheck}>
      {children}
    </SessionCheckContext.Provider>
  );
};

import { useState } from 'react';
import type { MouseEvent } from 'react';
import { useNavigate } from 'react-router';

import { useSessionCheck } from '@/entities/auth/model/session-check-context';
import { useAuth } from '@/entities/auth/model/use-auth';

export const useAuthNavigation = (to: string) => {
  const [isLoginOpen, setIsLoginOpen] = useState(false);
  const navigate = useNavigate();
  const { isSessionLoading } = useSessionCheck();

  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
    if (
      !isSessionLoading &&
      !useAuth.getState().isAuth &&
      !event.ctrlKey &&
      !event.metaKey &&
      !event.shiftKey &&
      !event.altKey &&
      event.button === 0
    ) {
      event.preventDefault();
      setIsLoginOpen(true);
    }
  };

  const closeLogin = () => {
    setIsLoginOpen(false);
    if (useAuth.getState().isAuth) navigate(to);
  };

  return { handleClick, isLoginOpen, closeLogin };
};

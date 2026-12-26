import { createContext, useContext } from 'react';

import type { TResponseError } from '@/shared/api/types';

interface ISessionCheckContext {
  isSessionLoading: boolean;
  sessionError: TResponseError;
  retrySessionCheck: () => void;
}

export const SessionCheckContext = createContext<
  ISessionCheckContext | undefined
>(undefined);

export const useSessionCheck = () => {
  const context = useContext(SessionCheckContext);

  if (!context) {
    throw new Error(
      'useSessionCheck должен использоваться внутри AppContextProvider',
    );
  }

  return context;
};

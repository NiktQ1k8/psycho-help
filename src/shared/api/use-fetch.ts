import { isAxiosError } from 'axios';
import { useCallback, useLayoutEffect, useRef, useState } from 'react';

import { getErrorMessage } from './errors';
import type { TResponseError } from './types';

export type TUseFetchReturn = {
  isLoading: boolean;
  error: TResponseError;
  fetching: () => Promise<boolean>;
  clearError: () => void;
};

export function useFetch<T>(
  foo: () => Promise<T>,
  formatError: (error: unknown) => string = getErrorMessage,
): TUseFetchReturn {
  const [isLoading, setIsLoading] = useState(false);
  const [requestError, setRequestError] = useState<TResponseError>({
    message: '',
    status: undefined,
  });

  const requestRef = useRef({ foo, formatError });
  useLayoutEffect(() => {
    requestRef.current = { foo, formatError };
  }, [foo, formatError]);

  const clearError = useCallback(() => {
    setRequestError({ message: '', status: undefined });
  }, []);

  const fetching = useCallback(async (): Promise<boolean> => {
    try {
      setIsLoading(true);
      setRequestError({ message: '', status: undefined });
      await requestRef.current.foo();
      return true;
    } catch (error) {
      setRequestError({
        message: requestRef.current.formatError(error),
        status: isAxiosError(error) ? error.response?.status : undefined,
      });
      return false;
    } finally {
      setIsLoading(false);
    }
  }, []);

  return { fetching, isLoading, error: requestError, clearError };
}

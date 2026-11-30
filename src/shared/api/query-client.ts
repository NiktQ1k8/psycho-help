import { QueryClient } from '@tanstack/react-query';
import { isAxiosError } from 'axios';

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: (failureCount, error) => {
        const status = isAxiosError(error) ? error.response?.status : undefined;
        return (
          failureCount < 1 &&
          (status === undefined || status === 0 || status >= 500)
        );
      },
    },
  },
});

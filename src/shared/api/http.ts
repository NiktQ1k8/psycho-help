import { create, isAxiosError, isCancel } from 'axios';

import { getErrorMessage } from './errors';

export const $serviceClient = create({
  baseURL: import.meta.env.VITE_REACT_APP_API_URL,
  withCredentials: true,
});

export const $api = create({
  baseURL: import.meta.env.VITE_REACT_APP_API_URL,
  withCredentials: true,
});

const rejectWithMessage = (error: unknown) => {
  if (isAxiosError(error) && !isCancel(error)) {
    error.message = getErrorMessage(error);
  }
  throw error;
};

$serviceClient.interceptors.response.use(
  (response) => response,
  rejectWithMessage,
);

$api.interceptors.response.use((response) => response, rejectWithMessage);

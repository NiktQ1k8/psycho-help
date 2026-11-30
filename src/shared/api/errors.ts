import { isAxiosError } from 'axios';

export const getRequestErrorMessage = (
  error: unknown,
  fallback = 'Не удалось загрузить данные. Обновите страницу или попробуйте позже.',
): string => {
  if (!isAxiosError(error)) return fallback;
  if (!error.response) {
    return 'Не удалось связаться с сервером. Проверьте подключение и повторите попытку.';
  }
  const { status } = error.response;
  if (status === 401) {
    return 'Сессия истекла. Войдите в аккаунт и повторите действие.';
  }
  if (status === 403) {
    return 'Недостаточно прав для этого действия. Обратитесь к администратору.';
  }
  if (status === 429) {
    return 'Слишком много запросов. Подождите немного и повторите попытку.';
  }
  if (status >= 500) return 'Ошибка сервера. Повторите попытку позже.';
  return fallback;
};

export const getErrorMessage = (
  error: unknown,
  fallback = 'Не удалось выполнить запрос',
): string => {
  if (isAxiosError<{ detail?: unknown } | null>(error)) {
    const detail = error.response?.data?.detail;
    if (typeof detail === 'string' && detail.trim()) return detail;
    if (Array.isArray(detail)) {
      const messages = detail
        .map((item: unknown) =>
          typeof item === 'object' &&
          item !== null &&
          'msg' in item &&
          typeof item.msg === 'string'
            ? item.msg
            : '',
        )
        .filter(Boolean);
      if (messages.length > 0) return messages.join(', ');
    }
    if (typeof detail === 'object' && detail !== null && 'errors' in detail) {
      const { errors } = detail;
      if (typeof errors === 'object' && errors !== null) {
        const messages = Object.values(errors)
          .flat()
          .filter((value): value is string => typeof value === 'string');
        if (messages.length > 0) return messages.join(', ');
      }
    }
    if (error.response && error.response.status >= 500) {
      return 'Ошибка сервера. Попробуйте позже';
    }
    if (error.response?.status === 429) {
      return 'Слишком много запросов. Попробуйте позже';
    }
    if (!error.response) return 'Не удалось подключиться к серверу';
  }
  return error instanceof Error && error.message ? error.message : fallback;
};

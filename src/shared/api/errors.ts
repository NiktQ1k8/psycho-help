import { type AxiosError, isAxiosError } from 'axios';

type TErrorResponse = { detail?: unknown } | null;

const hiddenRole = /администратор|administrator|\badmin\b/iu;
const technicalDetail =
  /недостаточно прав:\s*требуется\s+[a-z]|\b(?:traceback|sqlalchemy|psycopg2?|asyncpg|integrityerror)\b|<\/?[a-z][^>]*>/iu;
const internalId = /\b[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}\b/iu;
const rawTimestamp = /\b\d{4}-\d{2}-\d{2}[T ]\d{2}:\d{2}/u;

export const getReadableErrorMessage = (value: unknown) => {
  if (typeof value !== 'string') return null;
  const message = value.trim().replace(/^Value error,\s*/u, '');
  if (
    !/[а-яё]/iu.test(message) ||
    hiddenRole.test(message) ||
    technicalDetail.test(message) ||
    internalId.test(message) ||
    rawTimestamp.test(message)
  ) {
    return null;
  }
  return message;
};

const joinErrorMessages = (values: unknown[]) =>
  values
    .map((value) => getReadableErrorMessage(value))
    .filter(Boolean)
    .join(', ');

const getErrorDetail = (detail: unknown) => {
  if (Array.isArray(detail)) {
    return joinErrorMessages(
      detail.map((item: unknown) =>
        typeof item === 'object' && item !== null && 'msg' in item
          ? item.msg
          : undefined,
      ),
    );
  }
  if (typeof detail === 'object' && detail !== null && 'errors' in detail) {
    const { errors } = detail;
    if (typeof errors === 'object' && errors !== null) {
      return joinErrorMessages(Object.values(errors).flat());
    }
  }
  return getReadableErrorMessage(detail);
};

const formatResponseError = (
  error: AxiosError<TErrorResponse>,
  fallback: string,
) => {
  if (!error.response) {
    return 'Не удалось связаться с сервером. Проверьте подключение и повторите попытку.';
  }
  const { status, data } = error.response;
  if (status === 401) {
    return 'Сессия истекла. Войдите в аккаунт и повторите действие.';
  }
  if (status === 429) {
    return 'Слишком много запросов. Подождите немного и повторите попытку.';
  }
  if (status >= 500) return 'Ошибка сервера. Повторите попытку позже.';
  return (
    getErrorDetail(data?.detail) ||
    (status === 403 ? 'Недостаточно прав для этого действия.' : fallback)
  );
};

export const getRequestErrorMessage = (
  error: unknown,
  fallback = 'Не удалось загрузить данные. Обновите страницу или попробуйте позже.',
): string =>
  isAxiosError<TErrorResponse>(error)
    ? formatResponseError(error, fallback)
    : fallback;

export const getErrorMessage = (
  error: unknown,
  fallback = 'Не удалось выполнить запрос. Повторите попытку.',
): string => {
  if (isAxiosError<TErrorResponse>(error)) {
    return formatResponseError(error, fallback);
  }
  return (
    (error instanceof Error && getReadableErrorMessage(error.message)) ||
    fallback
  );
};

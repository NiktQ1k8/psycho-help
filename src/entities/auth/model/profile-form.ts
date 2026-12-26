import { isValidPhoneNumber } from 'libphonenumber-js/max';

import type { TUser } from '@/entities/auth/types';
import { PHONE_MAX_LENGTH } from '@/shared/lib/phone';

import { validateEmail } from './credentials-validation';

export type TProfileFormData = {
  first_name: string;
  last_name: string;
  middle_name: string;
  phone_number: string;
  email: string;
  social_media: string;
  study_group: string;
};

export type TProfileFormErrors = Partial<
  Record<keyof TProfileFormData, string>
>;

export const getProfileFormData = (user: TUser | null): TProfileFormData => ({
  first_name: user?.first_name ?? '',
  last_name: user?.last_name ?? '',
  middle_name: user?.middle_name ?? '',
  phone_number: user?.phone_number ?? '',
  email: user?.email ?? '',
  social_media: user?.social_media ?? '',
  study_group: user?.study_group ?? '',
});

export const validateProfileField = (
  name: keyof TProfileFormData,
  input: string,
): string | undefined => {
  if (name === 'email') return validateEmail(input);
  const value = input.trim();
  if (!value && ['first_name', 'last_name', 'phone_number'].includes(name)) {
    return 'Обязательное поле';
  }
  if (!value) return undefined;

  if (name !== 'phone_number' && value.length > 50) {
    return 'Максимум 50 символов';
  }

  switch (name) {
    case 'social_media':
      break;
    case 'study_group':
      if (!/^\d{2}[1-4А]-\d{3,4}$/u.test(value)) {
        return 'Две цифры, затем цифра от 1 до 4 или заглавная русская буква «А», дефис и ещё 3–4 цифры';
      }
      break;
    case 'first_name':
    case 'last_name':
    case 'middle_name':
      if (
        !/^\p{L}[\p{L}\p{M}]*(?:[ '\u2019-]\p{L}[\p{L}\p{M}]*)*$/u.test(value)
      ) {
        return 'Допустимы буквы, пробел, дефис и апостроф между частями имени';
      }
      break;
    case 'phone_number':
      if (
        value.length < 10 ||
        value.length > PHONE_MAX_LENGTH ||
        !/^\+\d+$/u.test(value) ||
        !isValidPhoneNumber(value)
      ) {
        return 'Введите полный номер с кодом страны, например +79991234567';
      }
      break;
  }
  return undefined;
};

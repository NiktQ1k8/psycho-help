import type { TUserContact } from '@/entities/auth/types';

type TUserName = Pick<TUserContact, 'last_name' | 'first_name' | 'middle_name'>;

export const getUserFullName = (user: TUserName) =>
  [user.last_name, user.first_name, user.middle_name]
    .filter(Boolean)
    .join(' ') || 'Имя не указано';

export const getUserShortName = (user: TUserName) => {
  const initials = [user.first_name, user.middle_name]
    .map((name) => name?.trim().charAt(0).toLocaleUpperCase('ru') ?? '')
    .filter(Boolean)
    .map((initial) => `${initial}.`);
  return [user.last_name.trim(), ...initials].filter(Boolean).join(' ');
};

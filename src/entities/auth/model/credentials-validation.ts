export const validateEmail = (input: string): string | undefined => {
  const value = input.trim();
  if (!value) return 'Обязательное поле';
  if (value.length > 64) return 'Максимум 64 символов';
  if (
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/u.test(value) ||
    value
      .split('@')
      .some(
        (part) =>
          part.startsWith('.') || part.endsWith('.') || part.includes('..'),
      )
  ) {
    return 'Некорректный email';
  }
  return undefined;
};

export const validatePassword = (password: string): string | undefined => {
  if (!password) return 'Введите пароль';
  if (password.length < 8 || password.length > 64) {
    return 'Пароль должен содержать от 8 до 64 символов';
  }
  if (password !== password.trim()) {
    return 'Пароль не должен начинаться или заканчиваться пробелами';
  }
  return undefined;
};

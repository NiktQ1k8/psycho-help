import { Input } from 'antd';
import { useState } from 'react';

import { authApi } from '@/entities/auth/api';
import { getAuthErrorMessage } from '@/entities/auth/model/auth-errors';
import { validatePassword } from '@/entities/auth/model/credentials-validation';
import type { TAuthModalProps } from '@/features/auth/model/modal-types';
import { useFetch } from '@/shared/api/use-fetch';

import styles from '../../ModalWindow.module.scss';

type TProps = TAuthModalProps & { token?: string };

export const ModalChangePassword = ({
  setWindow,
  isOpen,
  setModalOpen,
  token = '',
}: TProps) => {
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [errors, setErrors] = useState({ password: '', confirm: '' });
  const [successMessage, setSuccessMessage] = useState('');
  const { fetching, isLoading, error, clearError } = useFetch(
    async () => {
      const response = await authApi.resetPassword({
        token,
        new_password: newPassword,
      });
      setSuccessMessage(response.message);
    },
    (requestError) => getAuthErrorMessage(requestError, 'resetPassword'),
  );

  const handleSubmit = async () => {
    if (isLoading || !token) return;
    const mismatch =
      newPassword === confirmPassword ? '' : 'Пароли не совпадают';
    const nextErrors = {
      password: validatePassword(newPassword) || '',
      confirm: confirmPassword ? mismatch : 'Повторите пароль',
    };
    setErrors(nextErrors);
    if (!nextErrors.password && !nextErrors.confirm) await fetching();
  };

  if (!isOpen) return null;
  let content;
  if (successMessage) {
    content = (
      <>
        <p className={styles.modalDesc} role="status">
          {successMessage}. Войдите с новым паролем.
        </p>
        <button
          className={styles.submitButton}
          onClick={() => setWindow('log')}
          type="button"
        >
          Войти
        </button>
      </>
    );
  } else if (!token) {
    content = (
      <>
        <p className={styles.errorMessage} role="alert">
          В ссылке нет кода восстановления. Запросите новое письмо и перейдите
          по ссылке из него.
        </p>
        <button
          className={styles.submitButton}
          onClick={() => setWindow('forgot')}
          type="button"
        >
          Запросить новое письмо
        </button>
      </>
    );
  } else {
    content = (
      <form
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          void handleSubmit();
        }}
      >
        <div className={styles.form}>
          <label htmlFor="reset-password">Новый пароль</label>
          <Input.Password
            aria-invalid={!!errors.password}
            autoComplete="new-password"
            disabled={isLoading}
            id="reset-password"
            maxLength={64}
            onBlur={() =>
              setErrors((prev) => ({
                ...prev,
                password: validatePassword(newPassword) || '',
              }))
            }
            onChange={(e) => {
              setNewPassword(e.target.value);
              clearError();
              setErrors({
                password: validatePassword(e.target.value) || '',
                confirm:
                  confirmPassword && e.target.value !== confirmPassword
                    ? 'Пароли не совпадают'
                    : '',
              });
            }}
            size="large"
            status={errors.password ? 'error' : undefined}
            value={newPassword}
          />
          {errors.password ? (
            <span className={styles.errorText}>{errors.password}</span>
          ) : (
            <span className={styles.hintText}>
              От 8 до 64 символов, без пробелов в начале и конце
            </span>
          )}
          <label htmlFor="reset-password-confirm">Повторите пароль</label>
          <Input.Password
            aria-invalid={!!errors.confirm}
            autoComplete="new-password"
            disabled={isLoading}
            id="reset-password-confirm"
            maxLength={64}
            onChange={(e) => {
              setConfirmPassword(e.target.value);
              clearError();
              setErrors((prev) => ({
                ...prev,
                confirm:
                  e.target.value === newPassword ? '' : 'Пароли не совпадают',
              }));
            }}
            size="large"
            status={errors.confirm ? 'error' : undefined}
            value={confirmPassword}
          />
          {errors.confirm && (
            <span className={styles.errorText}>{errors.confirm}</span>
          )}
        </div>
        {error.message && (
          <p className={styles.errorMessage} role="alert">
            {error.message}
          </p>
        )}
        <div className={styles.footer}>
          <button
            className={styles.submitButton}
            disabled={isLoading}
            type="submit"
          >
            {isLoading ? 'Сохранение...' : 'Сохранить пароль'}
          </button>
          <p className={styles.Suggestion}>
            <button
              className={styles.ModalSwitcher}
              onClick={() => setWindow('forgot')}
              type="button"
            >
              Запросить новое письмо
            </button>
          </p>
        </div>
      </form>
    );
  }

  return (
    <div className={styles.modalOverlay}>
      <div className={styles.modalContent}>
        <div className={styles.modalHeaderPassword}>
          <h2 className={styles.modalTitle}>Восстановление пароля</h2>
          <button
            className={styles.closeButton}
            aria-label="Закрыть"
            onClick={() => setModalOpen(false)}
            type="button"
          >
            ✕
          </button>
        </div>
        {content}
      </div>
    </div>
  );
};

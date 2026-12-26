import type { TAuthModalProps } from '@/features/auth/model/modal-types';

import styles from '../../ModalWindow.module.scss';

interface IModalLoadStatusProps extends Pick<TAuthModalProps, 'setModalOpen'> {
  loading?: boolean;
}

export const ModalLoadStatus = ({
  setModalOpen,
  loading = false,
}: IModalLoadStatusProps) => {
  const title = loading ? 'Загружаем форму…' : 'Не удалось открыть форму';

  return (
    <div className={styles.modalOverlay}>
      <div className={styles.modalContent}>
        <div className={styles.modalHeaderAuth}>
          <h2 className={styles.modalTitle} role={loading ? 'status' : 'alert'}>
            {title}
          </h2>
          <button
            className={styles.closeButton}
            aria-label="Закрыть окно"
            onClick={() => setModalOpen(false)}
            type="button"
          >
            ✕
          </button>
        </div>
        {!loading && (
          <div className={styles.footer}>
            <button
              className={styles.submitButton}
              onClick={() => window.location.reload()}
              type="button"
            >
              Обновить страницу
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

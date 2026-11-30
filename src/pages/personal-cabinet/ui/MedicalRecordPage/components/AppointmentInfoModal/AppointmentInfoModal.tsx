import { Button, Modal } from 'antd';

import type { TMedicalAppointment } from '@/entities/medical-record/types';

import styles from './AppointmentInfoModal.module.scss';

interface IAppointmentInfoModalProps {
  appointment?: TMedicalAppointment;
  onClose: () => void;
}

export const AppointmentInfoModal = ({
  appointment,
  onClose,
}: IAppointmentInfoModalProps) => {
  const reason = appointment?.reason?.trim();
  const conclusion =
    appointment?.psychologist_comment?.trim() ||
    appointment?.patient_comment?.trim() ||
    appointment?.conclusion?.trim();

  return (
    <Modal
      className={styles.dialog}
      centered
      classNames={{
        container: styles.container,
        title: styles.title,
        footer: styles.footer,
      }}
      closable={{ 'aria-label': 'Закрыть окно' }}
      destroyOnHidden
      footer={
        <Button
          className={styles.closeButton}
          color="primary"
          onClick={onClose}
          variant="filled"
        >
          Закрыть
        </Button>
      }
      onCancel={onClose}
      open={!!appointment}
      title={reason ? `Тема встречи: ${reason}` : 'Тема встречи не указана'}
      width={720}
    >
      <dl className={styles.details}>
        <div>
          <dt>Комментарий</dt>
          <dd>{appointment?.comment?.trim() || 'Комментарий отсутствует'}</dd>
        </div>
        <div>
          <dt>Заключение</dt>
          <dd>{conclusion || 'Заключение отсутствует'}</dd>
        </div>
      </dl>
    </Modal>
  );
};

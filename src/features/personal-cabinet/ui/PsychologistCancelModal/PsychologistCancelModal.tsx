import { useMutation, useQueryClient } from '@tanstack/react-query';
import { App, Input, Modal } from 'antd';
import { isAxiosError } from 'axios';

import {
  appointmentQueryKey,
  cancelAppointment,
} from '@/entities/appointment/api';
import { therapistQueryKey } from '@/entities/therapist/queries';
import { usePsychologistDrafts } from '@/features/personal-cabinet/model/psychologist-drafts';
import { getRequestErrorMessage } from '@/shared/api/errors';

import styles from './PsychologistCancelModal.module.scss';

type TPsychologistCancelModalProps = {
  appointmentId: string | null;
  onClose: () => void;
  onSuccess?: () => void;
};

export const PsychologistCancelModal = ({
  appointmentId,
  onClose,
  onSuccess,
}: TPsychologistCancelModalProps) => {
  const { message } = App.useApp();
  const queryClient = useQueryClient();
  const reason = usePsychologistDrafts((state) =>
    appointmentId ? state.reasonDrafts[appointmentId] || '' : '',
  );
  const setReasonDraft = usePsychologistDrafts((state) => state.setReasonDraft);
  const clearAppointmentDrafts = usePsychologistDrafts(
    (state) => state.clearAppointmentDrafts,
  );
  const cancelReason = reason.trim();
  const canCancel = cancelReason.length > 0 && cancelReason.length <= 512;

  const refreshAppointment = (id: string) =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: [appointmentQueryKey.list] }),
      queryClient.invalidateQueries({
        queryKey: [appointmentQueryKey.byId, id],
      }),
      queryClient.invalidateQueries({
        queryKey: [appointmentQueryKey.reschedules, id],
      }),
      queryClient.invalidateQueries({ queryKey: [therapistQueryKey.schedule] }),
    ]);

  const mutation = useMutation({
    mutationFn: ({
      id,
      reason: cancellationReason,
    }: {
      id: string;
      reason: string;
    }) =>
      cancelAppointment(id, {
        cancel_reason: cancellationReason,
        is_emergency: true,
      }),
    onSuccess: async (_data, variables) => {
      await refreshAppointment(variables.id);
      clearAppointmentDrafts(variables.id);
      onClose();
      onSuccess?.();
    },
    onError: async (error, variables) => {
      if (
        isAxiosError(error) &&
        [400, 409].includes(error.response?.status ?? 0)
      ) {
        await refreshAppointment(variables.id);
      }
      message.error(
        getRequestErrorMessage(
          error,
          'Не удалось отменить запись. Попробуйте ещё раз.',
        ),
      );
    },
  });

  return (
    <Modal
      cancelButtonProps={{ disabled: mutation.isPending }}
      cancelText="Назад"
      centered
      closable={!mutation.isPending}
      confirmLoading={mutation.isPending}
      keyboard={!mutation.isPending}
      mask={{ closable: !mutation.isPending }}
      okButtonProps={{
        danger: true,
        disabled: !canCancel,
      }}
      okText="Отменить запись"
      onCancel={() => {
        if (!mutation.isPending) {
          onClose();
        }
      }}
      onOk={() => {
        if (appointmentId && canCancel && !mutation.isPending) {
          mutation.mutate({ id: appointmentId, reason: cancelReason });
        }
      }}
      open={appointmentId !== null}
      title="Отмена записи"
    >
      <p className={styles.reasonHint}>
        Укажите причину отмены. Клиент увидит это сообщение.
      </p>
      <Input.TextArea
        aria-label="Причина отмены записи"
        disabled={mutation.isPending}
        maxLength={512}
        onChange={(event) => {
          if (appointmentId) setReasonDraft(appointmentId, event.target.value);
        }}
        placeholder="Причина отмены и рекомендации"
        rows={6}
        showCount
        value={reason}
      />
      <p>
        Психолог может отменить запись только в экстренной ситуации. Для
        изменения времени предложите перенос.
      </p>
    </Modal>
  );
};

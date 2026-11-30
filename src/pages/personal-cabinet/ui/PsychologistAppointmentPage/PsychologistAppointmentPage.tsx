import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Alert, App, Button, Empty, Result } from 'antd';
import { isAxiosError } from 'axios';
import { clsx } from 'clsx';
import type { DateTime } from 'luxon';
import { useState } from 'react';
import { Navigate, useNavigate, useParams } from 'react-router-dom';

import {
  appointmentQueries,
  appointmentQueryKey,
  completeAppointment,
  requestAppointmentReschedule,
} from '@/entities/appointment/api';
import { getRescheduleDescription } from '@/entities/appointment/reschedule';
import {
  AppointmentStatusTag,
  getAppointmentDisplayStatus,
} from '@/entities/appointment/status';
import { useAuth } from '@/entities/auth/model/use-auth';
import { getUserFullName } from '@/entities/auth/model/user-name';
import { MedicalRecordLink } from '@/entities/medical-record/ui/MedicalRecordLink/MedicalRecordLink';
import { Role } from '@/entities/role/helpers';
import {
  therapistQueries,
  therapistQueryKey,
} from '@/entities/therapist/queries';
import { isConsultationTimeValid } from '@/features/personal-cabinet/model/consultation-time';
import { usePsychologistDrafts } from '@/features/personal-cabinet/model/psychologist-drafts';
import { PsychologistCancelModal } from '@/features/personal-cabinet/ui/PsychologistCancelModal/PsychologistCancelModal';
import { Sidebar } from '@/features/personal-cabinet/ui/Sidebar/Sidebar';
import { getTabsForRole } from '@/pages/personal-cabinet/config/tabs';
import { getRequestErrorMessage } from '@/shared/api/errors';
import { SLUG } from '@/shared/config/slug';
import { moscowDate, toApiDate } from '@/shared/lib/date-time';
import { BackButton } from '@/shared/ui/BackButton/BackButton';
import { DatePicker } from '@/shared/ui/date-picker/MoscowDatePicker';
import { Loader } from '@/shared/ui/Loader/Loader';

import './PsychologistAppointmentPage.antd.scss';
import styles from './PsychologistAppointmentPage.module.scss';

const TYPE_LABELS: Record<string, string> = {
  Online: 'Онлайн',
  Offline: 'Очно',
};

const SLOT_FORMATS = { Online: 'онлайн', Offline: 'очно' };

export const PsychologistAppointmentPage = () => {
  const { message } = App.useApp();
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const user = useAuth((s) => s.user);
  const appointmentId = id || '';

  const isStaff = new Role(user?.roles ?? []).isStaff();

  const {
    data: appointment,
    isLoading,
    isError,
    error,
  } = useQuery({
    ...appointmentQueries.byId(appointmentId),
    enabled: isStaff && !!id,
  });

  const reason = appointment?.reason;

  const {
    data: reschedules,
    isLoading: isLoadingReschedules,
    error: reschedulesError,
    refetch: refetchReschedules,
  } = useQuery({
    ...appointmentQueries.reschedules(appointmentId),
    enabled: isStaff && appointment?.status === 'awaiting',
  });
  const pendingRequest = reschedules?.find(
    (request) => request.status === 'pending',
  );
  const scheduleDraft = usePsychologistDrafts(
    (state) => state.scheduleDrafts[appointmentId],
  );
  const setScheduleDraft = usePsychologistDrafts(
    (state) => state.setScheduleDraft,
  );
  const clearScheduleDraft = usePsychologistDrafts(
    (state) => state.clearScheduleDraft,
  );
  const scheduled = appointment ? moscowDate(appointment.scheduled_time) : null;
  const selectedDate = scheduleDraft?.date
    ? moscowDate(scheduleDraft.date)
    : (scheduled?.startOf('day') ?? null);
  const selectedDay = selectedDate?.toISODate() ?? undefined;
  const canUseCurrentTime =
    !!scheduled && selectedDay === scheduled.toISODate();
  const draftTime = scheduleDraft?.time;
  let requestedTime: DateTime | null = null;
  if (draftTime?.includes('T') === true) {
    requestedTime = moscowDate(draftTime);
  } else if (draftTime && selectedDay) {
    requestedTime = moscowDate(`${selectedDay}T${draftTime}`);
  }
  const canLoadSlots =
    isStaff &&
    appointment?.status === 'awaiting' &&
    !!appointment.psychologist.id &&
    !!selectedDay &&
    !!reschedules &&
    !reschedulesError &&
    !pendingRequest;
  const slotsQuery = useQuery({
    ...therapistQueries.schedule(appointment?.psychologist.id ?? '', {
      date: selectedDay,
      duration: appointment?.duration,
    }),
    enabled: canLoadSlots,
  });
  const availableTimes = (slotsQuery.data?.available_slots ?? [])
    .filter(
      (slot) =>
        appointment != null &&
        slot.format === SLOT_FORMATS[appointment.type] &&
        slot.duration === appointment.duration,
    )
    .map((slot) => moscowDate(slot.datetime))
    .filter(
      (time) =>
        time.toISODate() === selectedDay &&
        time.toMillis() !== scheduled?.toMillis() &&
        isConsultationTimeValid(time),
    )
    .sort((a, b) => a.toMillis() - b.toMillis());
  const selectedSlot = availableTimes.find(
    (time) => time.toMillis() === requestedTime?.toMillis(),
  );
  const hasScheduleChanges =
    !!selectedDay &&
    (!canUseCurrentTime ||
      (!!requestedTime && requestedTime.toMillis() !== scheduled.toMillis()));
  const fallbackTimeValue = hasScheduleChanges ? '' : 'current';
  const timeValue = selectedSlot ? toApiDate(selectedSlot) : fallbackTimeValue;
  const venue = scheduleDraft?.venue ?? appointment?.venue ?? '';
  const hasVenueChanges = venue.trim() !== (appointment?.venue.trim() ?? '');
  const hasAppointmentChanges = hasScheduleChanges || hasVenueChanges;
  const isCheckingSlots = slotsQuery.isFetching || slotsQuery.isError;
  let slotHint = '';
  if (canLoadSlots && !slotsQuery.isError) {
    if (slotsQuery.isFetching) {
      slotHint = 'Загрузка доступного времени…';
    } else if (availableTimes.length === 0) {
      slotHint = 'На эту дату нет свободного времени для переноса.';
    }
  }
  let changeHint = '';
  if (!selectedSlot) {
    if (!hasScheduleChanges && hasVenueChanges) {
      changeHint = 'Для изменения места выберите также другую дату или время.';
    } else if (requestedTime && !isCheckingSlots) {
      changeHint = 'Выбранное время больше недоступно. Выберите другой слот.';
    } else {
      changeHint = 'Выберите доступное время консультации.';
    }
  } else if (!venue.trim()) {
    changeHint = 'Укажите место или ссылку на консультацию';
  } else if (venue.trim().length > 128) {
    changeHint = 'Сократите место или ссылку до 128 символов';
  }

  const patientCommentDraft = usePsychologistDrafts(
    (state) => state.patientCommentDrafts[appointmentId],
  );
  const savedPatientComment = appointment?.patient_comment ?? '';
  const patientComment = patientCommentDraft ?? savedPatientComment;
  const psychologistComment = usePsychologistDrafts(
    (state) => state.psychologistCommentDrafts[appointmentId] ?? '',
  );
  const setPsychologistCommentDraft = usePsychologistDrafts(
    (state) => state.setPsychologistCommentDraft,
  );
  const clearAppointmentDrafts = usePsychologistDrafts(
    (state) => state.clearAppointmentDrafts,
  );
  const patientCommentLength = patientComment.trim().length;
  const psychologistCommentLength = psychologistComment.trim().length;
  let completionHint = '';
  if (patientCommentLength === 0) {
    completionHint =
      'Заполните комментарий для пациента, чтобы завершить запись.';
  } else if (psychologistCommentLength === 0) {
    completionHint =
      'Заполните внутренний комментарий для психологов, чтобы завершить запись.';
  } else if (patientCommentLength > 2048 || psychologistCommentLength > 2048) {
    completionHint = 'Сократите каждый комментарий до 2048 символов.';
  }
  const actionHint = hasAppointmentChanges
    ? changeHint ||
      'Изменения вступят в силу после подтверждения пациентом. При отказе запись будет отменена.'
    : completionHint;

  const setPatientCommentDraft = usePsychologistDrafts(
    (state) => state.setPatientCommentDraft,
  );
  const [cancelModalOpen, setCancelModalOpen] = useState(false);

  const refreshAppointment = () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: [therapistQueryKey.schedule] }),
      queryClient.invalidateQueries({ queryKey: [appointmentQueryKey.list] }),
      queryClient.invalidateQueries({
        queryKey: [appointmentQueryKey.byId, appointmentId],
      }),
      queryClient.invalidateQueries({
        queryKey: [appointmentQueryKey.reschedules, appointmentId],
      }),
    ]);

  const handleSaveError = async (saveError: unknown) => {
    if (
      isAxiosError(saveError) &&
      [400, 409].includes(saveError.response?.status ?? 0)
    ) {
      await refreshAppointment();
    }
    message.error(
      getRequestErrorMessage(
        saveError,
        'Не удалось сохранить изменения. Обновите запись и повторите попытку.',
      ),
    );
  };

  const completeMutation = useMutation({
    mutationFn: () => {
      if (completionHint) throw new Error(completionHint);
      return completeAppointment(appointmentId, {
        patient_comment: patientComment.trim(),
        psychologist_comment: psychologistComment.trim(),
      });
    },
    onSuccess: async () => {
      await refreshAppointment();
      message.success('Запись завершена');
      clearAppointmentDrafts(appointmentId);
      navigate(-1);
    },
    onError: handleSaveError,
  });

  const rescheduleMutation = useMutation({
    mutationFn: () => {
      if (
        changeHint ||
        !selectedSlot ||
        !isConsultationTimeValid(selectedSlot) ||
        isCheckingSlots
      ) {
        throw new Error(changeHint || 'Выберите доступное время консультации.');
      }
      return requestAppointmentReschedule(appointmentId, {
        scheduled_time: toApiDate(selectedSlot),
        ...(hasVenueChanges ? { venue: venue.trim() } : {}),
      });
    },
    onSuccess: async () => {
      clearScheduleDraft(appointmentId);
      await refreshAppointment();
      message.success('Изменения отправлены на подтверждение пациенту');
    },
    onError: async (saveError) => {
      if (isAxiosError(saveError) && saveError.response?.status === 409) {
        await refreshAppointment();
        message.error('Выбранное время уже занято. Выберите другое.');
        return;
      }
      await handleSaveError(saveError);
    },
  });
  const isSaving = completeMutation.isPending || rescheduleMutation.isPending;
  const canEditSchedule =
    !isSaving && !isLoadingReschedules && !reschedulesError && !pendingRequest;

  if (!isStaff) return <Navigate replace to={SLUG.MAIN} />;
  if (isLoading) return <Loader />;
  if (isError) {
    return (
      <Result
        extra={<BackButton text="Вернуться назад" />}
        status="error"
        subTitle={getRequestErrorMessage(error)}
        title="Не удалось загрузить запись"
      />
    );
  }
  if (!appointment) return <Empty description="Запись не найдена" />;

  const displayStatus = getAppointmentDisplayStatus(appointment.status);
  const statusUI = AppointmentStatusTag[displayStatus];
  const patientName = getUserFullName(appointment.patient);
  const rescheduleLabel = rescheduleMutation.isPending
    ? 'Отправка...'
    : 'Отправить изменения';
  const completionLabel = completeMutation.isPending
    ? 'Завершение...'
    : 'Завершить';

  return (
    <div className={styles.page} data-psychologist-appointment>
      <div className={styles.sidebarWrapper}>
        <Sidebar
          activeTab="psychologistAppointments"
          tabs={getTabsForRole('psychologist')}
          user={user}
        />
      </div>

      <article className={styles.wrapper}>
        <BackButton text="Вернуться назад" />

        <h2 className={styles.title}>Запись</h2>

        {displayStatus === 'cancelled' && appointment.cancel_reason && (
          <div className={styles.reasonBlockCancelled}>
            <span className={styles.reasonLabel}>Причина отмены:</span>
            <span className={styles.reasonText}>
              {appointment.cancel_reason}
            </span>
          </div>
        )}

        <div className={styles.infoBlock}>
          {patientName && (
            <div className={styles.infoRow}>
              <span className={styles.infoLabel}>Пациент</span>
              <MedicalRecordLink
                className={styles.infoName}
                patientId={appointment.patient.id}
              >
                {patientName}
              </MedicalRecordLink>
            </div>
          )}
          <div className={styles.infoRow}>
            <span className={styles.infoLabel}>Статус</span>
            <div className={styles.status}>
              <div
                className={clsx(
                  styles['status-dot'],
                  styles[statusUI.className],
                )}
              />
              <span className={styles['status-text']}>{statusUI.text}</span>
            </div>
          </div>

          <div className={styles.infoGrid}>
            <div className={styles.infoRowGrid}>
              <span className={styles.infoLabel}>Email</span>
              <span className={styles.infoValueGrid}>
                {appointment.patient.email || '—'}
              </span>
            </div>
            <div className={styles.infoRowGrid}>
              <span className={styles.infoLabel}>Телефон</span>
              <span className={styles.infoValueGrid}>
                {appointment.patient.phone_number || '—'}
              </span>
            </div>
            <div className={styles.infoRowGrid}>
              <span className={styles.infoLabel}>Соцсети</span>
              <span className={styles.infoValueGrid}>
                {appointment.patient.social_media || '—'}
              </span>
            </div>
            <div className={styles.infoRowGrid}>
              <span className={styles.infoLabel}>Группа</span>
              <span className={styles.infoValueGrid}>
                {appointment.patient.study_group || '—'}
              </span>
            </div>
          </div>

          <div className={styles.infoGrid}>
            <div className={styles.infoRowGrid}>
              <span className={styles.infoLabel}>Формат</span>
              <span className={styles.infoValueGrid}>
                {TYPE_LABELS[appointment.type] || '—'}
              </span>
            </div>
            <div className={styles.infoRowGrid}>
              <span className={styles.infoLabel}>Длительность</span>
              <span className={styles.infoValueGrid}>
                {appointment.duration} минут
              </span>
            </div>
            <div className={styles.infoRowGrid}>
              <label className={styles.infoLabel} htmlFor="appointment-date">
                Дата
              </label>
              {appointment.status === 'awaiting' ? (
                <DatePicker<DateTime>
                  allowClear={false}
                  disabled={!canEditSchedule}
                  disabledDate={(current) =>
                    current.startOf('day') < moscowDate().startOf('day')
                  }
                  format="DD.MM.YYYY"
                  id="appointment-date"
                  onChange={(date) => {
                    if (date) {
                      setScheduleDraft(appointmentId, {
                        date: date.toISODate() ?? undefined,
                        time: undefined,
                      });
                    }
                  }}
                  value={selectedDate}
                />
              ) : (
                <span className={styles.infoValueGrid}>
                  {scheduled?.toFormat('d MMMM yyyy')}
                </span>
              )}
            </div>
            <div className={styles.infoRowGrid}>
              <label className={styles.infoLabel} htmlFor="appointment-time">
                Время
              </label>
              {appointment.status === 'awaiting' ? (
                <>
                  <select
                    className={styles.timeSelect}
                    aria-describedby={
                      slotHint ? 'appointment-time-hint' : undefined
                    }
                    disabled={
                      !canEditSchedule ||
                      isCheckingSlots ||
                      (!canUseCurrentTime && availableTimes.length === 0)
                    }
                    id="appointment-time"
                    onChange={(event) =>
                      setScheduleDraft(appointmentId, {
                        time:
                          event.target.value === 'current'
                            ? undefined
                            : event.target.value,
                      })
                    }
                    ref={(select) => {
                      // React выбирает первый доступный пункт, если value нет в списке
                      if (select && !timeValue) select.selectedIndex = -1;
                    }}
                    value={timeValue}
                  >
                    {canUseCurrentTime && (
                      <option value="current">
                        {scheduled.toFormat('HH:mm')} (текущее)
                      </option>
                    )}
                    {availableTimes.map((time) => {
                      const value = toApiDate(time);
                      return (
                        <option key={value} value={value}>
                          {time.toFormat('HH:mm')}
                        </option>
                      );
                    })}
                  </select>
                  {slotHint && (
                    <p
                      className={styles.fieldHint}
                      id="appointment-time-hint"
                      role="status"
                    >
                      {slotHint}
                    </p>
                  )}
                </>
              ) : (
                <span className={styles.infoValueGrid}>
                  {scheduled?.toFormat('HH:mm')}
                </span>
              )}
            </div>
            <div className={clsx(styles.infoRowGrid, styles.venueRow)}>
              <label className={styles.infoLabel} htmlFor="appointment-venue">
                {appointment.type === 'Online'
                  ? 'Место онлайн-консультации'
                  : 'Место'}
              </label>
              {appointment.status === 'awaiting' ? (
                <input
                  className={styles.venueInput}
                  disabled={!canEditSchedule}
                  id="appointment-venue"
                  maxLength={128}
                  onChange={(event) =>
                    setScheduleDraft(appointmentId, {
                      venue: event.target.value,
                    })
                  }
                  placeholder={
                    appointment.type === 'Online'
                      ? 'Сервис, способ связи или ссылка на встречу'
                      : 'Адрес и кабинет'
                  }
                  type="text"
                  value={venue}
                />
              ) : (
                <span className={styles.infoValueGrid}>
                  {appointment.venue || '—'}
                </span>
              )}
            </div>
          </div>

          {appointment.status === 'awaiting' && (
            <div className={styles.scheduleInfo}>
              {isLoadingReschedules && <p>Загрузка данных переноса…</p>}
              {reschedulesError && (
                <Alert
                  action={
                    <Button
                      onClick={() => {
                        void refetchReschedules();
                      }}
                    >
                      Повторить
                    </Button>
                  }
                  description={getRequestErrorMessage(reschedulesError)}
                  showIcon
                  title="Не удалось проверить перенос записи"
                  type="error"
                />
              )}
              {canLoadSlots && slotsQuery.isError && (
                <Alert
                  action={
                    <Button
                      disabled={slotsQuery.isFetching}
                      onClick={() => {
                        void slotsQuery.refetch();
                      }}
                    >
                      Повторить
                    </Button>
                  }
                  description={getRequestErrorMessage(slotsQuery.error)}
                  showIcon
                  title="Не удалось загрузить доступное время"
                  type="error"
                />
              )}
              {pendingRequest && (
                <Alert
                  description={
                    <div className={styles.changeSummary}>
                      {getRescheduleDescription(pendingRequest)}
                      {
                        '\nДо подтверждения действуют прежние данные. При отказе пациента запись будет отменена.'
                      }
                    </div>
                  }
                  showIcon
                  title="Ожидаем подтверждения изменений"
                  type="info"
                />
              )}
            </div>
          )}

          <div className={styles.infoRow}>
            <span className={styles.infoLabel}>Тема встречи</span>
            <span className={styles.infoValue}>
              {reason || 'Тема встречи не указана'}
            </span>
          </div>

          <div className={styles.infoRow}>
            <span className={styles.infoLabel}>Экстренный контакт</span>
            <span className={styles.infoValue}>
              {appointment.emergency_contact?.trim() || 'Не указан'}
            </span>
          </div>

          {appointment.comment && (
            <div className={styles.infoRow}>
              <span className={styles.infoLabel}>Комментарий к записи</span>
              <span className={styles.infoValue}>{appointment.comment}</span>
            </div>
          )}

          {appointment.status === 'done' && savedPatientComment && (
            <div className={styles.infoRow}>
              <span className={styles.infoLabel}>Комментарий для пациента</span>
              <span className={styles.infoValue}>{savedPatientComment}</span>
            </div>
          )}

          {appointment.status === 'awaiting' && !hasAppointmentChanges && (
            <>
              <div className={styles.infoRow}>
                <label className={styles.infoLabel} htmlFor="patient-comment">
                  Комментарий для пациента при завершении
                </label>
                <textarea
                  className={styles.textarea}
                  disabled={isSaving}
                  id="patient-comment"
                  maxLength={2048}
                  onChange={(e) =>
                    setPatientCommentDraft(appointment.id, e.target.value)
                  }
                  placeholder="Итоги консультации и рекомендации пациенту"
                  rows={4}
                  value={patientComment}
                />
              </div>
              <div className={styles.infoRow}>
                <label
                  className={styles.infoLabel}
                  htmlFor="psychologist-comment"
                >
                  Внутренний комментарий для психологов при завершении
                </label>
                <textarea
                  className={styles.textarea}
                  aria-describedby="psychologist-comment-hint"
                  disabled={isSaving}
                  id="psychologist-comment"
                  maxLength={2048}
                  onChange={(event) =>
                    setPsychologistCommentDraft(
                      appointment.id,
                      event.target.value,
                    )
                  }
                  placeholder="Заметки для психологов"
                  rows={4}
                  value={psychologistComment}
                />
                <p className={styles.fieldHint} id="psychologist-comment-hint">
                  Пациенту этот текст не передаётся. После завершения приёма
                  текст будет виден в карте консультируемого.
                </p>
              </div>
            </>
          )}
        </div>

        {appointment.status === 'awaiting' && actionHint && (
          <Alert
            className={styles.actionHint}
            id="appointment-requirements"
            showIcon
            title={actionHint}
            type="info"
          />
        )}

        {appointment.status === 'awaiting' && (
          <div className={styles.actions}>
            <button
              className={styles.actionButtonEnd}
              aria-describedby={
                actionHint ? 'appointment-requirements' : undefined
              }
              disabled={
                isSaving ||
                (hasAppointmentChanges
                  ? !canEditSchedule || !!changeHint || isCheckingSlots
                  : !!completionHint)
              }
              onClick={() =>
                hasAppointmentChanges
                  ? rescheduleMutation.mutate()
                  : completeMutation.mutate()
              }
              type="button"
            >
              {hasAppointmentChanges ? rescheduleLabel : completionLabel}
            </button>
            <button
              className={styles.actionButtonCancel}
              disabled={isSaving}
              onClick={() => setCancelModalOpen(true)}
              type="button"
            >
              Отменить
            </button>
            {hasAppointmentChanges && (
              <Button
                className={styles.resetScheduleButton}
                disabled={isSaving}
                onClick={() => clearScheduleDraft(appointmentId)}
              >
                Сбросить изменения записи
              </Button>
            )}
          </div>
        )}

        <PsychologistCancelModal
          appointmentId={cancelModalOpen ? appointmentId : null}
          onClose={() => setCancelModalOpen(false)}
          onSuccess={() => {
            message.success('Запись отменена');
            navigate(-1);
          }}
        />
      </article>
    </div>
  );
};

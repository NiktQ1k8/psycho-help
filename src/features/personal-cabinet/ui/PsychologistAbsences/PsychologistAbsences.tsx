import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Alert, App, Button, Popconfirm } from 'antd';
import { isAxiosError } from 'axios';
import type { DateTime } from 'luxon';
import { type ReactNode, type SubmitEvent, useState } from 'react';

import {
  createTherapistStatus,
  deleteTherapistStatus,
} from '@/entities/therapist/api';
import {
  therapistQueries,
  therapistQueryKey,
} from '@/entities/therapist/queries';
import type {
  TTherapistStatus,
  TTherapistStatusRequest,
} from '@/entities/therapist/types';
import { useCabinetDrafts } from '@/features/personal-cabinet/model/cabinet-drafts';
import { getRequestErrorMessage } from '@/shared/api/errors';
import { moscowDate, toApiDate } from '@/shared/lib/date-time';
import { DatePicker } from '@/shared/ui/date-picker/MoscowDatePicker';

import './PsychologistAbsences.antd.scss';
import styles from './PsychologistAbsences.module.scss';

interface IPsychologistAbsencesProps {
  userId: string;
}

const statusNames = { vacation: 'Отпуск', sick: 'Больничный' };
const displayDate = (value: string) =>
  moscowDate(value).toFormat('dd.MM.yyyy, HH:mm');

const renderCalendarPanel = (panel: ReactNode) => (
  <div data-psychologist-absence-calendar>{panel}</div>
);

const statusError = (error: unknown, fallback: string) => {
  if (!isAxiosError<{ detail?: unknown } | null>(error)) return fallback;
  const code = error.response?.status;
  if (code === 404) {
    return getRequestErrorMessage(
      error,
      'Период или профиль психолога не найден. Обновите список.',
    );
  }
  if (code === 400) {
    const detail = error.response?.data?.detail;
    return typeof detail === 'string' && detail.includes('пересекающийся')
      ? 'Этот период пересекается с отпуском или больничным. Измените даты и время.'
      : getRequestErrorMessage(
          error,
          'Не удалось сохранить период. Проверьте даты и время.',
        );
  }
  return getRequestErrorMessage(
    error,
    code === 422 ? 'Проверьте тип периода, даты и время.' : fallback,
  );
};

const samePeriod = (period: TTherapistStatus, body: TTherapistStatusRequest) =>
  period.status === body.status &&
  moscowDate(period.start_date).toMillis() ===
    moscowDate(body.start_date).toMillis() &&
  moscowDate(period.end_date).toMillis() ===
    moscowDate(body.end_date).toMillis();

export const PsychologistAbsences = ({
  userId,
}: IPsychologistAbsencesProps) => {
  const { message } = App.useApp();
  const queryClient = useQueryClient();
  const query = useQuery(therapistQueries.statuses(userId));
  const draft = useCabinetDrafts((state) => state.absence);
  const setAbsence = useCabinetDrafts((state) => state.setAbsence);
  const clearAbsence = useCabinetDrafts((state) => state.clearAbsence);
  const isFormOpen = draft !== null;
  const editing = draft?.editing ?? null;
  const status = draft?.status ?? 'vacation';
  const start = draft?.start ? moscowDate(draft.start) : null;
  const end = draft?.end ? moscowDate(draft.end) : null;
  const [errorMessage, setErrorMessage] = useState('');

  const handleDatesChange = (
    dates: [DateTime | null, DateTime | null] | null,
  ) => {
    setAbsence({
      start: dates?.[0]?.isValid === true ? toApiDate(dates[0]) : null,
      end: dates?.[1]?.isValid === true ? toApiDate(dates[1]) : null,
    });
  };

  const refresh = () =>
    queryClient.invalidateQueries({
      queryKey: [therapistQueryKey.statuses, userId],
    });

  const closeForm = () => {
    clearAbsence();
    setErrorMessage('');
  };

  const saveMutation = useMutation({
    mutationFn: async (body: TTherapistStatusRequest) => {
      if (!editing) {
        try {
          return await createTherapistStatus(userId, body);
        } catch (error) {
          throw new Error(
            statusError(
              error,
              'Не удалось добавить период. Повторите попытку.',
            ),
            { cause: error },
          );
        }
      }

      const original = editing;
      try {
        await deleteTherapistStatus(userId, original.id);
      } catch (error) {
        if (isAxiosError(error) && error.response?.status === 404) {
          setAbsence({ editing: null });
        }
        throw new Error(
          statusError(error, 'Не удалось изменить период. Повторите попытку.'),
          { cause: error },
        );
      }

      try {
        return await createTherapistStatus(userId, body);
      } catch (error) {
        // После обрыва соединения новый период мог сохраниться на сервере
        const periods = await queryClient
          .query({ ...therapistQueries.statuses(userId), staleTime: 0 })
          .catch(() => []);
        const saved = periods.find((period) => samePeriod(period, body));
        if (saved) return saved;

        const existing = periods.find((period) => samePeriod(period, original));
        const restored =
          existing ??
          (await createTherapistStatus(userId, {
            status: original.status,
            start_date: toApiDate(moscowDate(original.start_date)),
            end_date: toApiDate(moscowDate(original.end_date)),
          }).catch(() => undefined));
        setAbsence({ editing: restored ?? null });
        throw new Error(
          restored
            ? `${statusError(error, 'Не удалось сохранить изменения.')} Прежний период восстановлен. Можно исправить данные и повторить попытку.`
            : 'Не удалось сохранить изменения и подтвердить восстановление прежнего периода. Проверьте список и добавьте нужный период снова.',
          { cause: error },
        );
      }
    },
    onSuccess: () => {
      message.success(editing ? 'Период изменён' : 'Период добавлен');
      closeForm();
    },
    onError: (error) => setErrorMessage(error.message),
    onSettled: refresh,
  });

  const deleteMutation = useMutation({
    mutationFn: async (period: TTherapistStatus) => {
      try {
        await deleteTherapistStatus(userId, period.id);
      } catch (error) {
        if (isAxiosError(error) && error.response?.status === 404) return;
        throw error;
      }
    },
    onSuccess: (_, period) => {
      message.success('Период удалён');
      if (editing?.id === period.id) closeForm();
      setErrorMessage('');
    },
    onError: (error) =>
      setErrorMessage(
        statusError(error, 'Не удалось удалить период. Повторите попытку.'),
      ),
    onSettled: refresh,
  });

  const isPending = saveMutation.isPending || deleteMutation.isPending;
  const disabled = isPending || query.isPending || query.isError;
  const periods = [...(query.data ?? [])].sort(
    (a, b) =>
      moscowDate(b.start_date).toMillis() - moscowDate(a.start_date).toMillis(),
  );

  const openForm = (period?: TTherapistStatus) => {
    setAbsence({
      editing: period ?? null,
      status: period?.status ?? 'vacation',
      start: period?.start_date ?? null,
      end: period?.end_date ?? null,
    });
    setErrorMessage('');
  };

  const handleSubmit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (disabled) return;
    const startDate = start;
    const endDate = end;
    if (!startDate || !endDate || !startDate.isValid || !endDate.isValid) {
      setErrorMessage('Укажите дату и время начала и окончания периода.');
      return;
    }
    if (startDate >= endDate) {
      setErrorMessage('Окончание периода должно быть позже начала.');
      return;
    }
    const body = {
      status,
      start_date: toApiDate(startDate),
      end_date: toApiDate(endDate),
    };
    if (editing && samePeriod(editing, body)) {
      closeForm();
      return;
    }
    if (
      periods.some(
        (period) =>
          period.id !== editing?.id &&
          startDate < moscowDate(period.end_date) &&
          endDate > moscowDate(period.start_date),
      )
    ) {
      setErrorMessage(
        'Этот период пересекается с отпуском или больничным. Измените даты и время.',
      );
      return;
    }
    setErrorMessage('');
    saveMutation.mutate(body);
  };

  return (
    <section className={styles.section} aria-labelledby="absences-heading">
      <div className={styles.header}>
        <h2 id="absences-heading">Отпуск и больничный</h2>
        {!isFormOpen && (
          <Button disabled={disabled} onClick={() => openForm()}>
            Добавить период
          </Button>
        )}
      </div>

      {query.isPending && <p role="status">Загрузка периодов…</p>}
      {query.isError && (
        <Alert
          action={
            <Button
              disabled={query.isFetching}
              onClick={() => {
                void query.refetch();
              }}
            >
              Повторить
            </Button>
          }
          showIcon
          title={statusError(query.error, 'Не удалось загрузить периоды.')}
          type="error"
        />
      )}
      {errorMessage && <Alert showIcon title={errorMessage} type="error" />}

      {isFormOpen && (
        <form className={styles.form} noValidate onSubmit={handleSubmit}>
          <h3>{editing ? 'Изменить период' : 'Новый период'}</h3>
          <fieldset className={styles.kind} disabled={disabled}>
            <legend>Тип периода</legend>
            {(['vacation', 'sick'] as const).map((value) => (
              <label key={value}>
                <input
                  checked={status === value}
                  name="absence-status"
                  onChange={() => setAbsence({ status: value })}
                  type="radio"
                  value={value}
                />
                {statusNames[value]}
              </label>
            ))}
          </fieldset>
          <div className={styles.field}>
            <div className={styles.rangeLabels}>
              <label htmlFor="absence-start">Начало</label>
              <label htmlFor="absence-end">Окончание</label>
            </div>
            <DatePicker.RangePicker
              className={styles.datePicker}
              classNames={{ popup: { root: styles.calendarPopup } }}
              disabled={disabled}
              format="DD.MM.YYYY HH:mm"
              id={{ start: 'absence-start', end: 'absence-end' }}
              needConfirm={false}
              onCalendarChange={handleDatesChange}
              onChange={handleDatesChange}
              onKeyDown={(event) => {
                if (event.key === 'Enter') event.preventDefault();
              }}
              panelRender={renderCalendarPanel}
              placeholder={['Дата и время начала', 'Дата и время окончания']}
              popupAlign={{
                offset: [0, 0],
                overflow: {
                  adjustX: true,
                  adjustY: true,
                  shiftX: true,
                  shiftY: true,
                },
              }}
              separator={<span className={styles.dateSeparator}>&#10132;</span>}
              showTime={{ format: 'HH:mm' }}
              size="large"
              value={[start, end]}
            />
          </div>
          <div className={styles.actions}>
            <Button disabled={isPending} onClick={closeForm}>
              Отмена
            </Button>
            <Button
              disabled={disabled}
              htmlType="submit"
              loading={saveMutation.isPending}
              type="primary"
            >
              {editing ? 'Сохранить изменения' : 'Добавить'}
            </Button>
          </div>
        </form>
      )}

      {!query.isPending && !query.isError && periods.length === 0 && (
        <p className={styles.hint}>Периодов отпуска и больничного пока нет.</p>
      )}
      {periods.length > 0 && (
        <ul className={styles.list} aria-label="Периоды отсутствия">
          {periods.map((period) => (
            <li className={styles.period} key={period.id}>
              <div className={styles.details}>
                <h3>{statusNames[period.status]}</h3>
                <p>
                  <time dateTime={period.start_date}>
                    {displayDate(period.start_date)}
                  </time>
                  {' — '}
                  <time dateTime={period.end_date}>
                    {displayDate(period.end_date)}
                  </time>
                </p>
              </div>
              <div className={styles.actions}>
                <Button disabled={disabled} onClick={() => openForm(period)}>
                  Изменить
                </Button>
                <Popconfirm
                  cancelText="Отмена"
                  description={`${statusNames[period.status]}: ${displayDate(period.start_date)} — ${displayDate(period.end_date)}`}
                  disabled={disabled}
                  okText="Удалить"
                  onConfirm={() => {
                    if (!disabled) deleteMutation.mutate(period);
                  }}
                  title="Удалить период?"
                >
                  <Button danger disabled={disabled}>
                    Удалить
                  </Button>
                </Popconfirm>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
};

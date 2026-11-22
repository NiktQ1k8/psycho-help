import type { TAppointmentStatus } from './types';

export type TAppointmentDisplayStatus = Exclude<TAppointmentStatus, 'no_show'>;

export const getAppointmentDisplayStatus = (
  status: TAppointmentStatus,
): TAppointmentDisplayStatus => (status === 'no_show' ? 'cancelled' : status);

export const AppointmentStatusTag: Record<
  TAppointmentDisplayStatus,
  { text: string; className: string }
> = {
  awaiting: { text: 'Ожидается', className: 'status-dot--awaiting' },
  done: { text: 'Завершено', className: 'status-dot--done' },
  cancelled: { text: 'Отменено', className: 'status-dot--cancelled' },
};

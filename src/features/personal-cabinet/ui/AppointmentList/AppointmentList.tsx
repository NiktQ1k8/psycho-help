import { InfoCircleOutlined } from '@ant-design/icons';
import { Empty, Pagination } from 'antd';
import { clsx } from 'clsx';

import {
  AppointmentStatusTag,
  getAppointmentDisplayStatus,
} from '@/entities/appointment/status';
import type { TAppointment } from '@/entities/appointment/types';
import {
  getUserFullName,
  getUserShortName,
} from '@/entities/auth/model/user-name';
import { MedicalRecordLink } from '@/entities/medical-record/ui/MedicalRecordLink/MedicalRecordLink';
import { SLUG } from '@/shared/config/slug';
import { moscowDate } from '@/shared/lib/date-time';
import { ButtonLink } from '@/shared/ui/ButtonLink/ButtonLink';

import './AppointmentList.antd.scss';
import styles from './AppointmentList.module.scss';

const ITEMS_PER_PAGE = 5;

type TAppointmentListProps = {
  appointments: TAppointment[];
  currentPage: number;
  linkPatient?: boolean;
  canOpenAppointment?: (appointment: TAppointment) => boolean;
  onShowInfo?: (id: string) => void;
  onPageChange: (page: number) => void;
};

export const AppointmentList = ({
  appointments,
  currentPage,
  linkPatient = false,
  canOpenAppointment,
  onShowInfo,
  onPageChange,
}: TAppointmentListProps) => {
  const page = Math.min(
    Math.max(1, Math.floor(currentPage)),
    Math.max(1, Math.ceil(appointments.length / ITEMS_PER_PAGE)),
  );
  const paginated = appointments.slice(
    (page - 1) * ITEMS_PER_PAGE,
    page * ITEMS_PER_PAGE,
  );
  const groups: {
    date: string;
    appointments: [TAppointment, ...TAppointment[]];
  }[] = [];
  for (const appointment of paginated) {
    const date = moscowDate(appointment.scheduled_time).toFormat('d MMMM yyyy');
    const lastGroup = groups.at(-1);
    if (!onShowInfo && lastGroup?.date === date) {
      lastGroup.appointments.push(appointment);
    } else {
      groups.push({ date, appointments: [appointment] });
    }
  }

  return (
    <>
      <div
        className={clsx(styles.list, onShowInfo && styles.history)}
        role="list"
      >
        {appointments.length === 0 && <Empty description="Записей нет" />}
        {groups.map((group) => (
          <div className={styles.dateGroup} key={group.appointments[0].id}>
            {onShowInfo ? (
              <div className={styles.historyHeader}>
                <h3 className={styles.dateHeader}>{group.date}</h3>
                <button
                  className={styles.infoButton}
                  aria-haspopup="dialog"
                  aria-label={`Информация о приёме ${group.date} в ${moscowDate(group.appointments[0].scheduled_time).toFormat('HH:mm')}`}
                  onClick={() => onShowInfo(group.appointments[0].id)}
                  title="Информация о приёме"
                  type="button"
                >
                  <InfoCircleOutlined aria-hidden />
                </button>
              </div>
            ) : (
              <h3 className={styles.dateHeader}>{group.date}</h3>
            )}
            {group.appointments.map((appointment) => {
              const status = onShowInfo
                ? null
                : AppointmentStatusTag[
                    getAppointmentDisplayStatus(appointment.status)
                  ];
              const start = moscowDate(appointment.scheduled_time);
              const psychologistName = status
                ? getUserShortName(appointment.psychologist.user)
                : '';
              return (
                <article
                  className={styles.appointmentRow}
                  key={appointment.id}
                  role="listitem"
                >
                  <div className={styles.contentCol}>
                    <div className={styles.timeStatusRow}>
                      <div className={styles.timeCol}>
                        {start.toFormat('HH:mm')} -{' '}
                        {start
                          .plus({ minutes: appointment.duration })
                          .toFormat('HH:mm')}
                      </div>
                      {status && (
                        <div className={styles.statusDetails}>
                          <div className={styles.status}>
                            <div
                              className={clsx(
                                styles['status-dot'],
                                styles[status.className],
                              )}
                            />
                            <span className={styles['status-text']}>
                              {status.text}
                            </span>
                          </div>
                          {psychologistName && (
                            <>
                              <span aria-hidden="true">|</span>
                              <span className={styles.psychologistName}>
                                {psychologistName}
                              </span>
                            </>
                          )}
                        </div>
                      )}
                    </div>
                    <div className={styles.infoCol}>
                      <MedicalRecordLink
                        className={styles.patientName}
                        enabled={linkPatient}
                        patientId={appointment.patient.id}
                      >
                        {getUserFullName(appointment.patient)}
                      </MedicalRecordLink>
                      <span className={styles.location}>
                        {appointment.venue ||
                          (appointment.type === 'Online' ? 'Онлайн' : 'Очно')}
                      </span>
                    </div>
                  </div>
                  {(canOpenAppointment?.(appointment) ?? true) && (
                    <div className={styles.actionsCol}>
                      <ButtonLink
                        className={styles.btnPrimary}
                        to={`${SLUG.CABINET_APPOINTMENT}/${appointment.id}`}
                      >
                        Открыть
                      </ButtonLink>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        ))}
      </div>
      {appointments.length > ITEMS_PER_PAGE && (
        <div className={styles.pagination} data-appointment-pagination>
          <Pagination
            current={page}
            onChange={onPageChange}
            pageSize={ITEMS_PER_PAGE}
            showSizeChanger={false}
            total={appointments.length}
          />
        </div>
      )}
    </>
  );
};

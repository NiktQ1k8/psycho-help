import { useQuery } from '@tanstack/react-query';
import { Alert, Button, Empty } from 'antd';
import { isAxiosError } from 'axios';
import { useState } from 'react';
import {
  Navigate,
  useLocation,
  useParams,
  useSearchParams,
} from 'react-router-dom';

import { AppointmentStatusTag } from '@/entities/appointment/status';
import { useAuth } from '@/entities/auth/model/useAuth';
import { getUserFullName } from '@/entities/auth/model/user-name';
import { UserAvatar } from '@/entities/auth/ui/UserAvatar';
import { medicalRecordQueries } from '@/entities/medical-record/queries';
import { Role } from '@/entities/role/helpers';
import { AppointmentList } from '@/features/personal-cabinet/ui/AppointmentList/AppointmentList';
import { Sidebar } from '@/features/personal-cabinet/ui/Sidebar/Sidebar';
import { getTabsForRole } from '@/pages/PersonalCabinet/config/tabs';
import { getRequestErrorMessage } from '@/shared/api/errors';
import { SLUG } from '@/shared/config/slug';
import { moscowDate } from '@/shared/lib/date-time';
import { BackButton } from '@/shared/ui/back-button/BackButton';
import { Loader } from '@/shared/ui/loader/loader';

import { AppointmentInfoModal } from './components/AppointmentInfoModal/AppointmentInfoModal';
import { MedicalRecordNote } from './components/MedicalRecordNote/MedicalRecordNote';

import layout from '../PersonalCabinet/PersonalCabinet.module.scss';
import styles from './MedicalRecordPage.module.scss';

export const MedicalRecordPage = () => {
  const { id } = useParams<{ id: string }>();
  const locationState: unknown = useLocation().state;
  const fromAppointment =
    typeof locationState === 'object' &&
    locationState !== null &&
    'fromAppointment' in locationState &&
    locationState.fromAppointment === true;
  const [searchParams, setSearchParams] = useSearchParams();
  const [selectedAppointmentId, setSelectedAppointmentId] = useState<
    string | null
  >(null);
  const user = useAuth((state) => state.user);
  const isStaff = new Role(user?.roles ?? []).isStaff();
  const staffId = isStaff && user ? user.id : '';
  const {
    data: record,
    isLoading,
    isFetching,
    error,
    refetch,
  } = useQuery(medicalRecordQueries.byId(staffId, id ?? ''));

  if (!staffId) return <Navigate replace to={SLUG.CABINET} />;

  const patient = record?.user;
  const completed = [...(record?.completed_appointments ?? [])].sort(
    (a, b) =>
      moscowDate(b.scheduled_time).toMillis() -
      moscowDate(a.scheduled_time).toMillis(),
  );
  const nextAppointment = record?.next_appointment;
  const history = nextAppointment ? [nextAppointment, ...completed] : completed;
  const selectedAppointment = history.find(
    (appointment) => appointment.id === selectedAppointmentId,
  );
  const leadingPsychologist = completed[0]?.psychologist.user;
  const status = isAxiosError(error) ? error.response?.status : undefined;
  const refresh = () => void refetch();

  return (
    <div className={layout.layout}>
      <div className={layout.sidebarWrapper}>
        <Sidebar
          activeTab="medicalRecords"
          tabs={getTabsForRole('psychologist')}
          user={user}
        />
      </div>
      <main className={styles.wrapper}>
        <BackButton
          text="Вернуться назад"
          to={
            fromAppointment ? undefined : `${SLUG.CABINET}?tab=medicalRecords`
          }
        />
        <h1 className={styles.title}>Карта консультируемого</h1>
        {isLoading ? (
          <Loader />
        ) : status === 404 ? (
          <Empty description="Карта консультируемого не найдена" />
        ) : error && (!record || status === 401 || status === 403) ? (
          <Alert
            action={<Button onClick={refresh}>Повторить</Button>}
            description={getRequestErrorMessage(error)}
            showIcon
            title="Не удалось загрузить карту консультируемого"
            type="error"
          />
        ) : record && patient ? (
          <>
            <div className={styles.patientInfo}>
              <dl className={styles.details}>
                <dt>Фамилия</dt>
                <dd>{patient.last_name}</dd>
                <dt>Имя</dt>
                <dd>{patient.first_name}</dd>
                <dt>Отчество</dt>
                <dd>{patient.middle_name || '—'}</dd>
                <dt>Академическая группа/отделение</dt>
                <dd>{patient.study_group || '—'}</dd>
                <dt>Ведущий психолог</dt>
                <dd>
                  {leadingPsychologist
                    ? getUserFullName(leadingPsychologist)
                    : '—'}
                </dd>
              </dl>
              <UserAvatar size="medium" userId={patient.id} />
            </div>
            <MedicalRecordNote
              isRefreshing={isFetching}
              key={`${staffId}:${record.id}`}
              record={record}
              staffId={staffId}
              onRefresh={refresh}
            />
            <section className={styles.history}>
              <h2>История приёмов</h2>
              {nextAppointment?.status === 'awaiting' && (
                <p className={styles.upcomingStatus}>
                  {AppointmentStatusTag.awaiting.text}
                </p>
              )}
              <AppointmentList
                appointments={history}
                canOpenAppointment={(appointment) =>
                  appointment.patient.id === staffId ||
                  appointment.psychologist.user_id === staffId
                }
                currentPage={Number(searchParams.get('page')) || 1}
                onPageChange={(page) =>
                  setSearchParams({ page: String(page) }, { replace: true })
                }
                onShowInfo={setSelectedAppointmentId}
              />
            </section>
            <AppointmentInfoModal
              appointment={selectedAppointment}
              onClose={() => setSelectedAppointmentId(null)}
            />
          </>
        ) : null}
      </main>
    </div>
  );
};

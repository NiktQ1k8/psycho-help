import { useQuery } from '@tanstack/react-query';
import { Alert, Button, Empty } from 'antd';
import { isAxiosError } from 'axios';
import { useState } from 'react';
import {
  Navigate,
  useLocation,
  useParams,
  useSearchParams,
} from 'react-router';

import { AppointmentStatusTag } from '@/entities/appointment/status';
import { useAuth } from '@/entities/auth/model/use-auth';
import { getUserFullName } from '@/entities/auth/model/user-name';
import { UserAvatar } from '@/entities/auth/ui/UserAvatar/UserAvatar';
import { medicalRecordQueries } from '@/entities/medical-record/queries';
import { Role } from '@/entities/role/helpers';
import { AppointmentList } from '@/features/personal-cabinet/ui/AppointmentList/AppointmentList';
import { Sidebar } from '@/features/personal-cabinet/ui/Sidebar/Sidebar';
import { getTabsForRole } from '@/pages/personal-cabinet/config/tabs';
import { getRequestErrorMessage } from '@/shared/api/errors';
import { SLUG } from '@/shared/config/slug';
import { moscowDate } from '@/shared/lib/date-time';
import { BackButton } from '@/shared/ui/BackButton/BackButton';
import { Loader } from '@/shared/ui/Loader/Loader';
import { PageMetadata } from '@/shared/ui/PageMetadata/PageMetadata';

import { AppointmentInfoModal } from './components/AppointmentInfoModal/AppointmentInfoModal';
import { MedicalRecordNote } from './components/MedicalRecordNote/MedicalRecordNote';

import layout from '../PersonalCabinet/PersonalCabinet.module.scss';
import styles from './MedicalRecordPage.module.scss';

export default function MedicalRecordPage() {
  const { id } = useParams<{ id: string }>();
  const locationState: unknown = useLocation().state;
  const fromAppointment =
    typeof locationState === 'object' &&
    locationState !== null &&
    'fromAppointment' in locationState &&
    locationState.fromAppointment === true;
  const [searchParams, setSearchParams] = useSearchParams();
  const requestedPage = Number(searchParams.get('page'));
  const currentPage =
    Number.isSafeInteger(requestedPage) && requestedPage > 0
      ? requestedPage
      : 1;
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
  const refresh = () => {
    void refetch();
  };

  let content = null;
  if (isLoading) {
    content = <Loader />;
  } else if (status === 404 || record === null) {
    content = <Empty description="Карта консультируемого не найдена" />;
  } else if (error && (!record || status === 401 || status === 403)) {
    content = (
      <Alert
        action={<Button onClick={refresh}>Повторить</Button>}
        description={getRequestErrorMessage(error)}
        showIcon
        title="Не удалось загрузить карту консультируемого"
        type="error"
      />
    );
  } else if (record && patient) {
    content = (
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
              {leadingPsychologist ? getUserFullName(leadingPsychologist) : '—'}
            </dd>
          </dl>
          <UserAvatar size="medium" userId={patient.id} />
        </div>
        <MedicalRecordNote
          isRefreshing={isFetching}
          key={`${staffId}:${record.id}`}
          onRefresh={refresh}
          record={record}
          staffId={staffId}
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
            currentPage={currentPage}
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
    );
  }

  return (
    <div className={layout.layout}>
      <PageMetadata noIndex title="Карта консультируемого" />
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
        {content}
      </main>
    </div>
  );
}

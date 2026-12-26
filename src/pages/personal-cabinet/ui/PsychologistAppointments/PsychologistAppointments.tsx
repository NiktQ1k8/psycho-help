import { useQuery } from '@tanstack/react-query';
import { Alert } from 'antd';
import { useMemo } from 'react';

import { appointmentQueries } from '@/entities/appointment/api';
import { getAppointmentDisplayStatus } from '@/entities/appointment/status';
import { getUserFullName } from '@/entities/auth/model/user-name';
import type { TUser } from '@/entities/auth/types';
import { Role } from '@/entities/role/helpers';
import { usePsychologistView } from '@/features/personal-cabinet/model/psychologist-view';
import { AppointmentList } from '@/features/personal-cabinet/ui/AppointmentList/AppointmentList';
import { getRequestErrorMessage } from '@/shared/api/errors';
import { moscowDate } from '@/shared/lib/date-time';
import { normalizeSearch } from '@/shared/lib/normalize-search';
import { Loader } from '@/shared/ui/Loader/Loader';

import { AppointmentFilters } from './components/AppointmentFilters/AppointmentFilters';

import styles from './PsychologistAppointments.module.scss';

interface IPsychologistAppointmentsProps {
  user: TUser;
}

const collator = new Intl.Collator('ru');

export const PsychologistAppointments = ({
  user,
}: IPsychologistAppointmentsProps) => {
  const { appointmentFilters, setCurrentPage } = usePsychologistView();
  const {
    currentPage,
    sortDirection,
    statusFilter,
    formatFilter,
    searchQuery,
    dateRange,
    psychologistUserId,
  } = appointmentFilters;
  const searchTerm = normalizeSearch(searchQuery);
  const defaultPsychologistId = new Role(user.roles).isPsychologist()
    ? user.id
    : '';
  const selectedPsychologistId = psychologistUserId ?? defaultPsychologistId;

  const {
    data: allAppointments,
    isLoading: isLoadingAppointments,
    isError: isErrorAppointments,
    error: loadError,
  } = useQuery(appointmentQueries.all());

  const psychologistOptions = useMemo(() => {
    const names = new Map(
      (allAppointments ?? []).map(({ psychologist }) => [
        psychologist.user.id,
        getUserFullName(psychologist.user),
      ]),
    );
    if (defaultPsychologistId) {
      names.set(defaultPsychologistId, getUserFullName(user));
    }
    return [...names]
      .map(([id, name]) => ({ id, name }))
      .sort((a, b) => collator.compare(a.name, b.name));
  }, [allAppointments, defaultPsychologistId, user]);

  const psychologistAppointments = useMemo(() => {
    const appointments = allAppointments ?? [];
    return selectedPsychologistId
      ? appointments.filter(
          ({ psychologist }) => psychologist.user.id === selectedPsychologistId,
        )
      : appointments;
  }, [allAppointments, selectedPsychologistId]);

  const filteredAppointments = useMemo(() => {
    let result = psychologistAppointments;

    if (statusFilter !== 'all') {
      result = result.filter(
        (a) => getAppointmentDisplayStatus(a.status) === statusFilter,
      );
    }

    if (formatFilter !== 'all') {
      const appointmentType = formatFilter === 'online' ? 'Online' : 'Offline';
      result = result.filter((a) => a.type === appointmentType);
    }

    if (searchTerm) {
      result = result.filter((a) =>
        normalizeSearch(getUserFullName(a.patient)).includes(searchTerm),
      );
    }

    if (dateRange) {
      const [from, to] = dateRange;
      const fromMs = moscowDate(from).startOf('day').toMillis();
      const toMs = moscowDate(to).endOf('day').toMillis();
      result = result.filter((a) => {
        const t = moscowDate(a.scheduled_time).toMillis();
        return t >= fromMs && t <= toMs;
      });
    }

    const dir = sortDirection === 'asc' ? 1 : -1;
    return [...result].sort(
      (a, b) =>
        dir *
        (moscowDate(a.scheduled_time).toMillis() -
          moscowDate(b.scheduled_time).toMillis()),
    );
  }, [
    psychologistAppointments,
    statusFilter,
    formatFilter,
    searchTerm,
    dateRange,
    sortDirection,
  ]);

  const searchSuggestions = useMemo(() => {
    if (!searchTerm) return [];
    const names = new Set(
      psychologistAppointments.map((appointment) =>
        getUserFullName(appointment.patient),
      ),
    );
    return [...names]
      .filter((name) => normalizeSearch(name).includes(searchTerm))
      .map((name) => ({ value: name }));
  }, [psychologistAppointments, searchTerm]);

  if (isLoadingAppointments) return <Loader />;
  if (isErrorAppointments) {
    return (
      <Alert
        className={styles.loadError}
        description={getRequestErrorMessage(loadError)}
        showIcon
        title="Не удалось загрузить записи"
        type="error"
      />
    );
  }

  return (
    <section className={styles.wrapper}>
      <h2>Записи</h2>

      <AppointmentFilters
        defaultPsychologistId={defaultPsychologistId}
        psychologistOptions={psychologistOptions}
        searchSuggestions={searchSuggestions}
      />

      <AppointmentList
        appointments={filteredAppointments}
        currentPage={currentPage}
        linkPatient
        onPageChange={setCurrentPage}
      />
    </section>
  );
};

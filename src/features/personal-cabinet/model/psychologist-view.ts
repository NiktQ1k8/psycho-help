import type { DateTime } from 'luxon';
import { create } from 'zustand';

import type { TAppointmentDisplayStatus } from '@/entities/appointment/status';
import { moscowDate, toApiDate } from '@/shared/lib/date-time';

export type TSortDirection = 'asc' | 'desc';
export type TAppointmentStatusFilter = 'all' | TAppointmentDisplayStatus;
export type TFormatFilter = 'all' | 'offline' | 'online';

interface IAppointmentFilters {
  currentPage: number;
  sortDirection: TSortDirection;
  formatFilter: TFormatFilter;
  searchQuery: string;
  dateRange: [string, string] | null;
  statusFilter: TAppointmentStatusFilter;
  psychologistUserId: string | null;
}

interface IMedicalRecordFilters {
  nameQuery: string;
  groupQuery: string;
  psychologistId: string;
  currentPage: number;
}

interface IViewState {
  dashboardDate: DateTime | null;
  setDashboardDate: (date: DateTime) => void;
  appointmentFilters: IAppointmentFilters;
  medicalRecordFilters: IMedicalRecordFilters;
  setMedicalRecordFilter: (
    field: 'nameQuery' | 'groupQuery' | 'psychologistId',
    value: string,
  ) => void;
  setMedicalRecordPage: (page: number) => void;
  setCurrentPage: (page: number) => void;
  setSortDirection: (dir: TSortDirection) => void;
  setStatusFilter: (filter: TAppointmentStatusFilter) => void;
  setFormatFilter: (filter: TFormatFilter) => void;
  setSearchQuery: (query: string) => void;
  setDateRange: (range: [string, string] | null) => void;
  setAppointmentPsychologist: (userId: string | null) => void;
  resetFilters: () => void;
  resetView: () => void;
}

export const getDefaultAppointmentDateRange = (): [string, string] => [
  toApiDate(moscowDate().startOf('day')),
  toApiDate(moscowDate().plus({ months: 1 }).startOf('day')),
];

const getDefaultFilters = (): IAppointmentFilters => ({
  currentPage: 1,
  sortDirection: 'asc',
  formatFilter: 'all',
  searchQuery: '',
  dateRange: null,
  statusFilter: 'all',
  psychologistUserId: '',
});

const getDefaultView = () => ({
  dashboardDate: null,
  medicalRecordFilters: {
    nameQuery: '',
    groupQuery: '',
    psychologistId: '',
    currentPage: 1,
  },
  appointmentFilters: {
    ...getDefaultFilters(),
    dateRange: getDefaultAppointmentDateRange(),
    psychologistUserId: null,
  },
});

export const usePsychologistView = create<IViewState>((set, get) => {
  const updateFilter = (patch: Partial<IAppointmentFilters>) => {
    set({ appointmentFilters: { ...get().appointmentFilters, ...patch } });
  };

  return {
    ...getDefaultView(),
    setDashboardDate: (date) => set({ dashboardDate: date }),
    resetView: () => set(getDefaultView()),
    setMedicalRecordFilter: (field, value) =>
      set({
        medicalRecordFilters: {
          ...get().medicalRecordFilters,
          [field]: value,
          currentPage: 1,
        },
      }),
    setMedicalRecordPage: (currentPage) =>
      set({
        medicalRecordFilters: { ...get().medicalRecordFilters, currentPage },
      }),

    setCurrentPage: (page) => updateFilter({ currentPage: page }),
    setSortDirection: (dir) =>
      updateFilter({ sortDirection: dir, currentPage: 1 }),
    setStatusFilter: (filter) =>
      updateFilter({ statusFilter: filter, currentPage: 1 }),
    setFormatFilter: (filter) =>
      updateFilter({ formatFilter: filter, currentPage: 1 }),
    setSearchQuery: (query) =>
      updateFilter({ searchQuery: query, currentPage: 1 }),
    setDateRange: (range) => updateFilter({ dateRange: range, currentPage: 1 }),
    setAppointmentPsychologist: (userId) =>
      updateFilter({ psychologistUserId: userId, currentPage: 1 }),

    resetFilters: () =>
      set({
        appointmentFilters: getDefaultFilters(),
      }),
  };
});
